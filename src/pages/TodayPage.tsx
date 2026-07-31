import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { scheduleLabel } from '../domain/schedule'
import { getCurrentStreak, getWeekStartKey, getCompletedCountForWeek, isCompletedOnDate } from '../domain/progress'
import { todayKey } from '../lib/date'
import { useAppState } from '../state/AppStateProvider'

export function TodayPage() {
  const { state, toggleCompletion } = useAppState()
  const today = todayKey()
  const weekStartKey = getWeekStartKey(today)

  const habits = useMemo(
    () =>
      state.habits
        .filter((h) => !h.archivedAt)
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [state.habits],
  )

  if (habits.length === 0) {
    return (
      <div className="mx-auto max-w-2xl p-6">
        <h1 className="text-2xl font-semibold tracking-tight">Today</h1>
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-slate-600">Create your first habit to get started.</p>
          <Link
            className="mt-4 inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            to="/habits"
          >
            Create a habit
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Today</h1>
          <p className="mt-1 text-sm text-slate-600">{today}</p>
        </div>
        <Link
          className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
          to="/habits"
        >
          Manage habits
        </Link>
      </div>

      <ul className="mt-6 space-y-3">
        {habits.map((habit) => {
          const schedule = habit.schedules.at(-1)
          const completedToday = isCompletedOnDate(state.completions, habit.id, today)
          const streak = getCurrentStreak(habit, state.completions)

          const weekSchedule = habit.schedules
            .filter((s) => s.effectiveFrom <= weekStartKey)
            .sort((a, b) => (a.effectiveFrom < b.effectiveFrom ? -1 : 1))
            .at(-1)
          const weekCompleted = getCompletedCountForWeek(state.completions, habit.id, weekStartKey)

          return (
            <li key={habit.id}>
              <button
                type="button"
                onClick={() => toggleCompletion(habit.id, today)}
                className="flex w-full items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:bg-slate-50"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={[
                      'h-5 w-5 rounded-md border',
                      completedToday
                        ? 'border-emerald-600 bg-emerald-600'
                        : 'border-slate-300 bg-white',
                    ].join(' ')}
                  />
                  <div>
                    <div className="font-medium text-slate-900">{habit.name}</div>
                    <div className="mt-0.5 text-xs text-slate-600">
                      {schedule ? scheduleLabel(schedule.type, schedule.params) : 'No schedule'}
                      {weekSchedule?.type === 'times_per_week'
                        ? ` · ${weekCompleted}/${weekSchedule.params.times} this week`
                        : null}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-sm font-medium text-slate-900">{streak}</div>
                  <div className="text-xs text-slate-600">
                    {weekSchedule?.type === 'times_per_week' ? 'week streak' : 'day streak'}
                  </div>
                </div>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

