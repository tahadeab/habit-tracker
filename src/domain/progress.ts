import type { Habit, HabitCompletion } from './types'
import { addDays, parseDateKey, startOfIsoWeek, toDateKey, todayKey } from '../lib/date'
import { getActiveScheduleForWeekStart, isScheduledOnDate } from './schedule'

export function isCompletedOnDate(
  completions: HabitCompletion[],
  habitId: string,
  dateKey: string,
) {
  return completions.some((c) => c.habitId === habitId && c.date === dateKey)
}

export function getWeekStartKey(dateKey: string) {
  return toDateKey(startOfIsoWeek(parseDateKey(dateKey)))
}

export function getCompletedCountForWeek(
  completions: HabitCompletion[],
  habitId: string,
  weekStartKey: string,
) {
  const start = parseDateKey(weekStartKey)
  const startKey = toDateKey(start)
  const endKey = toDateKey(addDays(start, 6))

  const uniqueDates = new Set(
    completions
      .filter((c) => c.habitId === habitId && c.date >= startKey && c.date <= endKey)
      .map((c) => c.date),
  )
  return uniqueDates.size
}

export function getCurrentStreak(habit: Habit, completions: HabitCompletion[]) {
  const today = todayKey()
  const weekStartKey = getWeekStartKey(today)
  const weekSchedule = getActiveScheduleForWeekStart(habit, weekStartKey)

  if (weekSchedule?.type === 'times_per_week') {
    return getCurrentWeeklyStreak(habit, completions)
  }

  return getCurrentOccurrenceStreak(habit, completions, today)
}

function getCurrentOccurrenceStreak(
  habit: Habit,
  completions: HabitCompletion[],
  fromDateKey: string,
) {
  let cursor = parseDateKey(fromDateKey)
  let cursorKey = toDateKey(cursor)

  for (let i = 0; i < 3700; i++) {
    if (isScheduledOnDate(habit, cursorKey)) break
    cursor = addDays(cursor, -1)
    cursorKey = toDateKey(cursor)
    if (cursorKey < habit.startDate) return 0
  }

  let streak = 0
  while (cursorKey >= habit.startDate) {
    if (!isScheduledOnDate(habit, cursorKey)) {
      cursor = addDays(cursor, -1)
      cursorKey = toDateKey(cursor)
      continue
    }

    if (!isCompletedOnDate(completions, habit.id, cursorKey)) break
    streak++
    cursor = addDays(cursor, -1)
    cursorKey = toDateKey(cursor)
  }

  return streak
}

function getCurrentWeeklyStreak(habit: Habit, completions: HabitCompletion[]) {
  const today = todayKey()
  let weekStart = startOfIsoWeek(parseDateKey(today))
  let weekStartKey = toDateKey(weekStart)

  let streak = 0

  for (let i = 0; i < 520; i++) {
    const schedule = getActiveScheduleForWeekStart(habit, weekStartKey)
    if (!schedule || schedule.type !== 'times_per_week') break

    if (weekStartKey < getWeekStartKey(habit.startDate)) break

    const completed = getCompletedCountForWeek(completions, habit.id, weekStartKey)
    const isSuccessful = completed >= schedule.params.times
    if (!isSuccessful) break

    streak++
    weekStart = addDays(weekStart, -7)
    weekStartKey = toDateKey(weekStart)
  }

  return streak
}

