import multer from 'multer'

export const complaintUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_request, file, callback) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      callback(new Error('Only JPG, JPEG, PNG and WebP images are allowed.'))
      return
    }
    callback(null, true)
  },
})
