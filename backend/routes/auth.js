import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import pool from '../db.js'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import sharp from 'sharp'
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'

const router = express.Router()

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

router.post('/signup', upload.single('profilePicture'), async (req, res) => {
  const { name, email, password } = req.body
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' })
  }

  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email])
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
    [name, email, password_hash, profileUrl]
  )

  const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [result.insertId])
  const user = sanitizeUser(rows[0])
  const token = signToken(user)

  res.json({ user, token })
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' })
  }

  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email])
  const user = rows[0]
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' })
  }

  const passwordMatch = await bcrypt.compare(password, user.password_hash)
  if (!passwordMatch) {
    return res.status(401).json({ error: 'Invalid email or password.' })
  }

  const token = signToken(user)
  res.json({ user: sanitizeUser(user), token })
})

export default router
