// Copies the Pyodide runtime from node_modules into public/pyodide and downloads
// the NumPy wheel (and its dependencies) listed in pyodide-lock.json so that the
// app is fully self-hosted and can work offline. Run: node scripts/fetch-pyodide.mjs
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const src = path.join(root, 'node_modules', 'pyodide')
const dst = path.join(root, 'public', 'pyodide')
fs.mkdirSync(dst, { recursive: true })

const core = ['pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json', 'pyodide.mjs']
for (const f of core) fs.copyFileSync(path.join(src, f), path.join(dst, f))

const version = JSON.parse(fs.readFileSync(path.join(src, 'package.json'), 'utf8')).version
const lock = JSON.parse(fs.readFileSync(path.join(dst, 'pyodide-lock.json'), 'utf8'))
const wanted = new Set()
const visit = (name) => {
  if (wanted.has(name)) return
  wanted.add(name)
  for (const d of lock.packages[name].depends ?? []) visit(d)
}
visit('numpy')

for (const name of wanted) {
  const file = lock.packages[name].file_name
  const out = path.join(dst, file)
  if (fs.existsSync(out)) continue
  const url = `https://cdn.jsdelivr.net/pyodide/v${version}/full/${file}`
  console.log('downloading', url)
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url} -> ${res.status}`)
  fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()))
}

// keep only the numpy entries in the lock file to keep it small and avoid
// referencing wheels that are not shipped
const slim = { info: lock.info, packages: {} }
for (const n of wanted) slim.packages[n] = lock.packages[n]
fs.writeFileSync(path.join(dst, 'pyodide-lock.json'), JSON.stringify(slim))
console.log('pyodide', version, 'ready with packages:', [...wanted].join(', '))

