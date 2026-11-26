import { useEffect, useRef } from 'react'
import { EditorState, Compartment, Prec } from '@codemirror/state'
import { EditorView, keymap } from '@codemirror/view'
import { basicSetup } from 'codemirror'
import { python, pythonLanguage } from '@codemirror/lang-python'
import { indentWithTab } from '@codemirror/commands'
import { completeFromList, snippetCompletion as snip, type Completion } from '@codemirror/autocomplete'
import { setDiagnostics } from '@codemirror/lint'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags as t } from '@lezer/highlight'

const hl = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.operatorKeyword, t.definitionKeyword, t.moduleKeyword], color: 'var(--syn-kw)', fontWeight: '600' },
  { tag: [t.string, t.special(t.string)], color: 'var(--syn-str)' },
  { tag: [t.number, t.bool, t.null], color: 'var(--syn-num)' },
  { tag: t.comment, color: 'var(--syn-com)', fontStyle: 'italic' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: 'var(--syn-fn)' },
  { tag: [t.definition(t.variableName), t.className], color: 'var(--syn-def)' },
])

const items: Completion[] = [
  // Tunisian-class idioms as snippets
  snip('for i in range(${1:n}):\n    ${2:pass}', { label: 'pour', detail: 'Pour i de 0 à n-1', type: 'keyword' }),
  snip('for i in range(${1:1}, ${2:n} + 1):\n    ${3:pass}', { label: 'pour1', detail: 'Pour i de 1 à n', type: 'keyword' }),
  snip('while ${1:condition}:\n    ${2:pass}', { label: 'tantque', detail: 'Tant Que', type: 'keyword' }),
  snip('if ${1:condition}:\n    ${2:pass}\nelse:\n    ${3:pass}', { label: 'si', detail: 'Si … Sinon', type: 'keyword' }),
  snip('def ${1:nom}(${2:x}):\n    ${3:return x}', { label: 'fonction', detail: 'Fonction / procédure', type: 'keyword' }),
  snip('${1:T} = array([${2:int}] * ${3:n})', { label: 'tableau', detail: 'Déclarer un tableau NumPy', type: 'keyword' }),
  snip('${1:M} = array([[${2:int}] * ${3:m} for i in range(${4:n})])', { label: 'matrice', detail: 'Déclarer une matrice', type: 'keyword' }),
  snip('${1:n} = int(input(${2:}))', { label: 'lire', detail: 'Lire un entier', type: 'keyword' }),
  snip('from numpy import *\n', { label: 'numpy', detail: 'import NumPy comme en classe', type: 'keyword' }),
  // functions
  ...['print', 'input', 'len', 'range', 'int', 'float', 'str', 'ord', 'chr', 'sum', 'min', 'max', 'abs', 'round', 'type'].map(
    (label) => ({ label, type: 'function' }) as Completion,
  ),
  ...['array', 'size', 'shape', 'zeros'].map((label) => ({ label, type: 'function', detail: 'numpy' }) as Completion),
  { label: 'randint', type: 'function', detail: 'from random import randint' },
  ...['upper', 'lower', 'find', 'count', 'isdigit', 'isalpha', 'split', 'strip', 'replace'].map((label) => ({ label, type: 'method', detail: 'chaîne' }) as Completion),
]

const baseTheme = EditorView.theme({
  '&': { fontSize: 'var(--editor-size, 14px)' },
  '.cm-content': { padding: '8px 0' },
})

export interface CodeEditorProps {
  value: string
  onChange?: (v: string) => void
  onRun?: () => void
  onSubmit?: () => void
  errorLine?: number | null
  errorMsg?: string
  fontSize?: number
  readOnly?: boolean
  /** change this to force-reload the document (e.g. when the exercise changes) */
  docKey?: string
}

export function CodeEditor({ value, onChange, onRun, onSubmit, errorLine, errorMsg, fontSize = 14, readOnly, docKey }: CodeEditorProps) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const cb = useRef({ onChange, onRun, onSubmit })
  cb.current = { onChange, onRun, onSubmit }
  const ro = useRef(new Compartment())

  useEffect(() => {
    const state = EditorState.create({
      doc: value,
      extensions: [
        basicSetup,
        python(),
        pythonLanguage.data.of({ autocomplete: completeFromList(items) }),
        syntaxHighlighting(hl, { fallback: true }),
        baseTheme,
        EditorState.tabSize.of(4),
        ro.current.of(EditorState.readOnly.of(!!readOnly)),
        Prec.highest(
          keymap.of([
            { key: 'Mod-Enter', preventDefault: true, run: () => (cb.current.onRun?.(), true) },
            { key: 'Mod-Shift-Enter', preventDefault: true, run: () => (cb.current.onSubmit?.(), true) },
          ]),
        ),
        keymap.of([indentWithTab]),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) cb.current.onChange?.(u.state.doc.toString())
        }),
        EditorView.contentAttributes.of({ 'aria-label': 'Éditeur de code Python', spellcheck: 'false', autocapitalize: 'off' }),
      ],
    })
    view.current = new EditorView({ state, parent: host.current! })
    return () => view.current?.destroy()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // external value changes (exercise switch, reset, restore)
  useEffect(() => {
    const v = view.current
    if (v && v.state.doc.toString() !== value) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docKey, value])

  useEffect(() => {
    view.current?.dispatch({ effects: ro.current.reconfigure(EditorState.readOnly.of(!!readOnly)) })
  }, [readOnly])

  // error highlighting
  useEffect(() => {
    const v = view.current
    if (!v) return
    if (!errorLine || errorLine < 1 || errorLine > v.state.doc.lines) {
      v.dispatch(setDiagnostics(v.state, []))
      return
    }
    const ln = v.state.doc.line(errorLine)
    v.dispatch(setDiagnostics(v.state, [{ from: ln.from, to: Math.max(ln.to, ln.from + 1), severity: 'error', message: errorMsg ?? 'Erreur' }]))
  }, [errorLine, errorMsg])

  return <div ref={host} className="h-full min-h-0" style={{ ['--editor-size' as string]: fontSize + 'px' }} />
}
