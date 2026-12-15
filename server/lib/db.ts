import mongoose from 'mongoose'
import { env } from './env.js'

type Cache = {
  conn: typeof mongoose | null
  promise: Promise<typeof mongoose> | null
}

// Serverless functions are reused: keep the connection between invocations.
const globalCache = globalThis as typeof globalThis & { __maisonNabeulMongo?: Cache }
const cache: Cache = globalCache.__maisonNabeulMongo ?? { conn: null, promise: null }
globalCache.__maisonNabeulMongo = cache

export function isDbConfigured(): boolean {
  return Boolean(env.MONGODB_URI)
}

export async function connectDB(): Promise<typeof mongoose> {
  if (!env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured')
  }

  if (cache.conn) {
    return cache.conn
  }

  if (!cache.promise) {
    cache.promise = mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 8000,
      maxPoolSize: 5,
      bufferCommands: false,
    })
  }

  try {
    cache.conn = await cache.promise
  } catch (error) {
    cache.promise = null
    throw error
  }

  return cache.conn
}
