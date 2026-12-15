import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Check, MessageCircle, Package, Ruler, Truck } from 'lucide-react'
import { categories, formatPrice } from '@shared/catalogue'
import { Magnet } from '@/components/motion/Magnet'
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal'
import { Photo } from '@/components/Photo'
import { ProductCard } from '@/components/ProductCard'
import { ErrorPanel } from '@/components/StatusPanel'
import { fetchProduct } from '@/lib/api'
import { useLang } from '@/lib/i18n'
import { productOrderLink } from '@/lib/site'
import { usePageMeta } from '@/lib/seo'
import { useRemote } from '@/lib/useRemote'

export default function ProductDetail() {
  const { slug = '' } = useParams()
  const { dict, lang, pick } = useLang()
  const remote = useRemote(`product:${slug}`, () => fetchProduct(slug))
  const product = remote.data?.item

  usePageMeta({
    title: product ? `${pick(product.name)} — Maison Nabeul` : `${dict.product.loading} — Maison Nabeul`,
    description: product ? pick(product.description) : dict.shop.intro,
    path: `/boutique/${slug}`,
  })

  if (remote.status === 'loading') {
    return (
      <div className="shell py-16">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="aspect-[4/5] w-full animate-pulse bg-surface" />
          <div className="space-y-4">
            <div className="h-3 w-24 animate-pulse bg-surface" />
            <div className="h-12 w-3/4 animate-pulse bg-surface" />
            <div className="h-4 w-1/3 animate-pulse bg-surface" />
            <div className="h-24 w-full animate-pulse bg-surface" />
          </div>
        </div>
        <span className="sr-only">{dict.product.loading}</span>
      </div>
    )
  }

  if (remote.status === 'error' || !product) {
    const missing = remote.status === 'error' && remote.error.status === 404
    return (
      <div className="shell py-20">
        <ErrorPanel
          title={missing ? dict.product.notFound : dict.product.error}
          body={missing ? dict.product.missing : dict.shop.errorBody}
          onRetry={missing ? undefined : remote.reload}
          retryLabel={dict.actions.retry}
        />
        <div className="mt-6 text-center">
          <Link to="/boutique" className="text-sm text-ink underline underline-offset-4">
            {dict.actions.back}
          </Link>
        </div>
      </div>
    )
  }

  const category = categories.find((entry) => entry.slug === product.category)
  const stockLabel =
    product.stock === 0
      ? dict.product.outOfStock
      : product.stock <= 4
        ? dict.product.lowStock.replace('{n}', String(product.stock))
        : dict.product.stock.replace('{n}', String(product.stock))

  return (
    <div className="shell pb-16 pt-8">
      <nav aria-label={dict.product.back} className="flex flex-wrap items-center gap-2 text-[0.68rem] uppercase tracking-[0.14em] text-muted">
        <Link to="/boutique" className="transition-colors hover:text-ink">
          {dict.product.back}
        </Link>
        <span aria-hidden="true">/</span>
        {category ? (
          <Link
            to={`/boutique?category=${category.slug}`}
            className="transition-colors hover:text-ink"
          >
            {pick(category.name)}
          </Link>
        ) : null}
        <span aria-hidden="true">/</span>
        <span className="text-ink">{pick(product.name)}</span>
      </nav>

      <div className="mt-8 grid gap-10 md:grid-cols-[1.1fr_1fr] md:gap-14">
        <Reveal>
          <div className="relative">
            <Photo
              src={product.image}
              alt={pick(product.name)}
              priority
              className="aspect-[4/5] w-full"
            />
            <span className="absolute end-3 top-3 bg-canvas/90 px-2 py-1 text-[0.55rem] font-medium uppercase tracking-[0.16em] text-muted">
              {pick(product.material)}
            </span>
          </div>
        </Reveal>

        <div className="md:pt-2">
          <p className="label">{category ? pick(category.name) : ''}</p>
          <h1 className="mt-3 text-[clamp(2.2rem,5vw,3.8rem)] leading-[0.92]">{pick(product.name)}</h1>

          <div className="mt-4 flex items-baseline gap-4 border-b border-line pb-4">
            <p dir="ltr" className="font-display text-2xl text-ink tabular-nums">
              {formatPrice(product.price, lang)}
            </p>
            <p
              className={
                product.stock === 0
                  ? 'text-[0.7rem] uppercase tracking-[0.14em] text-muted'
                  : 'text-[0.7rem] uppercase tracking-[0.14em] text-ink'
              }
            >
              {stockLabel}
            </p>
          </div>

          <p className="mt-5 text-[0.95rem] leading-relaxed text-muted">{pick(product.description)}</p>

          <dl className="mt-7 divide-y divide-line border-y border-line text-sm">
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="flex items-center gap-2 text-muted">
                <Package aria-hidden="true" className="size-4" />
                {dict.product.material}
              </dt>
              <dd className="text-ink">{pick(product.material)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="flex items-center gap-2 text-muted">
                <Ruler aria-hidden="true" className="size-4" />
                {dict.product.dimensions}
              </dt>
              <dd dir="ltr" className="text-ink">
                {product.dimensions}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-muted">{dict.product.reference}</dt>
              <dd dir="ltr" className="uppercase tracking-[0.08em] text-ink">
                MN-{product.slug.slice(0, 3).toUpperCase()}-{product.id.slice(-3)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="flex items-center gap-2 text-muted">
                <Truck aria-hidden="true" className="size-4" />
                {dict.product.delivery}
              </dt>
              <dd className="max-w-[16rem] text-end text-ink">{dict.product.deliveryBody}</dd>
            </div>
          </dl>

          <div className="mt-7">
            <Magnet strength={0.14}>
              <a
                href={productOrderLink(product, lang)}
                target="_blank"
                rel="noreferrer noopener"
                className="group inline-flex h-13 items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-canvas transition-colors hover:bg-accent hover:text-accent-ink"
              >
                <MessageCircle aria-hidden="true" className="size-4" />
                {dict.product.order}
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
            </Magnet>
            <p className="mt-2 text-[0.7rem] text-muted">{dict.product.orderNote}</p>
          </div>

          <p className="mt-6 flex gap-2 border-t border-line pt-4 text-[0.78rem] leading-relaxed text-muted">
            <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ink" />
            {dict.product.handmade}
          </p>
        </div>
      </div>

      {remote.data && remote.data.related.length > 0 ? (
        <section className="mt-20" aria-labelledby="related-title">
          <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
            <h2 id="related-title" className="font-display text-2xl md:text-3xl">
              {dict.product.related}
            </h2>
            <Link
              to="/boutique"
              className="group inline-flex items-center gap-2 text-sm text-ink transition-colors"
            >
              <ArrowLeft aria-hidden="true" className="size-4 transition-transform group-hover:-translate-x-1 rtl:-scale-x-100 rtl:group-hover:translate-x-1" />
              {dict.product.back}
            </Link>
          </div>

          <Stagger className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {remote.data.related.map((item, index) => (
              <StaggerItem key={item.id}>
                <ProductCard product={item} index={index} />
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      ) : null}
    </div>
  )
}
