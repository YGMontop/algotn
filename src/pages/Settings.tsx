import { useRef, useState } from 'react'
import { exportJson, importJson, resetAll, update, useAppState } from '../lib/store'
import { levelInfo } from '../lib/xp'
import { PageTitle } from '../components/ui'

export function SettingsPage() {
  const s = useAppState()
  const file = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const lv = levelInfo(s.xp)

  const doExport = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `algotn-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
    setMsg({ ok: true, text: 'Sauvegarde téléchargée. Garde-la précieusement : elle contient toute ta progression.' })
  }
  const doImport = async (f?: File) => {
    if (!f) return
    if (!window.confirm('Importer cette sauvegarde remplacera ta progression actuelle. Continuer ?')) return
    const r = importJson(await f.text())
    setMsg(r.ok ? { ok: true, text: 'Progression restaurée.' } : { ok: false, text: r.error ?? 'Échec' })
    if (file.current) file.current.value = ''
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5 fade-in">
      <PageTitle title="Profil et réglages" sub={`Niveau ${lv.level} · ${lv.title} · ${s.xp} XP. Aucun compte : tout reste dans ce navigateur.`} />

      <section className="card space-y-4 p-4">
        <h2 className="font-semibold">Affichage</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="label mb-1 block">Thème</span>
            <select className="input" value={s.settings.theme} onChange={(e) => update((x) => { x.settings.theme = e.target.value as 'dark' })}>
              <option value="dark">Sombre</option>
              <option value="light">Clair</option>
              <option value="system">Comme le système</option>
            </select>
          </label>
          <label className="block text-sm">
            <span className="label mb-1 block">Taille du code : {s.settings.fontSize} px</span>
            <input type="range" min={12} max={22} value={s.settings.fontSize} onChange={(e) => update((x) => { x.settings.fontSize = Number(e.target.value) })} className="w-full" />
          </label>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={s.settings.showAlgoByDefault} onChange={(e) => update((x) => { x.settings.showAlgoByDefault = e.target.checked })} />
          Ouvrir les exercices en mode « Algorithme » (pseudo-code) par défaut
        </label>
      </section>

      <section className="card space-y-3 p-4">
        <h2 className="font-semibold">Sauvegarde de la progression</h2>
        <p className="text-sm text-muted">Ta progression est stockée dans ce navigateur (localStorage). Si tu changes d'appareil ou vides les données du navigateur, exporte-la d'abord.</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" onClick={doExport}>Exporter (JSON)</button>
          <button className="btn" onClick={() => file.current?.click()}>Importer une sauvegarde…</button>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => doImport(e.target.files?.[0])} />
        </div>
        {msg && <p className={`text-sm ${msg.ok ? 'text-ok' : 'text-bad'}`} role="status">{msg.text}</p>}
      </section>

      <section className="card space-y-2 p-4">
        <h2 className="font-semibold">Hors ligne</h2>
        <p className="text-sm text-muted">
          L'application et l'interpréteur Python (Pyodide + NumPy) sont mis en cache par le service worker après le premier chargement complet. Ensuite, tout fonctionne sans connexion. Tu peux aussi l'installer comme application depuis le menu de ton navigateur.
        </p>
      </section>

      <section className="card space-y-2 p-4">
        <h2 className="font-semibold text-bad">Zone dangereuse</h2>
        <button className="btn !border-bad/60 !text-bad" onClick={() => { if (window.confirm('Effacer TOUTE ta progression ? Exporte une sauvegarde avant.')) resetAll() }}>
          Effacer toute la progression
        </button>
      </section>
    </div>
  )
}
