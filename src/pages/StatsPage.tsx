import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { getExpectedForWeek, scheduleLabel } from '../domain/schedule'
import { getCompletedCountForWeek, getWeekStartKey } from '../domain/progress'
import { addDays, parseDateKey, todayKey, toDateKey } from '../lib/date'
import { useAppState } from '../state/AppStateProvider'

export function StatsPage() {
  const { state } = useAppState()
  const today = todayKey()
  const weekStartKey = getWeekStartKey(today)
  const weekEndKey = toDateKey(addDays(parseDateKey(weekStartKey), 6))

  const rows = useMemo(() => {
    return state.habits
      .filter((h) => !h.archivedAt)
      .map((habit) => {
        const expected = getExpectedForWeek(habit, weekStartKey)
        const completed = getCompletedCountForWeek(state.completions, habit.id, weekStartKey)
        const rate = expected === 0 ? null : Math.min(completed / expected, 1)
        const schedule = habit.schedules.at(-1)

        return {
          habit,
          expected,
          completed,
          rate,
          scheduleLabel: schedule ? scheduleLabel(schedule.type, schedule.params) : 'No schedule',
        }
      })
      .sort((a, b) => (a.habit.createdAt < b.habit.createdAt ? 1 : -1))
  }, [state.habits, state.completions, weekStartKey])

  return (
    <div className="mx-auto max-w-3xl p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Weekly stats</h1>
          <p className="mt-1 text-sm text-slate-600">
            {weekStartKey} → {weekEndKey}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
            to="/"
          >
            Today
          </Link>
          <Link
            className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
            to="/habits"
          >
            Habits
          </Link>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold text-slate-700">
            <tr>
              <th className="px-4 py-3">Habit</th>
              <th className="px-4 py-3">Schedule</th>
              <th className="px-4 py-3">Completed</th>
              <th className="px-4 py-3">Expected</th>
              <th className="px-4 py-3">Rate</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.habit.id} className="border-t border-slate-200">
                <td className="px-4 py-3 font-medium text-slate-900">{row.habit.name}</td>
                <td className="px-4 py-3 text-slate-600">{row.scheduleLabel}</td>
                <td className="px-4 py-3 text-slate-900">{row.completed}</td>
                <td className="px-4 py-3 text-slate-900">{row.expected}</td>
                <td className="px-4 py-3 text-slate-900">
                  {row.rate === null ? '—' : `${Math.round(row.rate * 100)}%`}
                </td>
              </tr>
            ))}

            {rows.length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-slate-600" colSpan={5}>
                  No active habits yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  )
}

