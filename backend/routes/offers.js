import express from 'express'
import pool from '../db.js'
import { requireAuth } from '../middleware/auth.js'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import sharp from 'sharp'
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { auditLog, isAllowedImageMimeType, isValidIdentifier, sanitizeErrorMessage } from '../lib/security.js'

const router = express.Router()

// prepare uploads directory
const uploadsPath = path.join(process.cwd(), 'storage', 'uploads')
if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true })
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsPath),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`
    const ext = path.extname(file.originalname) || ''
    cb(null, `${unique}${ext}`)
  }
})

// validation and limits: images only, max 5MB per file, up to 10 files
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 10 },
  fileFilter: (req, file, cb) => {
    if (!isAllowedImageMimeType(file.mimetype)) {
      return cb(new Error('Only image uploads are allowed'))
    }
    cb(null, true)
  }
})

const s3Client = process.env.AWS_S3_BUCKET ? new S3Client({ region: process.env.AWS_REGION }) : null

function resolveUploadPath(filename) {
  const safeName = path.basename(filename || '')
  if (!safeName || safeName !== filename || safeName.includes('\0')) {
    throw new Error('Invalid upload filename')
  }

  const baseDir = path.resolve(uploadsPath)
  const resolvedPath = path.resolve(baseDir, safeName)
  const relativePath = path.relative(baseDir, resolvedPath)

  if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
    throw new Error('Invalid upload path')
  }

  return resolvedPath
}

async function processOfferImage(file, { protocol, host }) {
  const filePath = resolveUploadPath(file.filename)

  try {
    const buffer = await sharp(filePath).resize({ width: 1200, withoutEnlargement: true }).toBuffer()
    fs.writeFileSync(filePath, buffer)

    if (s3Client) {
      const key = `uploads/${path.basename(file.filename)}`
      const fileStream = fs.createReadStream(filePath)
      await s3Client.send(new PutObjectCommand({ Bucket: process.env.AWS_S3_BUCKET, Key: key, Body: fileStream, ContentType: file.mimetype }))
      const base = process.env.AWS_S3_URL_BASE || `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com`
      try { fs.unlinkSync(filePath) } catch (e) {}
      return `${base}/${key}`
    }

    return `${protocol}://${host}/uploads/${path.basename(file.filename)}`
  } catch (err) {
    auditLog('offer.image.failed', { file: file.filename, error: sanitizeErrorMessage(err) })
    return null
  }
}

function parseRows(rows) {
  return rows.map((offer) => ({
    ...offer,
    images: (() => {
      if (!offer.images) return []
      try {
        const imgs = JSON.parse(offer.images)
        // filter out data: URIs (base64 inline) — only serve real URLs
        return Array.isArray(imgs) ? imgs.filter(u => typeof u === 'string' && !u.startsWith('data:')) : []
      } catch (err) {
        return []
      }
    })(),
    condition: offer.item_condition || offer.condition || null,
    seller: {
      id: offer.user_id,
      name: offer.sellerName,
      location: offer.sellerLocation,
      profile_picture: offer.sellerPicture || null
    }
  }))
}

router.get('/', async (req, res) => {
  const { category, search } = req.query
  let query = `SELECT o.*, u.name AS sellerName, u.location AS sellerLocation, u.profile_picture AS sellerPicture
    FROM offers o
    JOIN users u ON u.id = o.user_id
    WHERE 1=1`
  const params = []

  if (category) {
    query += ' AND o.category = ?'
    params.push(category)
  }

  if (search) {
    query += ' AND (o.title LIKE ? OR o.offered LIKE ? OR o.wanted LIKE ? OR o.description LIKE ?)'
    const searchValue = `%${search}%`
    params.push(searchValue, searchValue, searchValue, searchValue)
  }

  query += ' ORDER BY o.created_at DESC'
  const [rows] = await pool.query(query, params)
  res.json({ offers: parseRows(rows) })
})

router.get('/mine', requireAuth, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT o.*, u.name AS sellerName, u.location AS sellerLocation, u.profile_picture AS sellerPicture
      FROM offers o
      JOIN users u ON u.id = o.user_id
      WHERE o.user_id = ?
      ORDER BY o.created_at DESC`,
    [req.user.id]
  )
  res.json({ offers: parseRows(rows) })
})

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id)
  if (!isValidIdentifier(id)) {
    return res.status(400).json({ error: 'Invalid offer id.' })
  }

  const [rows] = await pool.query(
    `SELECT o.*, u.name AS sellerName, u.location AS sellerLocation, u.profile_picture AS sellerPicture
      FROM offers o
      JOIN users u ON u.id = o.user_id
      WHERE o.id = ?`,
    [id]
  )
  if (rows.length === 0) {
    return res.status(404).json({ error: 'Offer not found.' })
  }
  res.json({ offer: parseRows(rows)[0] })
})

router.post('/', requireAuth, upload.array('images', 10), async (req, res) => {
  // process multipart files (req.files) and produce public URLs for images
  const {
    title,
    offered,
    wanted,
    description,
    category,
    condition,
    location,
    contactInfo
  } = req.body

  if (typeof title !== 'string' || title.trim().length < 3 || typeof offered !== 'string' || offered.trim().length < 1 || typeof wanted !== 'string' || wanted.trim().length < 1 || typeof category !== 'string' || category.trim().length < 1 || typeof condition !== 'string' || condition.trim().length < 1 || typeof location !== 'string' || location.trim().length < 1 || typeof contactInfo !== 'string' || contactInfo.trim().length < 1) {
    return res.status(400).json({ error: 'Invalid offer data.' })
  }

  let images = []
  if (req.files && req.files.length) {
    const imageResults = await Promise.all(
      req.files.map((file) => processOfferImage(file, { protocol: req.protocol, host: req.get('host') }))
    )
    images = imageResults.filter(Boolean)
  }

  if (!title || !offered || !wanted || !category || !condition || !location || !contactInfo) {
    return res.status(400).json({ error: 'Missing required offer fields.' })
  }

  const imagesJson = images && images.length ? JSON.stringify(images) : JSON.stringify([])

  const [result] = await pool.query(
    `INSERT INTO offers
      (user_id, title, offered, wanted, description, category, item_condition, location, contact_info, images)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [req.user.id, title.trim(), offered.trim(), wanted.trim(), (description || '').trim(), category.trim(), condition.trim(), location.trim(), contactInfo.trim(), imagesJson]
  )

  const [rows] = await pool.query(
    `SELECT o.*, u.name AS sellerName, u.location AS sellerLocation
      FROM offers o
      JOIN users u ON u.id = o.user_id
      WHERE o.id = ?`,
    [result.insertId]
  )

  auditLog('offer.created', { userId: req.user.id, offerId: result.insertId })
  res.status(201).json({ offer: parseRows(rows)[0] })
})

// get offers for a specific user id (public)
router.get('/user/:id', async (req, res) => {
  const id = Number(req.params.id)
  if (!isValidIdentifier(id)) {
    return res.status(400).json({ error: 'Invalid user id.' })
  }

  const [rows] = await pool.query(
    `SELECT o.*, u.name AS sellerName, u.location AS sellerLocation, u.profile_picture AS sellerPicture
      FROM offers o
      JOIN users u ON u.id = o.user_id
      WHERE o.user_id = ?
      ORDER BY o.created_at DESC`,
    [req.params.id]
  )
  res.json({ offers: parseRows(rows) })
})

export default router
