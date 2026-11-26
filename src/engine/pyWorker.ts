/// <reference lib="webworker" />
import { PY_BOOTSTRAP } from './pyBootstrap'

// Pyodide runs here so that the UI never freezes. The main thread kills and
// restarts this worker if a program exceeds the time limit (infinite loops).
let py: any = null

async function init(base: string) {
  const mod = await import(/* @vite-ignore */ base + 'pyodide.mjs')
  py = await mod.loadPyodide({ indexURL: base })
  await py.loadPackage('numpy')
  py.runPython('import numpy')
  py.runPython(PY_BOOTSTRAP)
}

self.onmessage = async (ev: MessageEvent) => {
  const m = ev.data
  try {
    if (m.type === 'init') {
      await init(m.base)
      ;(self as any).postMessage({ type: 'ready' })
    } else if (m.type === 'run') {
      const fn = py.globals.get('_algotn_run')
      const raw = fn(m.code, m.inputs, m.echo, m.limit)
      fn.destroy?.()
      ;(self as any).postMessage({ type: 'result', id: m.id, result: JSON.parse(raw) })
    }
  } catch (e: any) {
    ;(self as any).postMessage({ type: 'fatal', id: m.id, message: String(e?.message ?? e) })
  }
}
