import express from 'express'
import pool from '../db.js'
import { requireAuth } from '../middleware/auth.js'
import { auditLog, isValidIdentifier } from '../lib/security.js'

const router = express.Router()

router.get('/', requireAuth, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT m.*, u_from.name AS fromName, u_to.name AS toName, o.title AS offerTitle
      FROM messages m
      JOIN users u_from ON u_from.id = m.from_user_id
      JOIN users u_to ON u_to.id = m.to_user_id
      LEFT JOIN offers o ON o.id = m.offer_id
      WHERE m.from_user_id = ? OR m.to_user_id = ?
      ORDER BY m.created_at DESC`,
    [req.user.id, req.user.id]
  )

  const messages = rows.map((message) => ({
    ...message,
    from: {
      id: message.from_user_id,
      name: message.fromName
    },
    to: {
      id: message.to_user_id,
      name: message.toName
    },
    offerTitle: message.offerTitle
  }))

  res.json({ messages })
})

router.post('/', requireAuth, async (req, res) => {
  const { offerId, toUserId: explicitToUserId, text } = req.body
  if (typeof text !== 'string' || text.trim().length < 1) {
    return res.status(400).json({ error: 'text is required.' })
  }

  let toUserId = null
  if (explicitToUserId !== undefined && explicitToUserId !== null) {
    const explicitId = Number(explicitToUserId)
    if (!isValidIdentifier(explicitId)) {
      return res.status(400).json({ error: 'Invalid toUserId.' })
    }
    toUserId = explicitId
  }

  if (offerId !== undefined && offerId !== null) {
    const offerIdNumber = Number(offerId)
    if (!isValidIdentifier(offerIdNumber)) {
      return res.status(400).json({ error: 'Invalid offerId.' })
    }
    const [rows] = await pool.query('SELECT user_id FROM offers WHERE id = ?', [offerIdNumber])
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Offer not found.' })
    }
    toUserId = rows[0].user_id
  }

  if (!toUserId) {
    return res.status(400).json({ error: 'toUserId or offerId is required.' })
  }

  if (toUserId === req.user.id) {
    return res.status(400).json({ error: 'Cannot send a message to yourself.' })
  }

  await pool.query(
    'INSERT INTO messages (from_user_id, to_user_id, offer_id, text) VALUES (?, ?, ?, ?)',
    [req.user.id, toUserId, offerId ? Number(offerId) : null, text.trim()]
  )

  auditLog('message.sent', { fromUserId: req.user.id, toUserId, offerId: offerId ? Number(offerId) : null })
  res.status(201).json({ success: true })
})

export default router
