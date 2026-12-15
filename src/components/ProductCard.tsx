import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { formatPrice, type Product } from '@shared/catalogue'
import { Photo } from '@/components/Photo'
import { useLang } from '@/lib/i18n'
import { cn } from '@/lib/utils'

type ProductCardProps = {
  product: Product
  index?: number
  className?: string
  priority?: boolean
}

export function ProductCard({ product, index = 0, className, priority }: ProductCardProps) {
  const { lang, dict, pick } = useLang()
  const soldOut = product.stock === 0

  return (
    <article className={cn('group relative', className)}>
      <Link
        to={`/boutique/${product.slug}`}
        className="block focus-visible:outline-2 focus-visible:outline-offset-4"
        aria-label={`${pick(product.name)} — ${formatPrice(product.price, lang)}`}
      >
        <div className="relative overflow-hidden bg-surface">
          <Photo
            src={product.image}
            alt={pick(product.name)}
            priority={priority}
            className="aspect-[4/5] w-full"
            imgClassName={cn(
              'transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]',
              soldOut && 'opacity-55 grayscale',
            )}
          />

          <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-canvas/95 px-3 py-2.5 text-[0.62rem] font-medium uppercase tracking-[0.16em] text-ink opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100">
            <span>{lang === 'ar' ? 'شاهد القطعة' : 'Voir la pièce'}</span>
            <ArrowUpRight aria-hidden="true" className="size-3.5 rtl:-scale-x-100" />
          </span>

          {soldOut ? (
            <span className="absolute start-3 top-3 bg-ink px-2 py-1 text-[0.55rem] font-semibold uppercase tracking-[0.14em] text-canvas">
              {lang === 'ar' ? 'نفدت' : 'Épuisé'}
            </span>
          ) : product.stock <= 4 ? (
            <span className="absolute start-3 top-3 bg-accent px-2 py-1 text-[0.55rem] font-semibold uppercase tracking-[0.14em] text-accent-ink">
              {lang === 'ar' ? `بقي ${product.stock}` : `Plus que ${product.stock}`}
            </span>
          ) : null}

          <span className="absolute end-3 top-3 font-sans text-[0.6rem] tabular-nums tracking-[0.14em] text-muted">
            {String(index + 1).padStart(2, '0')}
          </span>
        </div>

        <div className="mt-3 flex items-start justify-between gap-3 border-t border-line pt-3">
          <div>
            <p className="text-[0.58rem] font-medium uppercase tracking-[0.16em] text-muted">
              {pick(product.material)}
            </p>
            <h3 className="mt-1 font-display text-lg leading-tight text-ink">
              <span className="bg-gradient-to-r from-current to-current bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover:bg-[length:100%_1px]">
                {pick(product.name)}
              </span>
            </h3>
          </div>
          <p dir="ltr" className="shrink-0 font-display text-lg text-ink tabular-nums">
            {formatPrice(product.price, lang)}
          </p>
        </div>
      </Link>

      <span className="sr-only">{dict.product.dimensions}</span>
    </article>
  )
}
