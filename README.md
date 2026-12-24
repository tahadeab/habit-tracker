# Habit Tracker Γëí╞Æ├┤├á

[![Live Demo](https://img.shields.io/badge/Live%20Demo-tahadeab.github.io%2Fhabit--tracker-2ea44f?style=flat&logo=githubpages&logoColor=white)](https://tahadeab.github.io/habit-tracker/)

[![CI](https://github.com/tahadeab/habit-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/tahadeab/habit-tracker/actions/workflows/ci.yml)

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Express](https://img.shields.io/badge/Express-5-000000?style=flat&logo=express&logoColor=white)](https://expressjs.com)
[![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?style=flat&logo=prisma&logoColor=white)](https://www.prisma.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A full-stack **habit tracking web app**: plan daily, weekday or weekly habits, check them off on the **Today** page, and review your consistency on the **Stats** page.

---

## ╬ô┬ú┬┐ Features

- **Today view** ╬ô├ç├╢ check in on habits scheduled for today
- **Habit management** ╬ô├ç├╢ create, edit and archive habits with versioned schedules:
  - Daily
  - Specific weekdays
  - *N* times per week
- **Statistics** ╬ô├ç├╢ streaks, completion history and progress insights
- **Local persistence** in the browser, with an optional **REST API** (`server/`)
- **Auth** ╬ô├ç├╢ email + password with JWT, bcrypt password hashing and `helmet` security headers
- **PostgreSQL + Prisma** data model: `User`, `Habit`, `HabitScheduleVersion`, `HabitCompletion`

---

## Γëí╞Æ┬ó├íΓê⌐Γòò├à Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 Γö¼Γòû TypeScript Γö¼Γòû Vite Γö¼Γòû React Router Γö¼Γòû Tailwind CSS 4 |
| State | React Context (`AppStateProvider`) |
| Backend (`server/`) | Express 5 Γö¼Γòû TypeScript Γö¼Γòû Prisma ORM Γö¼Γòû JWT Γö¼Γòû bcryptjs Γö¼Γòû helmet |
| Database | PostgreSQL (works with Supabase / Neon / any managed Postgres) |
| Lint | Oxlint |
| Deployment | Vercel (frontend, SPA rewrites in `vercel.json`) |

---

## Γëí╞Æ├┤├╝ Project Structure

```
╬ô├╢┬ú╬ô├╢├ç╬ô├╢├ç src/
╬ô├╢├⌐   ╬ô├╢┬ú╬ô├╢├ç╬ô├╢├ç pages/          # TodayPage Γö¼Γòû HabitsPage Γö¼Γòû StatsPage
╬ô├╢├⌐   ╬ô├╢┬ú╬ô├╢├ç╬ô├╢├ç domain/         # progress, schedule, types
╬ô├╢├⌐   ╬ô├╢┬ú╬ô├╢├ç╬ô├╢├ç state/          # AppStateProvider, persistence
╬ô├╢├⌐   ╬ô├╢├╢╬ô├╢├ç╬ô├╢├ç lib/            # date & id helpers
╬ô├╢┬ú╬ô├╢├ç╬ô├╢├ç server/
╬ô├╢├⌐   ╬ô├╢┬ú╬ô├╢├ç╬ô├╢├ç prisma/         # schema.prisma
╬ô├╢├⌐   ╬ô├╢├╢╬ô├╢├ç╬ô├╢├ç src/            # auth, routes, middleware
╬ô├╢┬ú╬ô├╢├ç╬ô├╢├ç vercel.json         # SPA rewrites
╬ô├╢├╢╬ô├╢├ç╬ô├╢├ç package.json
```

---

## Γëí╞Æ├£├ç Getting Started

### Frontend

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build to dist/
```

### Backend (optional)

```bash
cd server
npm install
cp .env.example .env   # fill in your values
npm run prisma:generate
npm run db:migrate
npm run dev            # http://localhost:3001
```

**Environment variables** (`server/.env`):

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
JWT_SECRET="change-me"
PORT="3001"
WEB_ORIGIN="http://localhost:5173"
```

### Deploy on Vercel

The frontend includes `vercel.json` with SPA rewrites, so it can be deployed directly:

```bash
npx vercel
```

Host the API separately (Render, Railway, Fly.io) with a managed PostgreSQL database.

---

## Γëí╞Æ├┤├ñ License

MIT ╬ô├ç├╢ see [LICENSE](LICENSE).

**Author:** Taha Dhiab Γö¼Γòû [github.com/tahadeab-ai](https://github.com/tahadeab-ai)