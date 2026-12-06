const DAY = 86_400_000

function startOfDay(ts: number) {
  const d = new Date(ts)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export function formatClock(ts: number) {
  return new Date(ts).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** Compact time for the chat list: 14:05 · Вчера · Пн · 12.03.25 */
export function formatListTime(ts: number, now = Date.now()) {
  const today = startOfDay(now)
  if (ts >= today) return formatClock(ts)
  if (ts >= today - DAY) return 'Вчера'
  if (ts >= today - 6 * DAY)
    return new Date(ts).toLocaleDateString('ru-RU', { weekday: 'short' })
  return new Date(ts).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
  })
}

/** Separator label inside a chat: Сегодня · Вчера · 12 марта */
export function formatDayLabel(ts: number, now = Date.now()) {
  const today = startOfDay(now)
  if (ts >= today) return 'Сегодня'
  if (ts >= today - DAY) return 'Вчера'
  return new Date(ts).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
  })
}

export function sameDay(a: number, b: number) {
  return startOfDay(a) === startOfDay(b)
}

export function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} Б`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} КБ`
  return `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} МБ`
}

export function formatCount(n: number) {
  if (n < 1000) return String(n)
  if (n < 1_000_000) return `${(n / 1000).toFixed(1).replace('.0', '').replace('.', ',')}K`
  return `${(n / 1_000_000).toFixed(1).replace('.0', '').replace('.', ',')}M`
}

export function plural(n: number, forms: [string, string, string]) {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return forms[0]
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1]
  return forms[2]
}

export function membersLabel(n: number, kind: 'group' | 'channel') {
  const forms: [string, string, string] =
    kind === 'group'
      ? ['участник', 'участника', 'участников']
      : ['подписчик', 'подписчика', 'подписчиков']
  return `${n.toLocaleString('ru-RU')} ${plural(n, forms)}`
}

export function initials(title: string) {
  const parts = title
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}
