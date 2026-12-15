import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { categories, type Product } from '@shared/catalogue'
import { CountUp } from '@/components/motion/CountUp'
import { ImageTrail } from '@/components/motion/ImageTrail'
import { Magnet } from '@/components/motion/Magnet'
import { Marquee } from '@/components/motion/Marquee'
import { MaskedLines } from '@/components/motion/MaskedLines'
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal'
import { Photo } from '@/components/Photo'
import { ProductCard } from '@/components/ProductCard'
import { ErrorPanel, SkeletonGrid } from '@/components/StatusPanel'
import { Seal } from '@/components/Seal'
import { fetchProducts } from '@/lib/api'
import { useLang } from '@/lib/i18n'
import { usePageMeta } from '@/lib/seo'
import { useRemote } from '@/lib/useRemote'

const heroTrail = [
  { src: '/images/assiette-terra.jpg', alt: '' },
  { src: '/images/vase-safran.jpg', alt: '' },
  { src: '/images/bol-nabeul.jpg', alt: '' },
  { src: '/images/tasse-kahwa.jpg', alt: '' },
]

export default function Home() {
  const { dict, lang, pick } = useLang()

  usePageMeta({
    title: 'Maison Nabeul — Céramique utilitaire de Nabeul',
    description: dict.hero.intro,
    path: '/',
  })

  const featured = useRemote('home-featured', () =>
    fetchProducts({ sort: 'recent', limit: 12, page: 1 }),
  )
  const picks: Product[] = featured.data?.items.filter((item) => item.featured).slice(0, 4) ?? []

  return (
    <>
      <section className="shell relative pb-16 pt-10 md:pb-24 md:pt-16">
        <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
          <p className="label">{dict.hero.eyebrow}</p>
          <p className="hidden text-[0.62rem] font-medium uppercase tracking-[0.18em] text-muted sm:block">
            {lang === 'ar' ? 'توصيل 48 ساعة في تونس' : 'Livraison 48 h en Tunisie'}
          </p>
        </div>

        <div className="grid gap-10 pt-8 md:grid-cols-12 md:gap-8 md:pt-12">
          <div className="md:col-span-7 md:pe-6">
            <MaskedLines
              lines={dict.hero.lines}
              className="text-[clamp(3.4rem,9.2vw,8rem)] leading-[0.86] tracking-[-0.02em]"
              lineClassName={lang === 'fr' ? '[&:nth-child(2)]:italic [&:nth-child(2)]:ps-[0.12em]' : ''}
            />

            <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <Reveal delay={0.15}>
                <p className="max-w-md text-[0.95rem] leading-relaxed text-muted">{dict.hero.intro}</p>
              </Reveal>
              <Reveal delay={0.25} className="shrink-0">
                <div className="flex flex-wrap items-center gap-3">
                  <Magnet strength={0.18}>
                    <Link
                      to="/boutique"
                      className="group inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-sm font-medium text-canvas transition-colors hover:bg-accent hover:text-accent-ink"
                    >
                      {dict.actions.seeAll}
                      <ArrowUpRight
                        aria-hidden="true"
                        className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </Link>
                  </Magnet>
                  <Link
                    to="/atelier"
                    className="inline-flex h-12 items-center rounded-full border border-line px-5 text-sm text-ink transition-colors hover:border-ink"
                  >
                    {dict.actions.visitAtelier}
                  </Link>
                </div>
              </Reveal>
            </div>

            <div className="mt-8 flex items-center gap-6 border-t border-line pt-4 text-[0.66rem] uppercase tracking-[0.16em] text-muted">
              <span>{lang === 'ar' ? 'قطع فريدة' : 'Pièces uniques'}</span>
              <span className="h-1 w-1 rounded-full bg-accent" />
              <span>{lang === 'ar' ? 'دفعات صغيرة' : 'Petites séries'}</span>
              <span className="h-1 w-1 rounded-full bg-accent" />
              <span>{lang === 'ar' ? 'صنع يدوي' : 'Fait main'}</span>
            </div>
          </div>

          <div className="relative md:col-span-5">
            <motion.div
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
              className="relative"
            >
              <Photo
                src="/images/hero.jpg"
                alt={
                  lang === 'ar'
                    ? 'طاولة عليها أطباق فخارية وكأس ماء'
                    : 'Table dressée avec des assiettes en grès et une carafe d’eau'
                }
                priority
                className="aspect-[4/5] w-full"
              />
              <ImageTrail images={heroTrail} />

              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-[#141414]/45 to-transparent p-4 text-white">
                <div>
                  <p className="text-[0.58rem] uppercase tracking-[0.2em] text-white/70">
                    {lang === 'ar' ? 'مجموعة 2026' : 'Collection 2026'}
                  </p>
                  <p className="mt-1 font-display text-lg leading-none">
                    {lang === 'ar' ? 'الطين، الضوء، المائدة' : 'La terre, la lumière, la table'}
                  </p>
                </div>
                <Seal
                  text={lang === 'ar' ? 'فخار نابل • منذ 1974 • ' : 'GRÈS ÉMAILLÉ • NABEUL • 1974 • '}
                  className="size-16 shrink-0 text-white md:size-20"
                />
              </div>
            </motion.div>
          </div>
        </div>

        <div className="mt-10 flex items-center gap-2 text-[0.6rem] uppercase tracking-[0.2em] text-muted">
          <ArrowDown aria-hidden="true" className="size-3.5 animate-bounce" />
          {dict.hero.scroll}
        </div>
      </section>

      <section aria-hidden="true" className="border-y border-line py-4">
        <Marquee speedSeconds={52}>
          {dict.marquee.map((word) => (
            <span key={word} className="flex items-center">
              <span className="mx-6 font-display text-xl text-ink md:mx-8 md:text-2xl">{word}</span>
              <span className="size-1 rounded-full bg-accent" />
            </span>
          ))}
        </Marquee>
      </section>

      <section className="shell py-20 md:py-28" aria-labelledby="featured-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label">{dict.featured.eyebrow}</p>
            <h2 id="featured-title" className="mt-3 text-[clamp(2rem,4.4vw,3.4rem)] leading-[0.95]">
              {dict.featured.title}
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{dict.featured.intro}</p>
          </div>
          <Link
            to="/boutique"
            className="group inline-flex items-center gap-2 border-b border-ink/30 pb-1 text-sm text-ink transition-colors hover:border-ink"
          >
            {dict.actions.seeAll}
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        <div className="mt-10">
          {featured.status === 'loading' ? <SkeletonGrid count={4} className="lg:grid-cols-4" /> : null}

          {featured.status === 'error' ? (
            <ErrorPanel
              title={dict.product.error}
              body={dict.shop.errorBody}
              retryLabel={dict.actions.retry}
              onRetry={featured.reload}
            />
          ) : null}

          {featured.status === 'ready' && picks.length > 0 ? (
            <Stagger className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {picks.map((product, index) => (
                <StaggerItem key={product.id}>
                  <ProductCard product={product} index={index} />
                </StaggerItem>
              ))}
            </Stagger>
          ) : null}
        </div>
      </section>

      <section className="border-y border-line bg-surface/60" aria-labelledby="families-title">
        <div className="shell py-20 md:py-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label">{dict.families.eyebrow}</p>
              <h2 id="families-title" className="mt-3 text-[clamp(2rem,4.4vw,3.4rem)] leading-[0.95]">
                {dict.families.title}
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted">{dict.families.intro}</p>
          </div>

          <ul className="mt-10 border-t border-line">
            {categories.map((category, index) => (
              <li key={category.slug} className="border-b border-line">
                <Link
                  to={`/boutique?category=${category.slug}`}
                  className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 py-5 transition-colors md:grid-cols-[3rem_1fr_1.4fr_auto_auto] md:gap-6 md:py-6"
                >
                  <span className="font-sans text-[0.62rem] tabular-nums tracking-[0.14em] text-muted">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="font-display text-2xl text-ink transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 md:text-3xl">
                    {pick(category.name)}
                  </span>
                  <span className="col-span-3 text-sm leading-relaxed text-muted md:col-span-1">
                    {pick(category.blurb)}
                  </span>
                  <span className="hidden text-[0.62rem] uppercase tracking-[0.16em] text-muted md:block">
                    {lang === 'ar' ? 'للاطلاع' : 'Découvrir'}
                  </span>
                  <span className="col-start-3 row-start-1 grid size-9 place-items-center justify-self-end rounded-full border border-line transition-colors group-hover:border-ink group-hover:bg-accent group-hover:text-accent-ink md:col-start-auto md:row-start-auto">
                    <ArrowUpRight aria-hidden="true" className="size-4 rtl:-scale-x-100" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="shell py-20 md:py-28" aria-labelledby="atelier-title">
        <div className="grid gap-10 md:grid-cols-2 md:items-center md:gap-16">
          <Reveal>
            <Photo
              src="/images/atelier-tour.jpg"
              alt={
                lang === 'ar'
                  ? 'يدان تشكّلان قطعة فخار على الدولاب'
                  : 'Mains qui tournent un bol sur le tour de potier'
              }
              className="aspect-[5/4] w-full"
              imgClassName="transition-transform duration-[1.4s] ease-out hover:scale-[1.03]"
            />
          </Reveal>

          <div>
            <p className="label">{dict.atelier.eyebrow}</p>
            <h2 id="atelier-title" className="mt-3 text-[clamp(2rem,4vw,3.2rem)] leading-[0.98]">
              {dict.atelier.title}
            </h2>
            <p className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-muted">{dict.atelier.body}</p>

            <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-line pt-5">
              {dict.atelier.stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="sr-only">{stat.label}</dt>
                  <dd>
                    <span className="font-display text-2xl text-ink tabular-nums md:text-3xl">
                      {/^\d+$/.test(stat.value) ? <CountUp to={Number(stat.value)} /> : stat.value}
                    </span>
                    <span className="mt-1 block text-[0.6rem] uppercase leading-tight tracking-[0.14em] text-muted">
                      {stat.label}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>

            <Link
              to="/atelier"
              className="group mt-8 inline-flex items-center gap-2 border-b border-ink/30 pb-1 text-sm text-ink transition-colors hover:border-ink"
            >
              {dict.actions.visitAtelier}
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="shell flex flex-col items-start gap-8 py-16 md:flex-row md:items-end md:justify-between md:py-24">
          <div>
            <p className="label">{dict.shop.eyebrow}</p>
            <h2 className="mt-3 max-w-2xl text-[clamp(2.2rem,6vw,5rem)] leading-[0.9]">
              {lang === 'ar' ? 'اختر قطعة تدوم.' : 'Une pièce pour chaque jour.'}
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              {lang === 'ar'
                ? 'كل قطعة تُصنع مرة واحدة. إذا نفدت، تعود مع الحرق القادم.'
                : 'Chaque pièce est fabriquée une fois. Si elle est épuisée, elle revient à la cuisson suivante.'}
            </p>
          </div>

          <Magnet strength={0.2}>
            <Link
              to="/boutique"
              className="group inline-flex h-14 items-center gap-3 rounded-full bg-accent px-7 text-sm font-medium text-accent-ink transition-transform"
            >
              {dict.actions.seeAll}
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </Magnet>
        </div>
      </section>

    </>
  )
}
