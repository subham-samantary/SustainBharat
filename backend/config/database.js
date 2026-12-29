import mongoose from 'mongoose'

export async function connectDatabase() {
  const mongoUri = process.env.MONGO_URI
  if (!mongoUri) {
    throw new Error('MONGO_URI is required. Configure the root .env file.')
  }
  await mongoose.connect(mongoUri)
}
