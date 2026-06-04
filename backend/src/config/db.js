const mongoose = require('mongoose')

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI

    if (!mongoUri) {
      throw new Error('MONGODB_URI is not set in environment variables')
    }

    console.log('[Backend][DB] Attempting MongoDB connection...')
    await mongoose.connect(mongoUri)
    console.log('[Backend][DB] MongoDB connected successfully')
  } catch (error) {
    console.error('[Backend][DB] MongoDB connection error:', error)
    process.exit(1)
  }
}

module.exports = connectDB
