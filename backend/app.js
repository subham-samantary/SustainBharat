import cors from 'cors'
import express from 'express'
import path from 'node:path'
import publicRoutes from './routes/public.routes.js'
import adminRoutes from './routes/admin.routes.js'
import authRoutes from './routes/auth.routes.js'
import dataRoutes from './routes/data.routes.js'
import { errorHandler } from './middleware/errorHandler.js'

const app = express()
const uploadsDir = path.resolve(process.cwd(), 'uploads')

app.use(cors({ origin: process.env.CLIENT_ORIGIN || true }))
app.use(express.json({ limit: '1mb' }))
app.use('/uploads', express.static(uploadsDir))

app.use('/api/public', publicRoutes)
app.use('/api/public', dataRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/admin', adminRoutes)

app.use(errorHandler)

export default app
