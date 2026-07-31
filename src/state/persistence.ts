import type { AppState } from '../domain/types'

const STORAGE_KEY = 'habit-tracker:v1'

export function loadAppState(): AppState {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return { habits: [], completions: [] }

  try {
    const parsed = JSON.parse(raw) as AppState
    return {
      habits: Array.isArray(parsed.habits) ? parsed.habits : [],
      completions: Array.isArray(parsed.completions) ? parsed.completions : [],
    }
  } catch {
    return { habits: [], completions: [] }
  }
}

export function saveAppState(state: AppState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

