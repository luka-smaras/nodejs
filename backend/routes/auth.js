import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import pool from '../db.js'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import sharp from 'sharp'
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { auditLog, createRateLimiter, isAllowedImageMimeType, isValidEmail, normalizeEmail } from '../lib/security.js'

const router = express.Router()

const loginLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 10, keyGenerator: (req) => `${req.ip}:${req.body?.email || 'unknown'}` })
const signupLimiter = createRateLimiter({ windowMs: 60 * 60 * 1000, max: 20, keyGenerator: (req) => req.ip })

function sanitizeUser(user) {
  const { password_hash, ...rest } = user
  return rest
}

function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: '8h'
  })
}

// prepare uploads directory (same as offers)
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
    if (!isAllowedImageMimeType(file.mimetype)) return cb(new Error('Only image uploads allowed'))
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

router.post('/signup', signupLimiter, upload.single('profilePicture'), async (req, res) => {
  const { name, email, password } = req.body
  const normalizedEmail = normalizeEmail(email)

  if (!name || typeof name !== 'string' || name.trim().length < 2 || !normalizedEmail || !isValidEmail(normalizedEmail) || typeof password !== 'string' || password.length < 8) {
    auditLog('auth.signup.invalid_input', { ip: req.ip, email: normalizedEmail || '[missing]' })
    return res.status(400).json({ error: 'Valid name, email, and password (8+ chars) are required.' })
  }

  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [normalizedEmail])
  if (existing.length > 0) {
    return res.status(409).json({ error: 'Email is already registered.' })
  }

  const password_hash = await bcrypt.hash(password, 10)

  // handle optional uploaded profile image
  let profileUrl = null
  if (req.file) {
    const filePath = resolveUploadPath(req.file.filename)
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
    }
  }

  const [result] = await pool.query(
    'INSERT INTO users (name, email, password_hash, profile_picture) VALUES (?, ?, ?, ?)',
    [name.trim(), normalizedEmail, password_hash, profileUrl]
  )

  const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [result.insertId])
  const user = sanitizeUser(rows[0])
  const token = signToken(user)

  auditLog('auth.signup.success', { userId: result.insertId, ip: req.ip })
  res.json({ user, token })
})

router.post('/login', loginLimiter, async (req, res) => {
  const { email, password } = req.body
  const normalizedEmail = normalizeEmail(email)
  if (!normalizedEmail || !isValidEmail(normalizedEmail) || typeof password !== 'string' || password.length < 8) {
    auditLog('auth.login.invalid_input', { ip: req.ip, email: normalizedEmail || '[missing]' })
    return res.status(400).json({ error: 'Email and password are required.' })
  }

  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [normalizedEmail])
  const user = rows[0]
  if (!user) {
    auditLog('auth.login.failed', { ip: req.ip, email: normalizedEmail, reason: 'user_not_found' })
    return res.status(401).json({ error: 'Invalid email or password.' })
  }

  const passwordMatch = await bcrypt.compare(password, user.password_hash)
  if (!passwordMatch) {
    auditLog('auth.login.failed', { ip: req.ip, email: normalizedEmail, reason: 'invalid_password' })
    return res.status(401).json({ error: 'Invalid email or password.' })
  }

  const token = signToken(user)
  auditLog('auth.login.success', { userId: user.id, ip: req.ip })
  res.json({ user: sanitizeUser(user), token })
})

export default router
