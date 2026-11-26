/** Local-date helpers. Dates are 'YYYY-MM-DD' strings in the student's local time zone. */
export function dateStr(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
export function parseDate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
/** Days since 1970-01-01 for a local calendar date (independent of DST). */
export function dayNumber(s: string): number {
  const [y, m, d] = s.split('-').map(Number)
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000)
}
export function addDays(s: string, n: number): string {
  const d = parseDate(s)
  d.setDate(d.getDate() + n)
  return dateStr(d)
}
export function weekday(s: string): number {
  return parseDate(s).getDay()
}
export function frDate(s: string): string {
  return parseDate(s).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
}
