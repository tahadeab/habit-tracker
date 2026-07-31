import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { env } from './env'
import { authRouter } from './routes/auth'
import { habitsRouter } from './routes/habits'
import { stateRouter } from './routes/state'

const app = express()

app.use(helmet())
app.use(
  cors({
    origin: env.webOrigin,
    credentials: false,
  }),
)
app.use(express.json({ limit: '1mb' }))

app.get('/api/health', (_req, res) => res.json({ ok: true }))
app.use('/api/auth', authRouter)
app.use('/api/habits', habitsRouter)
app.use('/api/state', stateRouter)

app.use((req, res) => res.status(404).json({ error: 'Not found', path: req.path }))

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const message = err instanceof Error ? err.message : 'Unknown error'
  return res.status(500).json({ error: 'Internal server error', message })
})

app.listen(env.port, () => {
  process.stdout.write(`API listening on http://localhost:${env.port}\n`)
})

