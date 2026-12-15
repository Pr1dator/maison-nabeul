import mongoose from 'mongoose'
import { CATEGORY_SLUGS } from '../../shared/catalogue.js'

const localized = { fr: { type: String, required: true }, ar: { type: String, required: true } }

const productSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: localized,
    description: localized,
    material: localized,
    price: { type: Number, required: true, min: 1 },
    category: { type: String, required: true, enum: CATEGORY_SLUGS, index: true },
    dimensions: { type: String, required: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    image: { type: String, required: true },
    featured: { type: Boolean, default: false },
    createdAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false },
)

productSchema.index({ 'name.fr': 'text', 'name.ar': 'text', 'description.fr': 'text' })

export const ProductModel =
  (mongoose.models.Product as mongoose.Model<mongoose.InferSchemaType<typeof productSchema>>) ??
  mongoose.model('Product', productSchema)
