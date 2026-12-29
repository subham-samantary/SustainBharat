import fs from 'node:fs'
import path from 'node:path'
import cloudinary, { cloudinaryConfigured } from '../config/cloudinary.js'

const uploadsDir = path.resolve(process.cwd(), 'uploads')
fs.mkdirSync(uploadsDir, { recursive: true })

export async function savePhoto(buffer, mimetype) {
  if (cloudinaryConfigured) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'sustain-odisha/complaints', resource_type: 'image' },
        (error, uploaded) => error ? reject(error) : resolve(uploaded),
      )
      stream.end(buffer)
    })
    return { url: result.secure_url, publicId: result.public_id }
  }

  const extension = mimetype === 'image/png' ? 'png' : mimetype === 'image/webp' ? 'webp' : 'jpg'
  const filename = `complaint-${Date.now()}-${Math.random().toString(16).slice(2)}.${extension}`
  await fs.promises.writeFile(path.join(uploadsDir, filename), buffer)
  return { url: `/uploads/${filename}`, publicId: '' }
}
