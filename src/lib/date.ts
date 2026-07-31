export type DateKey = string

export function toDateKey(date: Date): DateKey {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function todayKey(): DateKey {
  return toDateKey(new Date())
}

export function parseDateKey(value: string): Date {
  const [y, m, d] = value.split('-').map((v) => Number(v))
  return new Date(y, m - 1, d)
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

export function startOfDay(date: Date): Date {
  const value = new Date(date)
  value.setHours(0, 0, 0, 0)
  return value
}

export function isoWeekday(date: Date): 1 | 2 | 3 | 4 | 5 | 6 | 7 {
  const js = date.getDay()
  return (((js + 6) % 7) + 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7
}

export function startOfIsoWeek(date: Date): Date {
  const day = startOfDay(date)
  const weekday = isoWeekday(day)
  return addDays(day, -(weekday - 1))
}

export function isSameDateKey(a: string, b: string) {
  return a === b
}
