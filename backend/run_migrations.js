import fs from 'fs'
import path from 'path'
import pool from './db.js'

async function runMigrations() {
  const schemaPath = path.join(process.cwd(), 'schema.sql')
  if (!fs.existsSync(schemaPath)) {
    console.log('No schema.sql found, skipping migrations')
    return
  }

  const sql = fs.readFileSync(schemaPath, 'utf8')
  // naive split by semicolon — keeps it simple for migration file
  const statements = sql
    .split(/;\n+/)
    .map(s => s.trim())
    .filter(s => s.length > 0)

  console.log(`Running ${statements.length} migration statements from schema.sql`)

  for (const stmt of statements) {
    try {
      await pool.query(stmt)
    } catch (err) {
      // ignore errors that indicate object already exists
      const msg = (err && err.message) || ''
      if (/already exists/i.test(msg) || /Duplicate column name/i.test(msg) || /ER_DUP_FIELDNAME/i.test(msg)) {
        // skip
        continue
      }
      throw err
    }
  }

  console.log('Migrations completed')
}

export default runMigrations
