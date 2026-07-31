import type { NextFunction, Request, Response } from 'express'
import { verifyAccessToken } from '../auth/jwt'

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.header('authorization')
  if (!header) return res.status(401).json({ error: 'Missing Authorization header' })
  const [scheme, token] = header.split(' ')
  if (scheme !== 'Bearer' || !token) return res.status(401).json({ error: 'Invalid auth header' })

  try {
    const payload = verifyAccessToken(token)
    req.userId = payload.sub
    return next()
  } catch {
    return res.status(401).json({ error: 'Invalid token' })
  }
}
