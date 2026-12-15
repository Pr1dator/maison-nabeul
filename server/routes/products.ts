import { Router } from 'express'
import {
  CATEGORY_SLUGS,
  type CategorySlug,
  type ProductQuery,
  type SortKey,
} from '../../shared/catalogue.js'
import { getProductBySlug, getRelated, listProducts } from '../lib/catalogue.js'

const SORTS: SortKey[] = ['recent', 'price-asc', 'price-desc', 'name']

export const productsRouter = Router()

function one(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined
}

productsRouter.get('/', async (req, res, next) => {
  try {
    const rawCategory = one(req.query.category)
    const category: CategorySlug | 'tous' =
      rawCategory && (CATEGORY_SLUGS as readonly string[]).includes(rawCategory)
        ? (rawCategory as CategorySlug)
        : 'tous'

    const rawSort = one(req.query.sort)
    const sort = SORTS.includes(rawSort as SortKey) ? (rawSort as SortKey) : 'recent'

    const maxPrice = Number(one(req.query.maxPrice))
    const page = Number(one(req.query.page))
    const limit = Number(one(req.query.limit))

    const query: ProductQuery = {
      category,
      sort,
      q: one(req.query.q),
      inStock: one(req.query.inStock) === '1',
      maxPrice: Number.isFinite(maxPrice) && maxPrice > 0 ? maxPrice : undefined,
      page: Number.isFinite(page) && page > 0 ? page : 1,
      limit: Number.isFinite(limit) && limit > 0 ? limit : 9,
    }

    const result = await listProducts(query)
    res.json(result)
  } catch (error) {
    next(error)
  }
})

productsRouter.get('/:slug', async (req, res, next) => {
  try {
    const slug = String(req.params.slug ?? '')
    const item = await getProductBySlug(slug)
    if (!item) {
      res.status(404).json({ error: 'product_not_found' })
      return
    }
    const related = await getRelated(item)
    res.json({ item, related })
  } catch (error) {
    next(error)
  }
})
