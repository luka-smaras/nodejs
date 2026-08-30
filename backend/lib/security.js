export function isAllowedImageMimeType(mimetype) {
  return ['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(mimetype)
}

export function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase()
}

export function isValidEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export function isValidIdentifier(value) {
  if (typeof value === 'number') return Number.isInteger(value) && value > 0
  if (typeof value === 'string') {
    return /^\d+$/.test(value) && Number(value) > 0
  }
  return false
}

export function createRateLimiter({ windowMs, max, keyGenerator }) {
  const buckets = new Map()

  return (req, res, next) => {
    const now = Date.now()
    const key = keyGenerator ? keyGenerator(req) : req.ip
    const bucket = buckets.get(key) || { count: 0, resetAt: now + windowMs }

    if (now > bucket.resetAt) {
      bucket.count = 0
      bucket.resetAt = now + windowMs
    }

    bucket.count += 1

    if (bucket.count > max) {
      buckets.set(key, bucket)
      return res.status(429).json({ error: 'Too many requests. Please try again later.' })
    }

    buckets.set(key, bucket)
    next()
  }
}

export function auditLog(event, details = {}) {
  const sanitized = {}
  for (const [key, value] of Object.entries(details)) {
    if (['password', 'password_hash', 'token', 'authorization', 'authorization_header'].includes(key)) {
      sanitized[key] = '[REDACTED]'
    } else if (typeof value === 'string' && value.length > 512) {
      sanitized[key] = `${value.slice(0, 512)}...[TRUNCATED]`
    } else {
      sanitized[key] = value
    }
  }

  console.info(JSON.stringify({ event, timestamp: new Date().toISOString(), ...sanitized }))
}

export function sanitizeErrorMessage(err) {
  if (process.env.NODE_ENV === 'production') {
    return 'Internal Server Error'
  }

  return err && typeof err.message === 'string' ? err.message : 'Internal Server Error'
}
