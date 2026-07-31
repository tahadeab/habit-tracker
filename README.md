# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## Backend (Node.js + Postgres)

This repo includes a Node.js API in [server/](file:///c:/Users/O2/Documents/trae_projects/habit_tracker/server) using Express + Prisma, targeting a Postgres database (Supabase Postgres recommended).

### Setup

- Copy [server/.env.example](file:///c:/Users/O2/Documents/trae_projects/habit_tracker/server/.env.example) to `server/.env`
- Fill in `DATABASE_URL` and `DIRECT_URL` from your Supabase project
- Set `JWT_SECRET` to a random string

### Run API

```bash
cd server
npm install
npm run db:migrate
npm run dev
```

The frontend is configured to proxy `/api/*` to `http://localhost:3001` in dev via [vite.config.ts](file:///c:/Users/O2/Documents/trae_projects/habit_tracker/vite.config.ts).
