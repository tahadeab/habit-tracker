import { Router } from 'express'
import { prisma } from '../prisma'
import { signAccessToken } from '../auth/jwt'
import { hashPassword, verifyPassword } from '../auth/password'
import { requireAuth } from '../middleware/auth'

export const authRouter = Router()

authRouter.post('/register', async (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase()
  const password = String(req.body?.password ?? '')
  const timezone = String(req.body?.timezone ?? 'UTC').trim() || 'UTC'

  if (!email.includes('@')) return res.status(400).json({ error: 'Invalid email' })
  if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 chars' })

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) return res.status(409).json({ error: 'Email already in use' })

  const passwordHash = await hashPassword(password)
  const user = await prisma.user.create({
    data: { email, passwordHash, timezone },
    select: { id: true, email: true, timezone: true },
  })

  const token = signAccessToken(user.id)
  return res.status(201).json({ token, user })
})

authRouter.post('/login', async (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase()
  const password = String(req.body?.password ?? '')

  if (!email || !password) return res.status(400).json({ error: 'Email and password required' })

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) return res.status(401).json({ error: 'Invalid credentials' })

  const ok = await verifyPassword(password, user.passwordHash)
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' })

  const token = signAccessToken(user.id)
  return res.json({ token, user: { id: user.id, email: user.email, timezone: user.timezone } })
})

authRouter.get('/me', requireAuth, async (req, res) => {
  const userId = req.userId
  if (!userId) return res.status(401).json({ error: 'Unauthorized' })
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, timezone: true, createdAt: true, updatedAt: true },
  })
  if (!user) return res.status(404).json({ error: 'User not found' })
  return res.json({ user })
})
