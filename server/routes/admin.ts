import { Router, type NextFunction, type Request, type Response } from 'express'
import rateLimit from 'express-rate-limit'
import { z } from 'zod'
import { productInputSchema } from '../../shared/catalogue.js'
import { checkPassword, createToken, verifyToken } from '../lib/auth.js'
import {
  createProduct,
  deleteProduct,
  isEphemeral,
  listProducts,
  updateProduct,
} from '../lib/catalogue.js'
import { isDemoAdmin } from '../lib/env.js'

export const adminRouter = Router()

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'too_many_attempts' },
})

function sendFields(res: Response, error: z.ZodError) {
  const fields: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'form'
    fields[key] ??= issue.message
  }
  res.status(422).json({ error: 'invalid_input', fields })
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const header = req.get('authorization') ?? ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!token || !verifyToken(token)) {
    res.status(401).json({ error: 'unauthorized' })
    return
  }
  next()
}

adminRouter.get('/config', (_req, res) => {
  res.json({ demoPassword: isDemoAdmin, ephemeral: isEphemeral() })
})

adminRouter.post('/login', loginLimiter, (req, res) => {
  const parsed = z.object({ password: z.string().min(1).max(200) }).safeParse(req.body)
  if (!parsed.success) {
    sendFields(res, parsed.error)
    return
  }
  if (!checkPassword(parsed.data.password)) {
    res.status(401).json({ error: 'bad_password' })
    return
  }
  res.json({ token: createToken(), ephemeral: isEphemeral(), demoPassword: isDemoAdmin })
})

adminRouter.get('/products', requireAdmin, async (_req, res, next) => {
  try {
    const result = await listProducts({ sort: 'recent', page: 1, limit: 24 })
    res.json({ items: result.items, total: result.total })
  } catch (error) {
    next(error)
  }
})

adminRouter.post('/products', requireAdmin, async (req, res, next) => {
  try {
    const parsed = productInputSchema.safeParse(req.body)
    if (!parsed.success) {
      sendFields(res, parsed.error)
      return
    }
    const item = await createProduct(parsed.data)
    res.status(201).json({ item })
  } catch (error) {
    next(error)
  }
})

adminRouter.patch('/products/:id', requireAdmin, async (req, res, next) => {
  try {
    const parsed = productInputSchema.safeParse(req.body)
    if (!parsed.success) {
      sendFields(res, parsed.error)
      return
    }
    const item = await updateProduct(String(req.params.id ?? ''), parsed.data)
    if (!item) {
      res.status(404).json({ error: 'product_not_found' })
      return
    }
    res.json({ item })
  } catch (error) {
    next(error)
  }
})

adminRouter.delete('/products/:id', requireAdmin, async (req, res, next) => {
  try {
    const removed = await deleteProduct(String(req.params.id ?? ''))
    if (!removed) {
      res.status(404).json({ error: 'product_not_found' })
      return
    }
    res.status(204).end()
  } catch (error) {
    next(error)
  }
})
