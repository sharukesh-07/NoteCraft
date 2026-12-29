import mongoose from 'mongoose'

/**
 * Connect to MongoDB using the MONGO_URI environment variable.
 */
async function connectDB() {
  try {
    console.log('Connecting to MongoDB...')
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/notecraft', {
      serverSelectionTimeoutMS: 5000,
    })
    console.log('MongoDB connected successfully')
    return conn
  } catch (error) {
    console.error(`❌ MongoDB connection failed: ${error.message}`)
    throw error
  }
}

export default connectDB


