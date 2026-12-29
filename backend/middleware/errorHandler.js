import multer from 'multer'

export function errorHandler(error, _request, response, _next) {
  if (error instanceof multer.MulterError || error.message?.includes('Only JPG')) {
    return response.status(400).json({ message: error.message })
  }
  console.error(error)
  return response.status(500).json({ message: 'An unexpected server error occurred.' })
}
