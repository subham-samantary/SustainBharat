import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import Admin from '../models/Admin.js'

function errorResponse(response, status, message) {
  return response.status(status).json({ message })
}

export async function login(request, response) {
  try {
    const email = String(request.body.email || '').trim().toLowerCase()
    const password = String(request.body.password || '')
    if (!email || !password) {
      return errorResponse(response, 400, 'Email and password are required.')
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return errorResponse(response, 400, 'Enter a valid email address.')
    }
    if (!process.env.JWT_SECRET) {
      return errorResponse(response, 500, 'JWT_SECRET is not configured.')
    }

    const admin = await Admin.findOne({ email, active: true }).lean()
    if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
      return errorResponse(response, 401, 'Invalid email or password.')
    }

    const token = jwt.sign(
      { sub: admin._id.toString(), role: admin.role, email: admin.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' },
    )

    response.json({
      token,
      user: {
        id: admin._id.toString(),
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    })
  } catch (error) {
    console.error('Admin login failed:', error)
    errorResponse(response, 500, 'Login could not be completed.')
  }
}
