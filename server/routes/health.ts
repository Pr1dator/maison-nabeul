import { Router } from 'express'
import { isDbConfigured } from '../lib/db.js'

export const healthRouter = Router()

healthRouter.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'maison-nabeul',
    database: isDbConfigured() ? 'configured' : 'memory',
    time: new Date().toISOString(),
  })
})
