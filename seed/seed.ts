import mongoose from 'mongoose'
import { ProductModel } from '../api/models/Product'
import { env } from '../api/lib/env'
import { seedProducts } from '../shared/catalogue'

const uri = env.MONGODB_URI

if (!uri) {
  console.error('MONGODB_URI is missing. Copy .env.example to .env and add your Atlas string.')
  process.exit(1)
}

console.log('[seed] connexion à MongoDB…')
await mongoose.connect(uri)

const documents = seedProducts.map(({ id: _id, createdAt, ...rest }) => ({
  ...rest,
  createdAt: new Date(createdAt),
}))

await ProductModel.deleteMany({})
const inserted = await ProductModel.insertMany(documents)
console.log(`[seed] ${inserted.length} pièces insérées.`)

await mongoose.disconnect()
console.log('[seed] terminé.')
