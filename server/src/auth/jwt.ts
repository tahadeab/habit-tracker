import jwt from 'jsonwebtoken'
import { env } from '../env'

export type AuthTokenPayload = {
  sub: string
}

export function signAccessToken(userId: string) {
  return jwt.sign({ sub: userId } satisfies AuthTokenPayload, env.jwtSecret, {
    expiresIn: '30d',
  })
}

export function verifyAccessToken(token: string): AuthTokenPayload {
  const payload = jwt.verify(token, env.jwtSecret)
  if (!payload || typeof payload !== 'object') throw new Error('Invalid token')
  const sub = (payload as { sub?: unknown }).sub
  if (typeof sub !== 'string') throw new Error('Invalid token')
  return { sub }
}

