export interface RunResult {
  stdout: string
  error: string | null
  line: number | null
  etype: string | null
  timeMs: number
  timedOut?: boolean
}

export type EngineStatus = 'loading' | 'ready' | 'running' | 'error'

type Listener = (s: EngineStatus) => void

const OUTPUT_LIMIT = 20000

class PyRunner {
  private worker: Worker | null = null
  private status: EngineStatus = 'loading'
  private listeners = new Set<Listener>()
  private ready: Promise<void> | null = null
  private pending = new Map<number, (r: any) => void>()
  private seq = 0
  loadError = ''

  subscribe = (l: Listener) => {
    this.listeners.add(l)
    return () => void this.listeners.delete(l)
  }
  getStatus = () => this.status
  private set(s: EngineStatus) {
    this.status = s
    this.listeners.forEach((l) => l(s))
  }

  /** Starts (or returns) the worker initialisation. */
  start(): Promise<void> {
    if (this.ready) return this.ready
    this.set('loading')
    const w = new Worker(new URL('./pyWorker.ts', import.meta.url), { type: 'module' })
    this.worker = w
    this.ready = new Promise<void>((resolve, reject) => {
      w.onmessage = (ev) => {
        const m = ev.data
        if (m.type === 'ready') {
          this.set('ready')
          resolve()
        } else if (m.type === 'result' || m.type === 'fatal') {
          this.pending.get(m.id)?.(m)
          this.pending.delete(m.id)
          if (m.type === 'fatal' && !this.pending.size && this.status !== 'ready') {
            this.loadError = m.message
            this.set('error')
            reject(new Error(m.message))
          }
        }
      }
      w.onerror = (e) => {
        this.loadError = e.message || 'Erreur du worker'
        this.set('error')
        reject(new Error(this.loadError))
      }
      w.postMessage({ type: 'init', base: new URL('pyodide/', document.baseURI).href })
    })
    this.ready.catch(() => {})
    return this.ready
  }

  private kill() {
    this.worker?.terminate()
    this.worker = null
    this.ready = null
    this.pending.clear()
  }

  async run(
    code: string,
    inputs: string[],
    opts: { echo?: boolean; timeoutMs?: number } = {},
  ): Promise<RunResult> {
    const timeoutMs = opts.timeoutMs ?? 6000
    await this.start()
    const w = this.worker!
    const id = ++this.seq
    this.set('running')
    const t0 = performance.now()
    return new Promise<RunResult>((resolve) => {
      const timer = setTimeout(() => {
        this.kill()
        resolve({
          stdout: '',
          error: `Temps limite dépassé (${timeoutMs / 1000} s). Ton programme tourne peut-être dans une boucle infinie.`,
          line: null,
          etype: 'Timeout',
          timeMs: performance.now() - t0,
          timedOut: true,
        })
        // warm a fresh interpreter in the background
        this.start().catch(() => {})
      }, timeoutMs)
      this.pending.set(id, (m) => {
        clearTimeout(timer)
        this.set('ready')
        if (m.type === 'fatal') {
          resolve({ stdout: '', error: m.message, line: null, etype: 'Fatal', timeMs: performance.now() - t0 })
        } else {
          resolve({ ...m.result, timeMs: performance.now() - t0 })
        }
      })
      w.postMessage({ type: 'run', id, code, inputs, echo: !!opts.echo, limit: OUTPUT_LIMIT })
    })
  }
}

export const runner = new PyRunner()
