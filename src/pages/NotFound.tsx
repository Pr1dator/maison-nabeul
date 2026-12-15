import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import { usePageMeta } from '@/lib/seo'

export default function NotFound() {
  const { dict, lang } = useLang()
  usePageMeta({ title: `404 — ${dict.brand}`, description: dict.notFound.body, path: '/404' })

  return (
    <div className="shell flex min-h-[70svh] flex-col items-start justify-center py-20">
      <p className="label">404</p>
      <h1 className="mt-4 max-w-xl text-[clamp(2.4rem,6vw,4.5rem)] leading-[0.9]">
        {dict.notFound.title}
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">{dict.notFound.body}</p>
      <Link
        to="/"
        className="group mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-sm font-medium text-canvas transition-colors hover:bg-accent hover:text-accent-ink"
      >
        <ArrowLeft aria-hidden="true" className="size-4 transition-transform group-hover:-translate-x-1 rtl:-scale-x-100 rtl:group-hover:translate-x-1" />
        {dict.notFound.cta}
      </Link>
      <span className="mt-10 text-[0.62rem] uppercase tracking-[0.18em] text-muted">
        {lang === 'ar' ? 'ميزون نابل · نابل' : 'Maison Nabeul · Nabeul'}
      </span>
    </div>
  )
}
