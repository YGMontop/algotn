// Node-side Pyodide runner (same bootstrap as the browser worker). Used by the validators.
import path from 'node:path'
import { loadPyodide } from 'pyodide'
import { PY_BOOTSTRAP } from '../src/engine/pyBootstrap.ts'

export async function makeRunner() {
  const indexURL = path.resolve(import.meta.dirname, '..', 'public', 'pyodide') + path.sep
  const py = await loadPyodide({ indexURL })
  await py.loadPackage('numpy')
  py.runPython('import numpy')
  py.runPython(PY_BOOTSTRAP)
  const fn = py.globals.get('_algotn_run')
  return async (code, inputs, opts) => {
    const t0 = performance.now()
    const raw = fn(code, inputs, !!opts.echo, 20000)
    return { ...JSON.parse(raw), timeMs: performance.now() - t0 }
  }
}
