import { ArrowLeft, ArrowRight } from 'lucide-react'
import { fill, useLang } from '@/lib/i18n'
import { cn } from '@/lib/utils'

type PaginationProps = {
  page: number
  pages: number
  onChange: (page: number) => void
}

export function Pagination({ page, pages, onChange }: PaginationProps) {
  const { dict } = useLang()
  if (pages <= 1) return null

  const numbers = Array.from({ length: pages }, (_, index) => index + 1)

  return (
    <nav
      aria-label={fill(dict.shop.page, { page, pages })}
      className="mt-12 flex flex-col items-center gap-4 border-t border-line pt-6 sm:flex-row sm:justify-between"
    >
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className="inline-flex items-center gap-2 text-sm text-ink transition-opacity disabled:cursor-not-allowed disabled:opacity-35"
      >
        <ArrowLeft aria-hidden="true" className="size-4 rtl:-scale-x-100" />
        {dict.actions.prev}
      </button>

      <div className="flex items-center gap-1">
        {numbers.map((number) => (
          <button
            key={number}
            type="button"
            onClick={() => onChange(number)}
            aria-current={number === page ? 'page' : undefined}
            className={cn(
              'grid size-9 place-items-center rounded-full text-sm tabular-nums transition-colors',
              number === page
                ? 'bg-ink text-canvas'
                : 'text-muted hover:bg-surface hover:text-ink',
            )}
          >
            {number}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= pages}
        className="inline-flex items-center gap-2 text-sm text-ink transition-opacity disabled:cursor-not-allowed disabled:opacity-35"
      >
        {dict.actions.next}
        <ArrowRight aria-hidden="true" className="size-4 rtl:-scale-x-100" />
      </button>
    </nav>
  )
}
