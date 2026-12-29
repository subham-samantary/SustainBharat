import cloudinary from 'cloudinary'

export const cloudinaryConfigured = Boolean(process.env.CLOUDINARY_URL)

if (cloudinaryConfigured) {
  cloudinary.v2.config({ secure: true })
}

export default cloudinary.v2
