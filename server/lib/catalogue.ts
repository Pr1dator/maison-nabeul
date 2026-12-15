import {
  seedProducts,
  slugify,
  type CatalogueStats,
  type CategorySlug,
  type Product,
  type ProductInput,
  type ProductListResult,
  type ProductQuery,
  type SortKey,
} from '../../shared/catalogue.js'
import { connectDB, isDbConfigured } from './db.js'
import { ProductModel } from '../models/Product.js'

/**
 * One place that reads and writes the catalogue. With MONGODB_URI the data
 * lives in Atlas. Without it, a copy of the seed catalogue stays in memory so
 * the whole demo works; changes last until the function restarts, and the
 * README says so.
 */

let memory: Product[] | null = null

function memoryStore(): Product[] {
  if (!memory) {
    memory = seedProducts.map((item) => ({ ...item }))
  }
  return memory
}

export function isEphemeral(): boolean {
  return !isDbConfigured()
}

type Doc = {
  _id: { toString(): string }
  slug: string
  name: { fr: string; ar: string }
  description: { fr: string; ar: string }
  material: { fr: string; ar: string }
  price: number
  category: CategorySlug
  dimensions: string
  stock: number
  image: string
  featured: boolean
  createdAt: Date
}

function toProduct(doc: Doc): Product {
  return {
    id: doc._id.toString(),
    slug: doc.slug,
    name: { fr: doc.name.fr, ar: doc.name.ar },
    description: { fr: doc.description.fr, ar: doc.description.ar },
    material: { fr: doc.material.fr, ar: doc.material.ar },
    price: doc.price,
    category: doc.category,
    dimensions: doc.dimensions,
    stock: doc.stock,
    image: doc.image,
    featured: Boolean(doc.featured),
    createdAt: new Date(doc.createdAt).toISOString(),
  }
}

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

function matchesQuery(item: Product, query: ProductQuery): boolean {
  if (query.category && query.category !== 'tous' && item.category !== query.category) return false
  if (typeof query.maxPrice === 'number' && item.price > query.maxPrice) return false
  if (query.inStock && item.stock <= 0) return false
  if (query.q) {
    const needle = normalizeText(query.q)
    const haystack = normalizeText(
      [item.name.fr, item.name.ar, item.description.fr, item.material.fr, item.slug].join(' '),
    )
    if (!haystack.includes(needle)) return false
  }
  return true
}

function sortItems(items: Product[], sort: SortKey | undefined): Product[] {
  const copy = [...items]
  switch (sort) {
    case 'price-asc':
      return copy.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return copy.sort((a, b) => b.price - a.price)
    case 'name':
      return copy.sort((a, b) => a.name.fr.localeCompare(b.name.fr, 'fr'))
    default:
      return copy.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
  }
}

async function allProducts(): Promise<Product[]> {
  if (!isDbConfigured()) {
    return memoryStore()
  }
  const docs = (await ProductModel.find().lean()) as unknown as Doc[]
  return docs.map(toProduct)
}

export async function listProducts(query: ProductQuery): Promise<ProductListResult> {
  const limit = Math.min(Math.max(query.limit ?? 9, 3), 24)
  const page = Math.max(query.page ?? 1, 1)
  const filtered = sortItems(
    (await allProducts()).filter((item) => matchesQuery(item, query)),
    query.sort,
  )
  const total = filtered.length
  const pages = Math.max(Math.ceil(total / limit), 1)
  const safePage = Math.min(page, pages)
  const start = (safePage - 1) * limit

  return {
    items: filtered.slice(start, start + limit),
    total,
    page: safePage,
    limit,
    pages,
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!isDbConfigured()) {
    return memoryStore().find((item) => item.slug === slug) ?? null
  }
  const doc = (await ProductModel.findOne({ slug }).lean()) as unknown as Doc | null
  return doc ? toProduct(doc) : null
}

export async function getRelated(product: Product, count = 3): Promise<Product[]> {
  const all = await allProducts()
  const sameCategory = all.filter(
    (item) => item.category === product.category && item.slug !== product.slug,
  )
  const others = all.filter(
    (item) => item.category !== product.category && item.slug !== product.slug,
  )
  return [...sameCategory, ...others].slice(0, count)
}

export async function getStats(): Promise<CatalogueStats> {
  const all = await allProducts()
  const categories = (['vaisselle', 'decoration', 'luminaires', 'mobilier'] as const).map((slug) => ({
    slug,
    count: all.filter((item) => item.category === slug).length,
  }))
  const prices = all.map((item) => item.price)
  return {
    total: all.length,
    inStock: all.filter((item) => item.stock > 0).length,
    categories,
    priceMin: prices.length ? Math.min(...prices) : 0,
    priceMax: prices.length ? Math.max(...prices) : 0,
  }
}

async function uniqueSlug(base: string, ignoreId?: string): Promise<string> {
  const root = slugify(base) || 'piece'
  let candidate = root
  let suffix = 2
  const all = await allProducts()
  while (
    all.some((item) => item.slug === candidate && item.id !== ignoreId)
  ) {
    candidate = `${root}-${suffix}`
    suffix += 1
  }
  return candidate
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const slug = await uniqueSlug(input.slug || input.name.fr)
  const created = new Date().toISOString()

  if (!isDbConfigured()) {
    const item: Product = { ...input, slug, id: crypto.randomUUID(), createdAt: created }
    memoryStore().unshift(item)
    return item
  }

  const doc = await ProductModel.create({ ...input, slug, createdAt: new Date() })
  return toProduct(doc.toObject() as unknown as Doc)
}

export async function updateProduct(id: string, input: ProductInput): Promise<Product | null> {
  if (!isDbConfigured()) {
    const store = memoryStore()
    const index = store.findIndex((item) => item.id === id)
    if (index === -1) return null
    const current = store[index]
    if (!current) return null
    const slug = await uniqueSlug(input.slug || input.name.fr, id)
    const next: Product = { ...current, ...input, slug }
    store[index] = next
    return next
  }

  if (!mongooseIdSafe(id)) return null
  const slug = await uniqueSlug(input.slug || input.name.fr, id)
  const doc = (await ProductModel.findByIdAndUpdate(
    id,
    { ...input, slug },
    { returnDocument: 'after' },
  ).lean()) as unknown as Doc | null
  return doc ? toProduct(doc) : null
}

export async function deleteProduct(id: string): Promise<boolean> {
  if (!isDbConfigured()) {
    const store = memoryStore()
    const index = store.findIndex((item) => item.id === id)
    if (index === -1) return false
    store.splice(index, 1)
    return true
  }

  if (!mongooseIdSafe(id)) return false
  const result = await ProductModel.findByIdAndDelete(id)
  return Boolean(result)
}

function mongooseIdSafe(id: string): boolean {
  return /^[a-f0-9]{24}$/i.test(id)
}

export async function ensureDb(): Promise<void> {
  if (isDbConfigured()) {
    await connectDB()
  }
}
