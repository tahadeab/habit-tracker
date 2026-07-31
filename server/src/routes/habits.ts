import { Router } from 'express'
import { Prisma, type ScheduleType } from '@prisma/client'
import { prisma } from '../prisma'
import { requireAuth } from '../middleware/auth'
import { dateKeyToDate, dateToDateKey, isDateKey } from '../lib/dateKey'

export const habitsRouter = Router()

habitsRouter.use(requireAuth)

habitsRouter.get('/', async (req, res) => {
  const userId = req.userId
  if (!userId) return res.status(401).json({ error: 'Unauthorized' })
  const habits = await prisma.habit.findMany({
    where: { userId },
    include: { schedules: { orderBy: { effectiveFrom: 'asc' } } },
    orderBy: { createdAt: 'desc' },
  })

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
  })
})

habitsRouter.post('/', async (req, res) => {
  const userId = req.userId
  if (!userId) return res.status(401).json({ error: 'Unauthorized' })
  const name = String(req.body?.name ?? '').trim()
  const startDate = String(req.body?.startDate ?? '').trim()
  const schedule = req.body?.schedule as
    | { effectiveFrom: string; type: ScheduleType; params: unknown }
    | undefined

  if (!name) return res.status(400).json({ error: 'Name required' })
  if (!isDateKey(startDate)) return res.status(400).json({ error: 'Invalid startDate' })
  if (!schedule) return res.status(400).json({ error: 'Schedule required' })
  if (!isDateKey(String(schedule.effectiveFrom ?? '')))
    return res.status(400).json({ error: 'Invalid schedule.effectiveFrom' })
  if (!['daily', 'weekdays', 'times_per_week'].includes(String(schedule.type)))
    return res.status(400).json({ error: 'Invalid schedule.type' })

  const habit = await prisma.habit.create({
    data: {
      userId,
      name,
      startDate: dateKeyToDate(startDate),
      schedules: {
        create: {
          effectiveFrom: dateKeyToDate(schedule.effectiveFrom),
          type: schedule.type,
          params: (schedule.params ?? {}) as Prisma.InputJsonValue,
        },
      },
    },
    include: { schedules: { orderBy: { effectiveFrom: 'asc' } } },
  })

  return res.status(201).json({
    habit: {
      id: habit.id,
      name: habit.name,
      startDate: dateToDateKey(habit.startDate),
      archivedAt: habit.archivedAt ? habit.archivedAt.toISOString() : null,
      createdAt: habit.createdAt.toISOString(),
      updatedAt: habit.updatedAt.toISOString(),
      schedules: habit.schedules.map((s) => ({
        id: s.id,
        effectiveFrom: dateToDateKey(s.effectiveFrom),
        type: s.type,
        params: s.params,
        createdAt: s.createdAt.toISOString(),
      })),
    },
  })
})

habitsRouter.patch('/:habitId', async (req, res) => {
  const userId = req.userId
  if (!userId) return res.status(401).json({ error: 'Unauthorized' })
  const habitId = String(req.params.habitId)
  const name = req.body?.name === undefined ? undefined : String(req.body.name).trim()
  const archived = req.body?.archived === undefined ? undefined : Boolean(req.body.archived)

  const habit = await prisma.habit.findFirst({ where: { id: habitId, userId } })
  if (!habit) return res.status(404).json({ error: 'Habit not found' })

  const next = await prisma.habit.update({
    where: { id: habitId },
    data: {
      name: name === undefined ? undefined : name,
      archivedAt: archived === undefined ? undefined : archived ? new Date() : null,
    },
    include: { schedules: { orderBy: { effectiveFrom: 'asc' } } },
  })

  return res.json({
    habit: {
      id: next.id,
      name: next.name,
      startDate: dateToDateKey(next.startDate),
      archivedAt: next.archivedAt ? next.archivedAt.toISOString() : null,
      createdAt: next.createdAt.toISOString(),
      updatedAt: next.updatedAt.toISOString(),
      schedules: next.schedules.map((s) => ({
        id: s.id,
        effectiveFrom: dateToDateKey(s.effectiveFrom),
        type: s.type,
        params: s.params,
        createdAt: s.createdAt.toISOString(),
      })),
    },
  })
})

habitsRouter.post('/:habitId/schedules', async (req, res) => {
  const userId = req.userId
  if (!userId) return res.status(401).json({ error: 'Unauthorized' })
  const habitId = String(req.params.habitId)
  const effectiveFrom = String(req.body?.effectiveFrom ?? '').trim()
  const type = String(req.body?.type ?? '').trim() as ScheduleType
  const params = (req.body?.params ?? {}) as unknown

  if (!isDateKey(effectiveFrom)) return res.status(400).json({ error: 'Invalid effectiveFrom' })
  if (!['daily', 'weekdays', 'times_per_week'].includes(type))
    return res.status(400).json({ error: 'Invalid type' })

  const habit = await prisma.habit.findFirst({
    where: { id: habitId, userId },
    select: { id: true },
  })
  if (!habit) return res.status(404).json({ error: 'Habit not found' })

  const latest = await prisma.habitScheduleVersion.findFirst({
    where: { habitId },
    orderBy: { effectiveFrom: 'desc' },
    select: { effectiveFrom: true },
  })
  if (latest && dateKeyToDate(effectiveFrom) <= latest.effectiveFrom) {
    return res.status(400).json({ error: 'effectiveFrom must be after the latest schedule version' })
  }

  const schedule = await prisma.habitScheduleVersion.create({
    data: {
      habitId,
      effectiveFrom: dateKeyToDate(effectiveFrom),
      type,
      params: params as Prisma.InputJsonValue,
    },
  })

  return res.status(201).json({
    schedule: {
      id: schedule.id,
      effectiveFrom: dateToDateKey(schedule.effectiveFrom),
      type: schedule.type,
      params: schedule.params,
      createdAt: schedule.createdAt.toISOString(),
    },
  })
})

habitsRouter.put('/:habitId/completions/:date', async (req, res) => {
  const userId = req.userId
  if (!userId) return res.status(401).json({ error: 'Unauthorized' })
  const habitId = String(req.params.habitId)
  const date = String(req.params.date)

  if (!isDateKey(date)) return res.status(400).json({ error: 'Invalid date' })

  const habit = await prisma.habit.findFirst({
    where: { id: habitId, userId },
    select: { id: true },
  })
  if (!habit) return res.status(404).json({ error: 'Habit not found' })

  const completion = await prisma.habitCompletion.upsert({
    where: { habitId_completedOn: { habitId, completedOn: dateKeyToDate(date) } },
    create: { habitId, completedOn: dateKeyToDate(date) },
    update: {},
  })

  return res.json({
    completion: {
      id: completion.id,
      habitId: completion.habitId,
      date: dateToDateKey(completion.completedOn),
      createdAt: completion.createdAt.toISOString(),
    },
  })
})

habitsRouter.delete('/:habitId/completions/:date', async (req, res) => {
  const userId = req.userId
  if (!userId) return res.status(401).json({ error: 'Unauthorized' })
  const habitId = String(req.params.habitId)
  const date = String(req.params.date)

  if (!isDateKey(date)) return res.status(400).json({ error: 'Invalid date' })

  const habit = await prisma.habit.findFirst({
    where: { id: habitId, userId },
    select: { id: true },
  })
  if (!habit) return res.status(404).json({ error: 'Habit not found' })

  await prisma.habitCompletion.deleteMany({
    where: { habitId, completedOn: dateKeyToDate(date) },
  })

  return res.status(204).send()
})
