import express from 'express'
import pool from '../db.js'
import { requireAuth } from '../middleware/auth.js'
import { auditLog, isValidIdentifier } from '../lib/security.js'

const router = express.Router()

router.get('/', requireAuth, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT o.*, u.name AS sellerName, u.location AS sellerLocation
      FROM favorites f
      JOIN offers o ON o.id = f.offer_id
      JOIN users u ON u.id = o.user_id
      WHERE f.user_id = ?
      ORDER BY f.created_at DESC`,
    [req.user.id]
  )
  const favorites = rows.map((offer) => ({
    ...offer,
    images: offer.images ? JSON.parse(offer.images) : [],
    seller: {
      id: offer.user_id,
      name: offer.sellerName,
      location: offer.sellerLocation
    }
  }))
  res.json({ favorites })
})

router.post('/:offerId', requireAuth, async (req, res) => {
  const { offerId } = req.params
  const offerIdNumber = Number(offerId)
  if (!isValidIdentifier(offerIdNumber)) {
    return res.status(400).json({ error: 'Invalid offer id.' })
  }

  const [exists] = await pool.query('SELECT id FROM offers WHERE id = ?', [offerIdNumber])
  if (exists.length === 0) {
    return res.status(404).json({ error: 'Offer not found.' })
  }

  const [favoriteRows] = await pool.query('SELECT id FROM favorites WHERE user_id = ? AND offer_id = ?', [req.user.id, offerIdNumber])
  if (favoriteRows.length > 0) {
    await pool.query('DELETE FROM favorites WHERE user_id = ? AND offer_id = ?', [req.user.id, offerIdNumber])
    auditLog('favorite.removed', { userId: req.user.id, offerId: offerIdNumber })
    return res.json({ favorite: false })
  }

  await pool.query('INSERT INTO favorites (user_id, offer_id) VALUES (?, ?)', [req.user.id, offerIdNumber])
  auditLog('favorite.added', { userId: req.user.id, offerId: offerIdNumber })
  res.json({ favorite: true })
})

export default router
