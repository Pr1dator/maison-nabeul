import { createApp } from '../api/app'
import { env } from '../api/lib/env'

const port = Number.parseInt(env.PORT, 10) || 3002

createApp().listen(port, '127.0.0.1', () => {
  console.log(`[api] Maison Nabeul sur http://127.0.0.1:${port}`)
})
