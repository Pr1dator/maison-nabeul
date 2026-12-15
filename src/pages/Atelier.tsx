import { MapPin, Clock, Phone } from 'lucide-react'
import { CountUp } from '@/components/motion/CountUp'
import { Marquee } from '@/components/motion/Marquee'
import { MaskedLines } from '@/components/motion/MaskedLines'
import { Reveal } from '@/components/motion/Reveal'
import { Photo } from '@/components/Photo'
import { useLang } from '@/lib/i18n'
import { usePageMeta } from '@/lib/seo'
import { MAPS_EMBED } from '@/lib/site'

export default function Atelier() {
  const { dict, lang } = useLang()

  usePageMeta({
    title: `${dict.nav.atelier} — Maison Nabeul`,
    description: dict.atelier.body,
    path: '/atelier',
  })

  const steps =
    lang === 'ar'
      ? [
          { title: 'الطين', body: 'طين من سليمان، يُعجن ويُترك أسبوعا قبل الدولاب.' },
          { title: 'الدولاب', body: 'كل قطعة تُشكّل يدويا. الحافة تبقى كما تركتها اليد.' },
          { title: 'الطلاء', body: 'طلاءات من رماد الزيتون وأكسيد الحديد، تُحضَّر في المشغل.' },
          { title: 'الحرق', body: 'فرن خشبي على 1280 درجة، مرة في الأسبوع.' },
        ]
      : [
          { title: 'L’argile', body: 'Argile de Soliman, malaxée puis laissée une semaine avant le tour.' },
          { title: 'Le tour', body: 'Chaque pièce est levée à la main. Le bord garde le geste.' },
          { title: 'L’émail', body: 'Cendres d’olivier et oxyde de fer, préparés dans la cour.' },
          { title: 'La cuisson', body: 'Four à bois, 1280 °C, une seule fois par semaine.' },
        ]

  return (
    <div className="pb-8">
      <section className="shell pt-12 md:pt-16">
        <p className="label">{dict.atelier.eyebrow}</p>
        <MaskedLines
          lines={lang === 'ar' ? ['المشغل', 'في نابل.'] : ['L’atelier,', 'à Nabeul.']}
          className="mt-4 text-[clamp(2.8rem,8vw,6.5rem)] leading-[0.88]"
        />
        <div className="mt-8 grid gap-8 border-t border-line pt-6 md:grid-cols-[1.2fr_1fr]">
          <p className="max-w-xl text-[0.98rem] leading-relaxed text-muted">{dict.atelier.body}</p>
          <div className="flex flex-wrap gap-x-8 gap-y-4">
            {dict.atelier.stats.map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-2xl text-ink tabular-nums md:text-3xl">
                  {/^\d+$/.test(stat.value) ? <CountUp to={Number(stat.value)} /> : stat.value}
                </p>
                <p className="mt-1 text-[0.6rem] uppercase tracking-[0.14em] text-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-10">
        <div className="shell grid gap-4 md:grid-cols-3">
          <Reveal className="md:col-span-2">
            <Photo
              src="/images/atelier-tour.jpg"
              alt={
                lang === 'ar' ? 'حرفي يشكل قطعة على الدولاب' : 'Céramiste qui lève un bol sur le tour'
              }
              priority
              className="aspect-[16/10] w-full"
            />
          </Reveal>
          <Reveal delay={0.1}>
            <Photo
              src="/images/atelier-four.jpg"
              alt={lang === 'ar' ? 'رفوف قطع جاهزة قبل الحرق' : 'Étagères de pièces prêtes avant cuisson'}
              className="aspect-[16/10] h-full w-full md:aspect-auto md:h-full"
            />
          </Reveal>
        </div>
      </section>

      <section className="shell py-16 md:py-24" aria-labelledby="steps-title">
        <h2 id="steps-title" className="font-display text-3xl md:text-4xl">
          {lang === 'ar' ? 'أربع مراحل' : 'Quatre gestes'}
        </h2>
        <ol className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.title} className="group bg-canvas p-6 transition-colors hover:bg-surface">
              <span className="font-sans text-[0.62rem] tabular-nums tracking-[0.16em] text-muted">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-3 font-display text-2xl">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
              <span aria-hidden="true" className="mt-4 block h-px w-8 bg-ink transition-[width] duration-500 group-hover:w-16" />
            </li>
          ))}
        </ol>
      </section>

      <section aria-hidden="true" className="border-y border-line py-4">
        <Marquee speedSeconds={58} reverse>
          {dict.marquee.map((word) => (
            <span key={word} className="flex items-center">
              <span className="mx-6 text-[0.62rem] font-medium uppercase tracking-[0.22em] text-muted">
                {word}
              </span>
              <span className="size-1 rounded-full bg-accent" />
            </span>
          ))}
        </Marquee>
      </section>

      <section className="shell grid gap-10 py-16 md:grid-cols-2 md:py-24" aria-labelledby="visit-title">
        <div>
          <p className="label">{lang === 'ar' ? 'زيارة' : 'Visite'}</p>
          <h2 id="visit-title" className="mt-3 text-[clamp(2rem,4vw,3rem)] leading-[0.95]">
            {lang === 'ar' ? 'الباب مفتوح.' : 'La porte reste ouverte.'}
          </h2>
          <ul className="mt-7 space-y-4 border-t border-line pt-6 text-sm">
            <li className="flex gap-3">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted" />
              <span>{dict.footer.address}</span>
            </li>
            <li className="flex gap-3">
              <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted" />
              <span>{dict.footer.hours}</span>
            </li>
            <li className="flex gap-3">
              <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted" />
              <span dir="ltr">+216 00 000 000</span>
            </li>
          </ul>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted">
            {lang === 'ar'
              ? 'يمكن زيارة الفرن يوم السبت صباحا. اطلب موعدا على واتساب قبل المجيء.'
              : 'Le four se visite le samedi matin. Demandez un créneau sur WhatsApp avant de passer.'}
          </p>
        </div>

        <div className="overflow-hidden border border-line">
          <iframe
            title={lang === 'ar' ? 'خريطة نابل' : 'Carte de Nabeul'}
            src={MAPS_EMBED}
            loading="eager"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full min-h-[20rem] w-full grayscale-[0.35]"
          />
        </div>
      </section>
    </div>
  )
}
