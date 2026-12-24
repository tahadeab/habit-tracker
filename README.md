# Habit Tracker 📅

[![Live Demo](https://img.shields.io/badge/Live%20Demo-tahadeab.github.io%2Fhabit--tracker-2ea44f?style=flat&logo=githubpages&logoColor=white)](https://tahadeab.github.io/habit-tracker/)
[![Release](https://img.shields.io/github/v/release/tahadeab/habit-tracker?style=flat&logo=github)](https://github.com/tahadeab/habit-tracker/releases/latest)
[![CodeQL](https://github.com/tahadeab/habit-tracker/actions/workflows/codeql.yml/badge.svg)](https://github.com/tahadeab/habit-tracker/actions/workflows/codeql.yml)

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

## ✨ Features

- **Today view** — check in on habits scheduled for today
- **Habit management** — create, edit and archive habits with versioned schedules:
  - Daily
  - Specific weekdays
  - *N* times per week
- **Statistics** — streaks, completion history and progress insights
- **Local persistence** in the browser, with an optional **REST API** (`server/`)
- **Auth** — email + password with JWT, bcrypt password hashing and `helmet` security headers
- **PostgreSQL + Prisma** data model: `User`, `Habit`, `HabitScheduleVersion`, `HabitCompletion`

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 · TypeScript · Vite · React Router · Tailwind CSS 4 |
| State | React Context (`AppStateProvider`) |
| Backend (`server/`) | Express 5 · TypeScript · Prisma ORM · JWT · bcryptjs · helmet |
| Database | PostgreSQL (works with Supabase / Neon / any managed Postgres) |
| Lint | Oxlint |
| Deployment | Vercel (frontend, SPA rewrites in `vercel.json`) |

---

## 📁 Project Structure

```
├── src/
│   ├── pages/          # TodayPage · HabitsPage · StatsPage
│   ├── domain/         # progress, schedule, types
│   ├── state/          # AppStateProvider, persistence
│   └── lib/            # date & id helpers
├── server/
│   ├── prisma/         # schema.prisma
│   └── src/            # auth, routes, middleware
├── vercel.json         # SPA rewrites
└── package.json
```

---

## 🚀 Getting Started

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

## 📄 License

MIT — see [LICENSE](LICENSE).

**Author:** Taha Dhiab · [github.com/tahadeab-ai](https://github.com/tahadeab-ai)
