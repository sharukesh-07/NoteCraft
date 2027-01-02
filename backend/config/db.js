
import mongoose from 'mongoose'
import dns from 'node:dns'

dns.setServers(['1.1.1.1', '8.8.8.8'])

async function connectDB() {
  try {
    console.log('Connecting to MongoDB...')

    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/notecraft', {
      serverSelectionTimeoutMS: 15000,
    })

    console.log('MongoDB connected successfully')
    return conn
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`)
    throw error
  }
}

export default connectDB
