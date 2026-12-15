import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { adminPassword, env } from './env.js'

const TOKEN_TTL_MS = 8 * 60 * 60 * 1000

// Without AUTH_SECRET the key is random: sessions end when the server restarts, but nobody can forge one.
const secret = env.AUTH_SECRET ?? randomBytes(32).toString('hex')

function sign(payload: string): string {
  return createHmac('sha256', secret).update(payload).digest('base64url')
}

export function checkPassword(candidate: string): boolean {
  const expected = Buffer.from(adminPassword)
  const given = Buffer.from(candidate)
  if (expected.length !== given.length) return false
  return timingSafeEqual(expected, given)
}

export function createToken(): string {
  const payload = `admin.${Date.now() + TOKEN_TTL_MS}`
  return `${payload}.${sign(payload)}`
}

export function verifyToken(token: string): boolean {
  const parts = token.split('.')
  if (parts.length !== 3) return false
  const [name, expires, signature] = parts
  if (!name || !expires || !signature) return false
  const expected = sign(`${name}.${expires}`)
  const a = Buffer.from(signature)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false
  return Number(expires) > Date.now()
}
