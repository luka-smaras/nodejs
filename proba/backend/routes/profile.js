import express from 'express'
import pool from '../db.js'
import { requireAuth } from '../middleware/auth.js'

const router = express.Router()

router.get('/', requireAuth, async (req, res) => {
  const [rows] = await pool.query('SELECT id, name, email, location, bio, profile_picture, email_notifications, trade_alerts, marketing_emails, private_profile, show_location, created_at FROM users WHERE id = ?', [req.user.id])
  if (rows.length === 0) {
    return res.status(404).json({ error: 'User not found.' })
  }
  res.json({ user: rows[0] })
})

router.put('/', requireAuth, async (req, res) => {
  const {
    name,
    email,
    location,
    bio,
    emailNotifications,
    tradeAlerts,
    marketingEmails,
    privateProfile,
    showLocation
  } = req.body

  const [existing] = await pool.query('SELECT id FROM users WHERE email = ? AND id != ?', [email, req.user.id])
  if (existing.length > 0) {
    return res.status(409).json({ error: 'Email is already used by another account.' })
  }

  await pool.query(
    `UPDATE users SET name = ?, email = ?, location = ?, bio = ?, email_notifications = ?, trade_alerts = ?, marketing_emails = ?, private_profile = ?, show_location = ? WHERE id = ?`,
    [
      name,
      email,
      location || null,
      bio || null,
      emailNotifications ? 1 : 0,
      tradeAlerts ? 1 : 0,
      marketingEmails ? 1 : 0,
      privateProfile ? 1 : 0,
      showLocation ? 1 : 0,
      req.user.id
    ]
  )

  const [rows] = await pool.query('SELECT id, name, email, location, bio, profile_picture, email_notifications, trade_alerts, marketing_emails, private_profile, show_location, created_at FROM users WHERE id = ?', [req.user.id])
  res.json({ user: rows[0] })
})

// public profile view by id (no sensitive fields)
router.get('/:id', async (req, res) => {
  const [rows] = await pool.query('SELECT id, name, location, bio, profile_picture, created_at FROM users WHERE id = ?', [req.params.id])
  if (rows.length === 0) return res.status(404).json({ error: 'User not found.' })
  res.json({ user: rows[0] })
})

export default router
