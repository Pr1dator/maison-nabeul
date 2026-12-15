import 'dotenv/config'
import { z } from 'zod'

/**
 * Every secret is optional: the catalogue must run with no database and no
 * password set, and say so honestly in the admin area.
 */
const schema = z.object({
  MONGODB_URI: z.string().trim().optional(),
  CORS_ORIGINS: z
    .string()
    .trim()
    .default('http://localhost:5174,http://127.0.0.1:5174'),
  ADMIN_PASSWORD: z.string().trim().optional(),
  AUTH_SECRET: z.string().trim().optional(),
  PORT: z.string().trim().default('3002'),
  NODE_ENV: z.string().trim().default('development'),
})

const parsed = schema.parse(process.env)

export const env = {
  ...parsed,
  MONGODB_URI: parsed.MONGODB_URI || undefined,
  ADMIN_PASSWORD: parsed.ADMIN_PASSWORD || undefined,
  AUTH_SECRET: parsed.AUTH_SECRET || undefined,
}

export const allowedOrigins = env.CORS_ORIGINS.split(',')
  .map((value) => value.trim())
  .filter(Boolean)

/** Password shown in the README, used only when ADMIN_PASSWORD is not set. */
export const DEMO_PASSWORD = 'atelier-2026'

export const adminPassword = env.ADMIN_PASSWORD ?? DEMO_PASSWORD
export const isDemoAdmin = env.ADMIN_PASSWORD === undefined
