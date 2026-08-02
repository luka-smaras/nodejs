import pool from './db.js'

async function run() {
  try {
    await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_picture VARCHAR(1024) DEFAULT NULL;")
    console.log('profile_picture column ensured')
    process.exit(0)
  } catch (err) {
    console.error('Migration failed:', err.message)
    process.exit(1)
  }
}

run()
