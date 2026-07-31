import { Router } from 'express'
import { prisma } from '../prisma'
import { requireAuth } from '../middleware/auth'
import { dateToDateKey } from '../lib/dateKey'

export const stateRouter = Router()

stateRouter.use(requireAuth)

stateRouter.get('/', async (req, res) => {
  const userId = req.userId
  if (!userId) return res.status(401).json({ error: 'Unauthorized' })

  const [habits, completions] = await Promise.all([
    prisma.habit.findMany({
      where: { userId },
      include: { schedules: { orderBy: { effectiveFrom: 'asc' } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.habitCompletion.findMany({
      where: { habit: { userId } },
      orderBy: { createdAt: 'desc' },
    }),
  ])

  return res.json({
    habits: habits.map((h) => ({
      id: h.id,
      name: h.name,
      startDate: dateToDateKey(h.startDate),
      archivedAt: h.archivedAt ? h.archivedAt.toISOString() : null,
      createdAt: h.createdAt.toISOString(),
      updatedAt: h.updatedAt.toISOString(),
      schedules: h.schedules.map((s) => ({
        id: s.id,
        effectiveFrom: dateToDateKey(s.effectiveFrom),
        type: s.type,
        params: s.params,
        createdAt: s.createdAt.toISOString(),
      })),
    })),
    completions: completions.map((c) => ({
      id: c.id,
      habitId: c.habitId,
      date: dateToDateKey(c.completedOn),
      createdAt: c.createdAt.toISOString(),
    })),
  })
})
