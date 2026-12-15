import type { Category, CatalogueStats, Product, ProductInput, ProductListResult, ProductQuery } from '@shared/catalogue'

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly fields?: Record<string, string>

  constructor(status: number, code: string, fields?: Record<string, string>) {
    super(code)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fields = fields
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(path, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    })
  } catch {
    throw new ApiError(0, 'network')
  }

  const text = await response.text()
  const data = text ? (JSON.parse(text) as Record<string, unknown>) : {}

  if (!response.ok) {
    const code = typeof data.error === 'string' ? data.error : 'request_failed'
    const fields =
      data.fields && typeof data.fields === 'object'
        ? (data.fields as Record<string, string>)
        : undefined
    throw new ApiError(response.status, code, fields)
  }

  return data as T
}

export function fetchProducts(query: ProductQuery): Promise<ProductListResult> {
  const params = new URLSearchParams()
  if (query.q) params.set('q', query.q)
  if (query.category && query.category !== 'tous') params.set('category', query.category)
  if (query.sort) params.set('sort', query.sort)
  if (typeof query.maxPrice === 'number') params.set('maxPrice', String(query.maxPrice))
  if (query.inStock) params.set('inStock', '1')
  params.set('page', String(query.page ?? 1))
  params.set('limit', String(query.limit ?? 9))
  return request<ProductListResult>(`/api/products?${params.toString()}`)
}

export type CatalogueInfo = {
  items: Category[]
  stats: CatalogueStats
  ephemeral: boolean
}

export function fetchCatalogueInfo(): Promise<CatalogueInfo> {
  return request<CatalogueInfo>('/api/categories')
}

export function fetchProduct(slug: string): Promise<{ item: Product; related: Product[] }> {
  return request<{ item: Product; related: Product[] }>(`/api/products/${encodeURIComponent(slug)}`)
}

export type AdminSession = { token: string; ephemeral: boolean; demoPassword: boolean }

export function adminLogin(password: string): Promise<AdminSession> {
  return request<AdminSession>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  })
}

export function adminListProducts(token: string): Promise<{ items: Product[]; total: number }> {
  return request<{ items: Product[]; total: number }>('/api/admin/products', {
    headers: { Authorization: `Bearer ${token}` },
  })
}

export function adminCreateProduct(token: string, input: ProductInput): Promise<{ item: Product }> {
  return request<{ item: Product }>('/api/admin/products', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(input),
  })
}

export function adminUpdateProduct(
  token: string,
  id: string,
  input: ProductInput,
): Promise<{ item: Product }> {
  return request<{ item: Product }>(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(input),
  })
}

export function adminDeleteProduct(token: string, id: string): Promise<void> {
  return request<void>(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
}

export type AdminConfig = { demoPassword: boolean; ephemeral: boolean }

export function fetchAdminConfig(): Promise<AdminConfig> {
  return request<AdminConfig>('/api/admin/config')
}
