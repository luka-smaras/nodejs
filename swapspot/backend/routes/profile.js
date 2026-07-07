import express from 'express'
import pool from '../db.js'
import { requireAuth } from '../middleware/auth.js'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import sharp from 'sharp'
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'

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

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) return cb(new Error('Only image uploads allowed'))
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

// upload or update profile picture
router.put('/picture', requireAuth, upload.single('profilePicture'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' })

  const filePath = resolveUploadPath(req.file.filename)
  let profileUrl = null
  try {
    const buffer = await sharp(filePath).resize({ width: 800, withoutEnlargement: true }).toBuffer()
    fs.writeFileSync(filePath, buffer)

    if (s3Client) {
      const key = `uploads/${req.file.filename}`
      const fileStream = fs.createReadStream(filePath)
      await s3Client.send(new PutObjectCommand({ Bucket: process.env.AWS_S3_BUCKET, Key: key, Body: fileStream, ContentType: req.file.mimetype }))
      const base = process.env.AWS_S3_URL_BASE || `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com`
      profileUrl = `${base}/${key}`
      try { fs.unlinkSync(filePath) } catch (e) {}
    } else {
      profileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`
    }
  } catch (err) {
    console.error('Failed processing profile image', err)
    return res.status(500).json({ error: 'Failed processing image' })
  }

  await pool.query('UPDATE users SET profile_picture = ? WHERE id = ?', [profileUrl, req.user.id])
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
