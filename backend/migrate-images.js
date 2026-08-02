import fs from 'fs'
import path from 'path'
import dotenv from 'dotenv'
import pool from './db.js'

dotenv.config()

const uploadsPath = path.join(process.cwd(), 'storage', 'uploads')
if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true })
}

const PORT = process.env.PORT || '4000'
const HOST = process.env.APP_HOST || 'http://localhost'
const BASE_URL = process.env.APP_URL || `${HOST}:${PORT}`
const UPLOAD_PREFIX = `${BASE_URL}/uploads`

function parseDataUri(uri) {
  const match = uri.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/)
  if (!match) return null
  return {
    mime: match[1],
    data: match[2]
  }
}

function extensionForMime(mime) {
  switch (mime) {
    case 'image/jpeg':
      return '.jpg'
    case 'image/png':
      return '.png'
    case 'image/gif':
      return '.gif'
    case 'image/webp':
      return '.webp'
    case 'image/svg+xml':
      return '.svg'
    default:
      return ''
  }
}

function isDataUri(value) {
  return typeof value === 'string' && value.startsWith('data:')
}

function isUploadUrl(value) {
  return typeof value === 'string' && (value.startsWith(`${UPLOAD_PREFIX}/`) || value.startsWith('/uploads/') || value.includes('/uploads/'))
}

function normalizeUploadUrl(value) {
  if (typeof value !== 'string') return null
  if (value.startsWith('/uploads/')) {
    return `${UPLOAD_PREFIX}${value}`
  }
  if (value.startsWith('http://') || value.startsWith('https://')) {
    return value
  }
  return null
}

async function migrate() {
  console.log('Starting image migration...')

  const [rows] = await pool.query('SELECT id, images FROM offers')
  let migratedRows = 0
  let migratedImages = 0
  let skippedImages = 0

  for (const row of rows) {
    if (!row.images) continue
    let images
    try {
      images = JSON.parse(row.images)
    } catch (err) {
      console.warn(`Skipping offer ${row.id}: invalid images JSON`) 
      continue
    }
    if (!Array.isArray(images)) continue

    const newImages = []
    let changed = false

    for (const image of images) {
      if (isDataUri(image)) {
        const parsed = parseDataUri(image)
        if (!parsed) {
          skippedImages++
          continue
        }

        const ext = extensionForMime(parsed.mime) || '.bin'
        const fileName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`
        const outputPath = path.join(uploadsPath, fileName)
        const buffer = Buffer.from(parsed.data, 'base64')

        fs.writeFileSync(outputPath, buffer)
        newImages.push(`${UPLOAD_PREFIX}/${fileName}`)
        migratedImages++
        changed = true
      } else if (isUploadUrl(image)) {
        const normalized = normalizeUploadUrl(image)
        if (normalized) {
          newImages.push(normalized)
        } else {
          skippedImages++
        }
      } else if (typeof image === 'string' && image.trim()) {
        // retain any existing external or absolute URL strings
        newImages.push(image)
      }
    }

    if (changed) {
      await pool.query('UPDATE offers SET images = ? WHERE id = ?', [JSON.stringify(newImages), row.id])
      migratedRows++
      console.log(`Migrated offer ${row.id}: ${newImages.length} image(s)`)
    }
  }

  console.log(`Migration complete. Rows updated: ${migratedRows}, images migrated: ${migratedImages}, skipped images: ${skippedImages}`)
  await pool.end()
}

migrate().catch((err) => {
  console.error('Migration failed:', err)
  process.exit(1)
})
