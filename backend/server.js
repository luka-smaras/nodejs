import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import path from 'path'
import authRoutes from './routes/auth.js'
import profileRoutes from './routes/profile.js'
import offersRoutes from './routes/offers.js'
import favoritesRoutes from './routes/favorites.js'
import messagesRoutes from './routes/messages.js'
import { sanitizeErrorMessage } from './lib/security.js'

dotenv.config()

// fail fast if critical env vars are missing
if (!process.env.JWT_SECRET) {
  console.error('ERROR: JWT_SECRET is not set. Create a .env file with JWT_SECRET=<your-secret> or set the environment variable before starting the server.')
  process.exit(1)
}

import runMigrations from './run_migrations.js'

const app = express()
const PORT = process.env.PORT || 4000

// allow dev origins dynamically (reflect origin) so different dev ports work
app.use(cors({ origin: true, credentials: true }))
// allow larger JSON payloads (some endpoints may still accept JSON)
app.use(express.json({ limit: '10mb' }))

// serve uploaded files from /uploads
const uploadsDir = path.join(process.cwd(), 'storage', 'uploads')
app.use('/uploads', express.static(uploadsDir))

app.use('/api/auth', authRoutes)
app.use('/api/profile', profileRoutes)
app.use('/api/offers', offersRoutes)
app.use('/api/favorites', favoritesRoutes)
app.use('/api/messages', messagesRoutes)

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use((err, req, res, next) => {
  console.error('Unhandled error', { message: err && err.message, stack: process.env.NODE_ENV !== 'production' ? err && err.stack : undefined })
  res.status(500).json({ error: sanitizeErrorMessage(err) })
})

;(async () => {
  try {
    await runMigrations()
  } catch (err) {
    console.error('Migrations failed:', err.message || err)
    process.exit(1)
  }

  app.listen(PORT, () => {
    console.log(`SwapSpot backend running on http://localhost:${PORT}`)
  })
})()
