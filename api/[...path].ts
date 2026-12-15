import type { VercelRequest, VercelResponse } from '@vercel/node'
import { createApp } from './app'

// One serverless function for every /api/* route: the cheapest Vercel setup.
const app = createApp()

export default function handler(req: VercelRequest, res: VercelResponse) {
  app(req as unknown as never, res as unknown as never)
}
