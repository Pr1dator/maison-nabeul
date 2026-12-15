import express, { type NextFunction, type Request, type Response } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { allowedOrigins } from './lib/env'
import { adminRouter } from './routes/admin'
import { categoriesRouter } from './routes/categories'
import { healthRouter } from './routes/health'
import { productsRouter } from './routes/products'

export function createApp() {
  const app = express()

  app.disable('x-powered-by')
  // Vercel puts the function behind a proxy; needed for correct client IPs.
  app.set('trust proxy', 1)

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true)
          return
        }
        callback(new Error('Origin not allowed by CORS'))
      },
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    }),
  )
  app.use(express.json({ limit: '32kb' }))
  app.use(express.urlencoded({ extended: false, limit: '32kb' }))

  app.use('/api/health', healthRouter)
  app.use('/api/products', productsRouter)
  app.use('/api/categories', categoriesRouter)
  app.use('/api/admin', adminRouter)

  app.use((_req, res) => {
    res.status(404).json({ error: 'not_found' })
  })

  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const message = error instanceof Error ? error.message : 'Unknown error'
    if (message.includes('CORS')) {
      res.status(403).json({ error: 'cors_rejected' })
      return
    }
    console.error('[api] unhandled error', error)
    res.status(500).json({ error: 'server_error' })
  })

  return app
}
