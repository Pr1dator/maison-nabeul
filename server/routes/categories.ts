import { Router } from 'express'
import { categories } from '../../shared/catalogue.js'
import { getStats, isEphemeral } from '../lib/catalogue.js'

export const categoriesRouter = Router()

categoriesRouter.get('/', async (_req, res, next) => {
  try {
    const stats = await getStats()
    res.json({ items: categories, stats, ephemeral: isEphemeral() })
  } catch (error) {
    next(error)
  }
})
