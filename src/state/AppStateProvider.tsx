import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import type { AppState, Habit, HabitCompletion, HabitScheduleVersion } from '../domain/types'
import { createId } from '../lib/id'
import { loadAppState, saveAppState } from './persistence'

type CreateHabitInput = {
  name: string
  startDate: string
  schedule: Omit<HabitScheduleVersion, 'id' | 'createdAt'>
}

type AddScheduleInput = {
  habitId: string
  schedule: Omit<HabitScheduleVersion, 'id' | 'createdAt'>
}

type Action =
  | { type: 'hydrate'; state: AppState }
  | { type: 'habit/create'; input: CreateHabitInput }
  | { type: 'habit/rename'; habitId: string; name: string }
  | { type: 'habit/archive'; habitId: string }
  | { type: 'habit/unarchive'; habitId: string }
  | { type: 'schedule/add'; input: AddScheduleInput }
  | { type: 'completion/toggle'; habitId: string; date: string }

function reducer(state: AppState, action: Action): AppState {
  if (action.type === 'hydrate') return action.state

  if (action.type === 'habit/create') {
    const now = new Date().toISOString()
    const habit: Habit = {
      id: createId('habit'),
      name: action.input.name,
      startDate: action.input.startDate,
      archivedAt: null,
      createdAt: now,
      updatedAt: now,
      schedules: [
        {
          ...action.input.schedule,
          id: createId('schedule'),
          createdAt: now,
        } as HabitScheduleVersion,
      ],
    }
    return { ...state, habits: [habit, ...state.habits] }
  }

  if (action.type === 'habit/rename') {
    const now = new Date().toISOString()
    return {
      ...state,
      habits: state.habits.map((h) =>
        h.id === action.habitId ? { ...h, name: action.name, updatedAt: now } : h,
      ),
    }
  }

  if (action.type === 'habit/archive') {
    const now = new Date().toISOString()
    return {
      ...state,
      habits: state.habits.map((h) =>
        h.id === action.habitId ? { ...h, archivedAt: now, updatedAt: now } : h,
      ),
    }
  }

  if (action.type === 'habit/unarchive') {
    const now = new Date().toISOString()
    return {
      ...state,
      habits: state.habits.map((h) =>
        h.id === action.habitId ? { ...h, archivedAt: null, updatedAt: now } : h,
      ),
    }
  }

  if (action.type === 'schedule/add') {
    const now = new Date().toISOString()
    return {
      ...state,
      habits: state.habits.map((h) => {
        if (h.id !== action.input.habitId) return h
        const nextSchedule: HabitScheduleVersion = {
          ...action.input.schedule,
          id: createId('schedule'),
          createdAt: now,
        } as HabitScheduleVersion
        const nextSchedules = [...h.schedules, nextSchedule].sort((a, b) =>
          a.effectiveFrom < b.effectiveFrom ? -1 : 1,
        )
        return { ...h, schedules: nextSchedules, updatedAt: now }
      }),
    }
  }

  if (action.type === 'completion/toggle') {
    const existing = state.completions.find(
      (c) => c.habitId === action.habitId && c.date === action.date,
    )
    if (existing) {
      return {
        ...state,
        completions: state.completions.filter((c) => c.id !== existing.id),
      }
    }

    const completion: HabitCompletion = {
      id: createId('completion'),
      habitId: action.habitId,
      date: action.date,
      createdAt: new Date().toISOString(),
    }
    return { ...state, completions: [completion, ...state.completions] }
  }

  return state
}

type AppStateContextValue = {
  state: AppState
  createHabit: (input: CreateHabitInput) => void
  renameHabit: (habitId: string, name: string) => void
  archiveHabit: (habitId: string) => void
  unarchiveHabit: (habitId: string) => void
  addScheduleVersion: (input: AddScheduleInput) => void
  toggleCompletion: (habitId: string, date: string) => void
}

const AppStateContext = createContext<AppStateContextValue | null>(null)

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { habits: [], completions: [] })

  useEffect(() => {
    dispatch({ type: 'hydrate', state: loadAppState() })
  }, [])

  useEffect(() => {
    saveAppState(state)
  }, [state])

  const value = useMemo<AppStateContextValue>(
    () => ({
      state,
      createHabit: (input) => dispatch({ type: 'habit/create', input }),
      renameHabit: (habitId, name) => dispatch({ type: 'habit/rename', habitId, name }),
      archiveHabit: (habitId) => dispatch({ type: 'habit/archive', habitId }),
      unarchiveHabit: (habitId) => dispatch({ type: 'habit/unarchive', habitId }),
      addScheduleVersion: (input) => dispatch({ type: 'schedule/add', input }),
      toggleCompletion: (habitId, date) => dispatch({ type: 'completion/toggle', habitId, date }),
    }),
    [state],
  )

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState() {
  const value = useContext(AppStateContext)
  if (!value) throw new Error('useAppState must be used within AppStateProvider')
  return value
}

