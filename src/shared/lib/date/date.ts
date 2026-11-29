const DAY_MS = 24 * 60 * 60 * 1000

/** Местные сутки, в которые попадает `date`: [начало дня, начало следующего дня). */
export function dayRange(date: Date): { from: number; to: number } {
  const from = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const to = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)
  return { from: from.getTime(), to: to.getTime() }
}

const pad = (n: number) => String(n).padStart(2, '0')

/** «2026-11-29» по местному времени — для имён файлов и ключей. */
export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** «29.11.2026» */
export function formatDate(date: Date): string {
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`
}

const timeFormat = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' })

/** «сегодня, 14:05» / «вчера, 09:30» / «27.11.2026, 18:00». */
export function formatWhen(timestamp: number, now: number = Date.now()): string {
  const date = new Date(timestamp)
  const time = timeFormat.format(date)
  const today = dayRange(new Date(now)).from
  if (timestamp >= today && timestamp < today + DAY_MS) return `сегодня, ${time}`
  const yesterday = dayRange(new Date(today - 1)).from
  if (timestamp >= yesterday && timestamp < today) return `вчера, ${time}`
  return `${formatDate(date)}, ${time}`
}
