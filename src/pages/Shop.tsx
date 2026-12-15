import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CATEGORY_SLUGS, type CategorySlug, type SortKey } from '@shared/catalogue'
import { CatalogueFilters, type FilterState } from '@/components/CatalogueFilters'
import { Pagination } from '@/components/Pagination'
import { ProductCard } from '@/components/ProductCard'
import { EmptyPanel, ErrorPanel, SkeletonGrid } from '@/components/StatusPanel'
import { fetchCatalogueInfo, fetchProducts } from '@/lib/api'
import { useLang } from '@/lib/i18n'
import { usePageMeta } from '@/lib/seo'
import { useRemote } from '@/lib/useRemote'

const PAGE_SIZE = 9
const SORTS: SortKey[] = ['recent', 'price-asc', 'price-desc', 'name']

function readCategory(value: string | null): CategorySlug | 'tous' {
  return value && (CATEGORY_SLUGS as readonly string[]).includes(value)
    ? (value as CategorySlug)
    : 'tous'
}

function readSort(value: string | null): SortKey {
  return value && SORTS.includes(value as SortKey) ? (value as SortKey) : 'recent'
}

export default function Shop() {
  const { dict, lang } = useLang()
  const [params, setParams] = useSearchParams()

  usePageMeta({ title: `${dict.shop.title} — Maison Nabeul`, description: dict.shop.intro, path: '/boutique' })

  const info = useRemote('catalogue-info', fetchCatalogueInfo)

  const [q, setQ] = useState(params.get('q') ?? '')
  const [filters, setFilters] = useState<Pick<FilterState, 'category' | 'sort' | 'maxPrice' | 'inStock'>>({
    category: readCategory(params.get('category')),
    sort: readSort(params.get('sort')),
    maxPrice: Number(params.get('maxPrice')) || 0,
    inStock: params.get('inStock') === '1',
  })
  const [page, setPage] = useState(Number(params.get('page')) || 1)
  const [searchTerm, setSearchTerm] = useState(q)

  // Debounce the search box so the API is not called on every key.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearchTerm(q)
      setPage(1)
    }, 280)
    return () => window.clearTimeout(timer)
  }, [q])

  const priceMax = info.data?.stats.priceMax ?? 500
  const maxPrice = filters.maxPrice > 0 ? filters.maxPrice : priceMax

  const requestKey = useMemo(
    () =>
      JSON.stringify({
        q: searchTerm,
        category: filters.category,
        sort: filters.sort,
        maxPrice,
        inStock: filters.inStock,
        page,
      }),
    [searchTerm, filters, maxPrice, page],
  )

  const listed = useRemote(requestKey, () =>
    fetchProducts({
      q: searchTerm,
      category: filters.category,
      sort: filters.sort,
      maxPrice: filters.maxPrice > 0 ? filters.maxPrice : undefined,
      inStock: filters.inStock,
      page,
      limit: PAGE_SIZE,
    }),
  )

  // Keep the address bar in sync, so a filtered view can be shared.
  useEffect(() => {
    const next = new URLSearchParams()
    if (searchTerm) next.set('q', searchTerm)
    if (filters.category !== 'tous') next.set('category', filters.category)
    if (filters.sort !== 'recent') next.set('sort', filters.sort)
    if (filters.maxPrice > 0) next.set('maxPrice', String(filters.maxPrice))
    if (filters.inStock) next.set('inStock', '1')
    if (page > 1) next.set('page', String(page))
    setParams(next, { replace: true })
  }, [searchTerm, filters, page, setParams])

  function patch(patchValue: Partial<FilterState>) {
    setFilters((current) => ({
      category: patchValue.category ?? current.category,
      sort: patchValue.sort ?? current.sort,
      maxPrice: patchValue.maxPrice ?? current.maxPrice,
      inStock: patchValue.inStock ?? current.inStock,
    }))
    if (patchValue.q !== undefined) setQ(patchValue.q)
    if (patchValue.category !== undefined || patchValue.maxPrice !== undefined || patchValue.inStock !== undefined) {
      setPage(1)
    }
  }

  function reset() {
    setQ('')
    setSearchTerm('')
    setFilters({ category: 'tous', sort: 'recent', maxPrice: 0, inStock: false })
    setPage(1)
  }

  const stats = info.data?.stats

  return (
    <div className="shell pb-16 pt-12 md:pt-16">
      <header className="max-w-3xl">
        <p className="label">{dict.shop.eyebrow}</p>
        <h1 className="mt-3 text-[clamp(2.6rem,7vw,5rem)] leading-[0.9]">{dict.shop.title}</h1>
        <p className="mt-4 max-w-xl text-[0.95rem] leading-relaxed text-muted">{dict.shop.intro}</p>
      </header>

      <div className="mt-8">
        {stats ? (
          <CatalogueFilters
            value={{ q, category: filters.category, sort: filters.sort, maxPrice, inStock: filters.inStock }}
            stats={stats}
            total={listed.data?.total ?? stats.total}
            onChange={patch}
            onReset={reset}
          />
        ) : (
          <div className="h-[4.5rem] border-y border-line" />
        )}
      </div>

      <div className="mt-8" aria-live="polite" aria-busy={listed.status === 'loading'}>
        {listed.status === 'loading' ? <SkeletonGrid count={PAGE_SIZE} /> : null}

        {listed.status === 'error' ? (
          <ErrorPanel
            title={dict.shop.error}
            body={dict.shop.errorBody}
            onRetry={listed.reload}
            retryLabel={dict.actions.retry}
          />
        ) : null}

        {listed.status === 'ready' && listed.data.items.length === 0 ? (
          <EmptyPanel title={dict.shop.empty} body={dict.shop.emptyBody} />
        ) : null}

        {listed.status === 'ready' && listed.data.items.length > 0 ? (
          <>
            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {listed.data.items.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={index + (page - 1) * PAGE_SIZE}
                  priority={index < 3}
                />
              ))}
            </div>

            <Pagination
              page={listed.data.page}
              pages={listed.data.pages}
              onChange={(next) => {
                setPage(next)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            />
          </>
        ) : null}
      </div>

      {info.status === 'error' ? (
        <p className="mt-6 text-xs text-muted">
          {lang === 'ar' ? 'تعذّر تحميل التصفية.' : 'Les filtres n’ont pas pu se charger.'}{' '}
          <button type="button" onClick={info.reload} className="underline">
            {dict.actions.retry}
          </button>
        </p>
      ) : null}

      {info.data?.ephemeral ? (
        <p className="mt-10 text-[0.68rem] uppercase tracking-[0.14em] text-muted">
          {lang === 'ar'
            ? 'بيانات العرض محفوظة في الذاكرة، بلا قاعدة بيانات.'
            : 'Données de démonstration en mémoire, sans base de données.'}
        </p>
      ) : null}
    </div>
  )
}
