import '../config/env.js'
import bcrypt from 'bcryptjs'
import { connectDatabase } from '../config/database.js'
import Admin from '../models/Admin.js'
import mongoose from 'mongoose'

async function createAdmin() {
  const email = String(process.env.INITIAL_ADMIN_EMAIL || '').trim().toLowerCase()
  const password = String(process.env.INITIAL_ADMIN_PASSWORD || '')
  const name = String(process.env.INITIAL_ADMIN_NAME || 'SUSTAIN ODISHA Administrator').trim()
  const role = String(process.env.INITIAL_ADMIN_ROLE || 'super_admin')

  if (!email || !password) {
    throw new Error('Set INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD in the root .env file.')
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('INITIAL_ADMIN_EMAIL is invalid.')
  }
  if (password.length < 12) {
    throw new Error('INITIAL_ADMIN_PASSWORD must be at least 12 characters.')
  }
  if (!['super_admin', 'reviewer', 'analyst'].includes(role)) {
    throw new Error('INITIAL_ADMIN_ROLE must be super_admin, reviewer or analyst.')
  }

  await connectDatabase()
  const passwordHash = await bcrypt.hash(password, 12)
  const admin = await Admin.findOneAndUpdate(
    { email },
    { name, email, passwordHash, role, active: true },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  )
  console.log(`Admin ready: ${admin.email} (${admin.role})`)
}

createAdmin()
  .then(() => mongoose.disconnect())
  .catch(error => {
    console.error('Admin creation failed:', error.message)
    mongoose.disconnect().finally(() => process.exit(1))
  })
