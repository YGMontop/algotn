import { Fragment, type ReactNode } from 'react'

/** Tiny markdown subset: paragraphs, **bold**, *italic*, `code`, ``` blocks, "- " / "• " lists. No HTML is ever injected. */
function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*)/g
  let last = 0
  let m: RegExpExecArray | null
  let i = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const t = m[0]
    if (t.startsWith('`')) out.push(<code key={key + i}>{t.slice(1, -1)}</code>)
    else if (t.startsWith('**')) out.push(<strong key={key + i}>{t.slice(2, -2)}</strong>)
    else out.push(<em key={key + i}>{t.slice(1, -1)}</em>)
    last = m.index + t.length
    i++
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

export function Md({ text, className = '' }: { text: string; className?: string }) {
  const blocks: ReactNode[] = []
  const lines = text.split('\n')
  let i = 0
  let k = 0
  while (i < lines.length) {
    const line = lines[i]
    if (line.startsWith('```')) {
      const buf: string[] = []
      i++
      while (i < lines.length && !lines[i].startsWith('```')) buf.push(lines[i++])
      i++
      blocks.push(
        <pre key={k++}>
          <code>{buf.join('\n')}</code>
        </pre>,
      )
    } else if (/^\s*[•\-] /.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\s*[•\-] /.test(lines[i])) items.push(lines[i++].replace(/^\s*[•\-] /, ''))
      blocks.push(
        <ul key={k++}>
          {items.map((it, j) => (
            <li key={j}>{inline(it, `l${k}${j}`)}</li>
          ))}
        </ul>,
      )
    } else if (line.trim() === '') {
      i++
    } else {
      const buf: string[] = []
      while (i < lines.length && lines[i].trim() !== '' && !lines[i].startsWith('```') && !/^\s*[•\-] /.test(lines[i])) buf.push(lines[i++])
      blocks.push(
        <p key={k++}>
          {buf.map((b, j) => (
            <Fragment key={j}>
              {j > 0 && <br />}
              {inline(b, `p${k}${j}`)}
            </Fragment>
          ))}
        </p>,
      )
    }
  }
  return <div className={`prose-lite ${className}`}>{blocks}</div>
}
