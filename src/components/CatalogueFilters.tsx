import { useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import {
  categories,
  formatPrice,
  type CatalogueStats,
  type CategorySlug,
  type SortKey,
} from '@shared/catalogue'
import { fill, useLang } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export type FilterState = {
  q: string
  category: CategorySlug | 'tous'
  sort: SortKey
  maxPrice: number
  inStock: boolean
}

type CatalogueFiltersProps = {
  value: FilterState
  stats: CatalogueStats
  total: number
  onChange: (patch: Partial<FilterState>) => void
  onReset: () => void
}

export function CatalogueFilters({
  value,
  stats,
  total,
  onChange,
  onReset,
}: CatalogueFiltersProps) {
  const { dict, lang, pick } = useLang()
  const [open, setOpen] = useState(false)
  const isFiltered =
    value.q !== '' ||
    value.category !== 'tous' ||
    value.inStock ||
    value.maxPrice < stats.priceMax

  return (
    <div className="border-y border-line">
      <div className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 items-center gap-2">
          <label className="relative flex-1 lg:max-w-sm">
            <span className="sr-only">{dict.shop.search}</span>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={value.q}
              onChange={(event) => onChange({ q: event.target.value })}
              placeholder={dict.shop.search}
              className="h-11 w-full rounded-full border border-line bg-canvas ps-9 pe-9 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none"
            />
            {value.q ? (
              <button
                type="button"
                onClick={() => onChange({ q: '' })}
                aria-label={dict.actions.reset}
                className="absolute end-2 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            ) : null}
          </label>

          <button
            type="button"
            onClick={() => setOpen((current) => !current)}
            aria-expanded={open}
            aria-controls="catalogue-filters"
            className={cn(
              'inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm transition-colors lg:hidden',
              open ? 'border-ink bg-ink text-canvas' : 'border-line text-ink hover:bg-surface',
            )}
          >
            <SlidersHorizontal aria-hidden="true" className="size-4" />
            {dict.shop.filters.open}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className="text-[0.68rem] font-medium uppercase tracking-[0.16em] text-muted" aria-live="polite">
            {total === 1 ? dict.shop.resultsOne : fill(dict.shop.results, { n: total })}
          </p>

          <label className="flex items-center gap-2">
            <span className="text-[0.68rem] font-medium uppercase tracking-[0.14em] text-muted">
              {dict.shop.sortLabel}
            </span>
            <select
              value={value.sort}
              onChange={(event) => onChange({ sort: event.target.value as SortKey })}
              className="h-10 rounded-full border border-line bg-canvas px-3 pe-7 text-sm text-ink focus:border-ink focus:outline-none"
            >
              <option value="recent">{dict.shop.sort.recent}</option>
              <option value="price-asc">{dict.shop.sort['price-asc']}</option>
              <option value="price-desc">{dict.shop.sort['price-desc']}</option>
              <option value="name">{dict.shop.sort.name}</option>
            </select>
          </label>
        </div>
      </div>

      <div
        id="catalogue-filters"
        className={cn(
          'grid gap-5 overflow-hidden border-t border-line pb-5 pt-4 lg:grid! lg:grid-cols-[1fr_1fr_auto] lg:items-center',
          open ? 'grid' : 'hidden',
        )}
      >
        <div>
          <p className="label">{dict.shop.filters.category}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => onChange({ category: 'tous' })}
              aria-pressed={value.category === 'tous'}
              className={cn(
                'rounded-full border px-3 py-1.5 text-[0.72rem] transition-colors',
                value.category === 'tous'
                  ? 'border-ink bg-ink text-canvas'
                  : 'border-line text-muted hover:border-ink hover:text-ink',
              )}
            >
              {dict.shop.filters.all}
              <span className="ms-1.5 text-[0.6rem] opacity-70">{stats.total}</span>
            </button>
            {categories.map((category) => {
              const count = stats.categories.find((entry) => entry.slug === category.slug)?.count ?? 0
              const active = value.category === category.slug
              return (
                <button
                  key={category.slug}
                  type="button"
                  onClick={() => onChange({ category: category.slug })}
                  aria-pressed={active}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-[0.72rem] transition-colors',
                    active
                      ? 'border-ink bg-ink text-canvas'
                      : 'border-line text-muted hover:border-ink hover:text-ink',
                  )}
                >
                  {pick(category.name)}
                  <span className="ms-1.5 text-[0.6rem] opacity-70">{count}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <label className="block">
            <span className="label flex items-baseline justify-between gap-2">
              {dict.shop.filters.maxPrice}
              <span dir="ltr" className="text-[0.68rem] tracking-normal text-ink tabular-nums">
                {formatPrice(value.maxPrice, lang)}
              </span>
            </span>
            <input
              type="range"
              min={stats.priceMin}
              max={stats.priceMax}
              step={10}
              value={value.maxPrice}
              onChange={(event) => onChange({ maxPrice: Number(event.target.value) })}
              className="mt-3 h-1 w-full cursor-pointer appearance-none rounded-full bg-line accent-[var(--ink)]"
            />
          </label>

          <label className="flex items-center gap-2 self-end text-sm text-ink">
            <input
              type="checkbox"
              checked={value.inStock}
              onChange={(event) => onChange({ inStock: event.target.checked })}
              className="size-4 rounded-none border-line accent-[var(--ink)]"
            />
            {dict.shop.filters.inStock}
          </label>
        </div>

        <div className="flex lg:justify-end">
          <button
            type="button"
            onClick={onReset}
            disabled={!isFiltered}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-sm text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            <X aria-hidden="true" className="size-3.5" />
            {dict.actions.reset}
          </button>
        </div>
      </div>
    </div>
  )
}
