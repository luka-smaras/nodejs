import jwt from 'jsonwebtoken'
import { auditLog } from '../lib/security.js'

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    auditLog('auth.missing_token', { ip: req.ip, path: req.originalUrl })
    return res.status(401).json({ error: 'Authentication required' })
  }

  const token = authHeader.split(' ')[1]

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    if (!payload || !payload.id) {
      throw new Error('Invalid token payload')
    }
    req.user = payload
    next()
  } catch (err) {
    auditLog('auth.invalid_token', { ip: req.ip, path: req.originalUrl, reason: err.message })
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}
