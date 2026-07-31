import { NavLink, Route, Routes } from 'react-router-dom'
import { TodayPage } from './pages/TodayPage'
import { HabitsPage } from './pages/HabitsPage'
import { StatsPage } from './pages/StatsPage'

export default function App() {
  return (
    <div className="min-h-full bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <div className="text-sm font-semibold tracking-tight">Habit Tracker</div>
          <nav className="flex items-center gap-1 text-sm">
            <TopNavLink to="/">Today</TopNavLink>
            <TopNavLink to="/habits">Habits</TopNavLink>
            <TopNavLink to="/stats">Stats</TopNavLink>
          </nav>
        </div>
      </header>

      <Routes>
        <Route path="/" element={<TodayPage />} />
        <Route path="/habits" element={<HabitsPage />} />
        <Route path="/stats" element={<StatsPage />} />
      </Routes>
    </div>
  )
}

function TopNavLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          'rounded-xl px-3 py-2 font-medium',
          isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100',
        ].join(' ')
      }
      end
    >
      {children}
    </NavLink>
  )
}
