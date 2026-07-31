import type { Habit, HabitScheduleVersion, ScheduleType, Weekday } from './types'
import { addDays, isoWeekday, parseDateKey, toDateKey } from '../lib/date'

export function getActiveScheduleForDate(
  habit: Habit,
  dateKey: string,
): HabitScheduleVersion | null {
  const active = habit.schedules
    .filter((s) => s.effectiveFrom <= dateKey)
    .sort((a, b) => (a.effectiveFrom < b.effectiveFrom ? -1 : 1))
    .at(-1)

  return active ?? null
}

export function getActiveScheduleForWeekStart(
  habit: Habit,
  weekStartKey: string,
): HabitScheduleVersion | null {
  return getActiveScheduleForDate(habit, weekStartKey)
}

export function isScheduledOnDate(habit: Habit, dateKey: string): boolean {
  if (dateKey < habit.startDate) return false

  const schedule = getActiveScheduleForDate(habit, dateKey)
  if (!schedule) return false

  if (schedule.type === 'daily') return true
  if (schedule.type === 'weekdays') {
    const weekday = isoWeekday(parseDateKey(dateKey))
    return schedule.params.days.includes(weekday)
  }

  return false
}

export function getExpectedForWeek(habit: Habit, weekStartKey: string): number {
  const schedule = getActiveScheduleForWeekStart(habit, weekStartKey)
  if (schedule?.type === 'times_per_week') return schedule.params.times

  const weekStart = parseDateKey(weekStartKey)
  let expected = 0

  for (let i = 0; i < 7; i++) {
    const key = toDateKey(addDays(weekStart, i))
    if (isScheduledOnDate(habit, key)) expected++
  }

  return expected
}

export function scheduleLabel(type: ScheduleType, params: unknown): string {
  if (type === 'daily') return 'Daily'
  if (type === 'times_per_week') {
    const value = params as { times?: number }
    return `${value.times ?? 0}×/week`
  }

  const value = params as { days?: Weekday[] }
  const days = value.days ?? []
  const map: Record<Weekday, string> = {
    1: 'Mon',
    2: 'Tue',
    3: 'Wed',
    4: 'Thu',
    5: 'Fri',
    6: 'Sat',
    7: 'Sun',
  }
  return days.length ? days.map((d) => map[d]).join(', ') : 'No days'
}
