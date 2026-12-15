import { createApp } from './app.js'
import { env } from './lib/env.js'

const port = Number.parseInt(env.PORT, 10) || 3002

createApp().listen(port, '127.0.0.1', () => {
  console.log(`[api] Maison Nabeul sur http://127.0.0.1:${port}`)
})
