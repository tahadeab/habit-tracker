export type ScheduleType = 'daily' | 'weekdays' | 'times_per_week'

export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7

export type HabitScheduleVersion =
  | {
      id: string
      effectiveFrom: string
      type: 'daily'
      params: Record<string, never>
      createdAt: string
    }
  | {
      id: string
      effectiveFrom: string
      type: 'weekdays'
      params: { days: Weekday[] }
      createdAt: string
    }
  | {
      id: string
      effectiveFrom: string
      type: 'times_per_week'
      params: { times: number }
      createdAt: string
    }

export type Habit = {
  id: string
  name: string
  startDate: string
  archivedAt: string | null
  createdAt: string
  updatedAt: string
  schedules: HabitScheduleVersion[]
}

export type HabitCompletion = {
  id: string
  habitId: string
  date: string
  createdAt: string
}

export type AppState = {
  habits: Habit[]
  completions: HabitCompletion[]
}

