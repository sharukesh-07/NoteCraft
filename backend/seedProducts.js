import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import Product from './models/Product.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') })

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/notecraft'

const noteCraftProducts = [
  {
    name: 'Ruled Notebook',
    type: 'ruled',
    description:
      'Classic ruled notebook for everyday writing. Perfectly spaced lines keep your handwriting neat and consistent.',
    pages: 80,
    price: 25,
    image: '',
    stock: 100,
    category: 'Notebooks',
    isActive: true,
  },
  {
    name: 'Unruled Notebook',
    type: 'unruled',
    description:
      'Blank canvas for your ideas. Perfect for sketching, doodling, brainstorming, and freeform notes.',
    pages: 80,
    price: 25,
    image: '',
    stock: 100,
    category: 'Notebooks',
    isActive: true,
  },
  {
    name: '2 Line Notebook',
    type: '2-line',
    description:
      'Two-line ruled pages ideal for handwriting practice and primary school students.',
    pages: 80,
    price: 25,
    image: '',
    stock: 100,
    category: 'Notebooks',
    isActive: true,
  },
  {
    name: '4 Line Notebook',
    type: '4-line',
    description:
      'Four-line ruled pages — perfect for learning cursive writing and improving letter formation.',
    pages: 80,
    price: 25,
    image: '',
    stock: 100,
    category: 'Notebooks',
    isActive: true,
  },
  {
    name: 'Graph Notebook',
    type: 'graph',
    description:
      'Grid-ruled pages for technical drawing, mathematics, engineering notes, and data plotting.',
    pages: 80,
    price: 25,
    image: '',
    stock: 100,
    category: 'Notebooks',
    isActive: true,
  },
  {
    name: 'Dot Grid Notebook',
    type: 'dot-grid',
    description:
      'Subtle dot grid layout — the favourite of bullet journalers, designers, and creative planners.',
    pages: 80,
    price: 25,
    image: '',
    stock: 100,
    category: 'Notebooks',
    isActive: true,
  },
]

async function seedDatabase() {
  try {
    console.log('Connecting to MongoDB for seeding...')
    await mongoose.connect(MONGO_URI)
    console.log('MongoDB connected successfully')

    console.log('Clearing existing Product documents...')
    await Product.deleteMany({})

    console.log('Inserting NoteCraft seed products...')
    const createdProducts = await Product.insertMany(noteCraftProducts)
    console.log(`✅ Successfully seeded ${createdProducts.length} NoteCraft products into MongoDB.`)

    await mongoose.connection.close()
    console.log('MongoDB connection closed.')
    process.exit(0)
  } catch (error) {
    console.error(`❌ Error seeding database: ${error.message}`)
    process.exit(1)
  }
}

seedDatabase()
