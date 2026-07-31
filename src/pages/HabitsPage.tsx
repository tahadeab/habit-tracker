import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { HabitScheduleVersion, ScheduleType, Weekday } from '../domain/types'
import { scheduleLabel } from '../domain/schedule'
import { todayKey } from '../lib/date'
import { useAppState } from '../state/AppStateProvider'

const weekdayOptions: Array<{ value: Weekday; label: string }> = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
  { value: 7, label: 'Sun' },
]

export function HabitsPage() {
  const { state, createHabit, renameHabit, archiveHabit, unarchiveHabit, addScheduleVersion } =
    useAppState()

  const habits = useMemo(
    () => state.habits.slice().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [state.habits],
  )

  const [name, setName] = useState('')
  const [startDate, setStartDate] = useState(todayKey())
  const [scheduleType, setScheduleType] = useState<ScheduleType>('daily')
  const [weekdays, setWeekdays] = useState<Weekday[]>([1, 2, 3, 4, 5])
  const [timesPerWeek, setTimesPerWeek] = useState(3)

  function buildSchedule(effectiveFrom: string): Omit<HabitScheduleVersion, 'id' | 'createdAt'> {
    if (scheduleType === 'daily') {
      return { effectiveFrom, type: 'daily', params: {} }
    }
    if (scheduleType === 'times_per_week') {
      return { effectiveFrom, type: 'times_per_week', params: { times: timesPerWeek } }
    }
    return { effectiveFrom, type: 'weekdays', params: { days: weekdays } }
  }

  return (
    <div className="mx-auto max-w-3xl p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Habits</h1>
          <p className="mt-1 text-sm text-slate-600">Create, schedule, and archive habits.</p>
        </div>
        <Link
          className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
          to="/"
        >
          Back to today
        </Link>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">New habit</h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1">
            <span className="text-xs font-medium text-slate-700">Name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-slate-500"
              placeholder="Drink water"
            />
          </label>

          <label className="grid gap-1">
            <span className="text-xs font-medium text-slate-700">Start date</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="h-10 rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-slate-500"
            />
          </label>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1">
            <span className="text-xs font-medium text-slate-700">Schedule</span>
            <select
              value={scheduleType}
              onChange={(e) => setScheduleType(e.target.value as ScheduleType)}
              className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-slate-500"
            >
              <option value="daily">Daily</option>
              <option value="weekdays">Selected weekdays</option>
              <option value="times_per_week">N times per week</option>
            </select>
          </label>

          <div className="grid gap-1">
            <span className="text-xs font-medium text-slate-700">Details</span>
            {scheduleType === 'weekdays' ? (
              <div className="flex flex-wrap gap-2">
                {weekdayOptions.map((d) => (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() =>
                      setWeekdays((prev) =>
                        prev.includes(d.value) ? prev.filter((x) => x !== d.value) : [...prev, d.value],
                      )
                    }
                    className={[
                      'h-10 rounded-xl border px-3 text-sm font-medium',
                      weekdays.includes(d.value)
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50',
                    ].join(' ')}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            ) : null}

            {scheduleType === 'times_per_week' ? (
              <input
                type="number"
                min={1}
                max={7}
                value={timesPerWeek}
                onChange={(e) => setTimesPerWeek(Number(e.target.value))}
                className="h-10 w-32 rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-slate-500"
              />
            ) : null}

            {scheduleType === 'daily' ? (
              <div className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-600 flex items-center">
                Every day
              </div>
            ) : null}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            const trimmed = name.trim()
            if (!trimmed) return
            createHabit({ name: trimmed, startDate, schedule: buildSchedule(startDate) })
            setName('')
          }}
          className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800"
        >
          Add habit
        </button>
      </div>

      <div className="mt-8">
        <h2 className="text-base font-semibold text-slate-900">All habits</h2>
        <ul className="mt-3 space-y-3">
          {habits.map((habit) => {
            const currentSchedule = habit.schedules.at(-1)
            return (
              <li key={habit.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <input
                      value={habit.name}
                      onChange={(e) => renameHabit(habit.id, e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-900 outline-none focus:border-slate-400"
                    />
                    <div className="mt-2 text-xs text-slate-600">
                      {currentSchedule
                        ? scheduleLabel(currentSchedule.type, currentSchedule.params)
                        : 'No schedule'}
                      {habit.archivedAt ? ' · Archived' : null}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {habit.archivedAt ? (
                      <button
                        type="button"
                        onClick={() => unarchiveHabit(habit.id)}
                        className="h-10 rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 hover:bg-slate-50"
                      >
                        Unarchive
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => archiveHabit(habit.id)}
                        className="h-10 rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 hover:bg-slate-50"
                      >
                        Archive
                      </button>
                    )}
                  </div>
                </div>

                <ScheduleEditor
                  key={`${habit.id}:${currentSchedule?.id ?? 'none'}`}
                  onAdd={(effectiveFrom, type, params) =>
                    addScheduleVersion({
                      habitId: habit.id,
                      schedule: { effectiveFrom, type, params } as Omit<
                        HabitScheduleVersion,
                        'id' | 'createdAt'
                      >,
                    })
                  }
                />
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

function ScheduleEditor({
  onAdd,
}: {
  onAdd: (effectiveFrom: string, type: ScheduleType, params: HabitScheduleVersion['params']) => void
}) {
  const [effectiveFrom, setEffectiveFrom] = useState(todayKey())
  const [type, setType] = useState<ScheduleType>('daily')
  const [days, setDays] = useState<Weekday[]>([1, 2, 3, 4, 5])
  const [times, setTimes] = useState(3)

  return (
    <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div className="text-xs font-semibold text-slate-700">Add schedule change</div>

      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <label className="grid gap-1">
          <span className="text-xs font-medium text-slate-700">Effective from</span>
          <input
            type="date"
            value={effectiveFrom}
            onChange={(e) => setEffectiveFrom(e.target.value)}
            className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-slate-500"
          />
        </label>

        <label className="grid gap-1">
          <span className="text-xs font-medium text-slate-700">Type</span>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as ScheduleType)}
            className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-slate-500"
          >
            <option value="daily">Daily</option>
            <option value="weekdays">Selected weekdays</option>
            <option value="times_per_week">N times per week</option>
          </select>
        </label>

        <div className="grid gap-1">
          <span className="text-xs font-medium text-slate-700">Details</span>
          {type === 'times_per_week' ? (
            <input
              type="number"
              min={1}
              max={7}
              value={times}
              onChange={(e) => setTimes(Number(e.target.value))}
              className="h-10 w-32 rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-slate-500"
            />
          ) : null}

          {type === 'weekdays' ? (
            <div className="flex flex-wrap gap-2">
              {weekdayOptions.map((d) => (
                <button
                  key={d.value}
                  type="button"
                  onClick={() =>
                    setDays((prev) =>
                      prev.includes(d.value) ? prev.filter((x) => x !== d.value) : [...prev, d.value],
                    )
                  }
                  className={[
                    'h-10 rounded-xl border px-3 text-sm font-medium',
                    days.includes(d.value)
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-100',
                  ].join(' ')}
                >
                  {d.label}
                </button>
              ))}
            </div>
          ) : null}

          {type === 'daily' ? (
            <div className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-600 flex items-center">
              Every day
            </div>
          ) : null}
        </div>
      </div>

      <button
        type="button"
        className="mt-4 inline-flex h-10 items-center justify-center rounded-xl bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800"
        onClick={() => {
          if (type === 'daily') onAdd(effectiveFrom, type, {})
          if (type === 'weekdays') onAdd(effectiveFrom, type, { days })
          if (type === 'times_per_week') onAdd(effectiveFrom, type, { times })
        }}
      >
        Add schedule version
      </button>
    </div>
  )
}

