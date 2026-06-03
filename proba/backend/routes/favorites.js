import express from 'express'
import pool from '../db.js'
import { requireAuth } from '../middleware/auth.js'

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
  const [exists] = await pool.query('SELECT id FROM offers WHERE id = ?', [offerId])
  if (exists.length === 0) {
    return res.status(404).json({ error: 'Offer not found.' })
  }

  const [favoriteRows] = await pool.query('SELECT id FROM favorites WHERE user_id = ? AND offer_id = ?', [req.user.id, offerId])
  if (favoriteRows.length > 0) {
    await pool.query('DELETE FROM favorites WHERE user_id = ? AND offer_id = ?', [req.user.id, offerId])
    return res.json({ favorite: false })
  }

  await pool.query('INSERT INTO favorites (user_id, offer_id) VALUES (?, ?)', [req.user.id, offerId])
  res.json({ favorite: true })
})

export default router
