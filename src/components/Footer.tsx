import { Link } from 'react-router-dom'
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react'
import { categories } from '@shared/catalogue'
import { Marquee } from '@/components/motion/Marquee'
import { useLang } from '@/lib/i18n'

export function Footer() {
  const { dict, lang, pick } = useLang()

  return (
    <footer className="mt-24 bg-[#141414] text-[#f2f1ec]">
      <div className="border-b border-white/10 py-5">
        <Marquee speedSeconds={54}>
          {[0, 1, 2].map((copy) => (
            <span key={copy} className="flex items-center">
              {dict.marquee.map((word) => (
                <span
                  key={`${copy}-${word}`}
                  className="mx-6 flex items-center gap-6 text-[0.62rem] font-medium uppercase tracking-[0.22em] text-white/55"
                >
                  {word}
                  <span className="size-1 rounded-full bg-[#d8f14a]" />
                </span>
              ))}
            </span>
          ))}
        </Marquee>
      </div>

      <div className="shell grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="font-display text-3xl leading-none sm:text-4xl">Maison Nabeul</p>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/60">{dict.footer.blurb}</p>
          <Link
            to="/boutique"
            className="group mt-7 inline-flex items-center gap-2 border-b border-white/30 pb-1 text-sm text-white/90 transition-colors hover:border-[#d8f14a] hover:text-[#d8f14a]"
          >
            {dict.actions.seeAll}
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        <div>
          <p className="text-[0.62rem] font-medium uppercase tracking-[0.2em] text-white/45">
            {dict.footer.shopTitle}
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link
                  to={`/boutique?category=${category.slug}`}
                  className="text-white/75 transition-colors hover:text-[#d8f14a]"
                >
                  {pick(category.name)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-[0.62rem] font-medium uppercase tracking-[0.2em] text-white/45">
            {dict.footer.infoTitle}
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/atelier" className="text-white/75 transition-colors hover:text-[#d8f14a]">
                {dict.nav.atelier}
              </Link>
            </li>
            <li>
              <Link to="/admin" className="text-white/75 transition-colors hover:text-[#d8f14a]">
                {dict.nav.admin}
              </Link>
            </li>
            <li className="text-white/50">{dict.footer.hours}</li>
          </ul>
        </div>

        <div>
          <p className="text-[0.62rem] font-medium uppercase tracking-[0.2em] text-white/45">
            {dict.footer.contactTitle}
          </p>
          <ul className="mt-4 space-y-3 text-sm text-white/75">
            <li className="flex gap-2">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-white/40" />
              <span>{dict.footer.address}</span>
            </li>
            <li className="flex gap-2">
              <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-white/40" />
              <span dir="ltr">+216 00 000 000</span>
            </li>
            <li className="flex gap-2">
              <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-white/40" />
              <span dir="ltr">bonjour@maison-nabeul.example</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="shell flex flex-col gap-2 border-t border-white/10 py-6 text-[0.68rem] text-white/45 sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} Maison Nabeul · {dict.footer.rights}
        </p>
        <p>
          {lang === 'ar' ? 'تونس' : 'Tunisie'}
        </p>
      </div>
      <p className="shell border-t border-white/10 py-5 text-center text-sm font-medium text-white/90">
        © {new Date().getFullYear()} · {dict.footer.credit}
      </p>
    </footer>
  )
}
