import { useEffect, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { AnimatePresence, motion, type Variants } from 'framer-motion'
import { ArrowUpRight, Menu, MessageCircle, X } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import { LangSwitcher } from '@/components/LangSwitcher'
import { Logo } from '@/components/Logo'
import { MotionToggle } from '@/components/MotionToggle'
import { ThemeToggle } from '@/components/ThemeToggle'
import { useLang, type Dictionary } from '@/lib/i18n'
import { useReducedMotion } from '@/lib/motion'
import { whatsappLink } from '@/lib/site'
import { cn } from '@/lib/utils'

type NavKey = keyof Dictionary['nav']

const links: Array<{ to: string; key: NavKey; index: string }> = [
  { to: '/', key: 'home', index: '01' },
  { to: '/boutique', key: 'shop', index: '02' },
  { to: '/atelier', key: 'atelier', index: '03' },
  { to: '/admin', key: 'admin', index: '04' },
]

const EASE = [0.16, 1, 0.3, 1] as const

const bar: Variants = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } }
const drop: Variants = {
  hidden: { opacity: 0, y: -14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
}

export function Navbar() {
  const { dict, dir, lang } = useLang()
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b bg-canvas/90 backdrop-blur-md transition-colors duration-300',
        scrolled ? 'border-line' : 'border-transparent',
      )}
    >
      <motion.div
        variants={bar}
        initial={reduce ? false : 'hidden'}
        animate="visible"
        className="shell flex h-[4.5rem] items-center justify-between gap-4"
      >
        <motion.div variants={drop}>
          <Logo />
        </motion.div>

        <nav aria-label={dict.nav.home} className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <motion.div key={link.to} variants={drop}>
              <NavLink
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'group flex items-baseline gap-1.5 text-sm transition-colors',
                    isActive ? 'text-ink' : 'text-muted hover:text-ink',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="text-[0.55rem] font-medium tracking-[0.12em] text-muted">
                      {link.index}
                    </span>
                    <span className="relative">
                      {dict.nav[link.key]}
                      <span
                        aria-hidden="true"
                        className={cn(
                          'absolute -bottom-1 start-0 h-px w-full origin-left bg-ink transition-transform duration-300 rtl:origin-right',
                          isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100',
                        )}
                      />
                    </span>
                  </>
                )}
              </NavLink>
            </motion.div>
          ))}
        </nav>

        <motion.div variants={drop} className="flex items-center gap-2">
          <LangSwitcher className="hidden sm:inline-flex" />
          <ThemeToggle />
          <MotionToggle />
          <a
            href={whatsappLink(lang)}
            target="_blank"
            rel="noreferrer noopener"
            className="group ms-1 hidden h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-medium text-canvas transition-opacity hover:opacity-85 lg:inline-flex"
          >
            <MessageCircle aria-hidden="true" className="size-4" />
            {dict.actions.whatsapp}
            <ArrowUpRight
              aria-hidden="true"
              className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>

          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger asChild>
              <button
                type="button"
                aria-label={dict.nav.menu}
                aria-expanded={open}
                className="inline-flex size-10 items-center justify-center rounded-full border border-line transition-colors hover:bg-surface md:hidden"
              >
                <Menu aria-hidden="true" className="size-4" />
              </button>
            </Dialog.Trigger>
            <AnimatePresence>
              {open ? (
                <Dialog.Portal forceMount>
                  <Dialog.Overlay asChild forceMount>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="fixed inset-0 z-50 bg-ink/45 backdrop-blur-sm"
                    />
                  </Dialog.Overlay>
                  <Dialog.Content asChild forceMount>
                    <motion.div
                      initial={reduce ? false : { x: dir === 'rtl' ? '-100%' : '100%' }}
                      animate={{ x: 0 }}
                      exit={reduce ? undefined : { x: dir === 'rtl' ? '-100%' : '100%' }}
                      transition={{ duration: 0.45, ease: EASE }}
                      className="fixed inset-y-0 end-0 z-50 flex w-[min(21rem,86vw)] flex-col gap-6 border-s border-line bg-canvas p-6"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <Dialog.Title className="font-display text-2xl">{dict.nav.menu}</Dialog.Title>
                          <Dialog.Description className="mt-1 text-xs text-muted">
                            {dict.tagline}
                          </Dialog.Description>
                        </div>
                        <Dialog.Close asChild>
                          <button
                            type="button"
                            aria-label={dict.nav.close}
                            className="inline-flex size-9 items-center justify-center rounded-full border border-line transition-colors hover:bg-surface"
                          >
                            <X aria-hidden="true" className="size-4" />
                          </button>
                        </Dialog.Close>
                      </div>

                      <nav aria-label={dict.nav.menu} className="flex flex-col">
                        {links.map((link, index) => (
                          <motion.div
                            key={link.to}
                            initial={reduce ? false : { opacity: 0, x: 16 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.08 + index * 0.05, duration: 0.4, ease: EASE }}
                          >
                            <NavLink
                              to={link.to}
                              end={link.to === '/'}
                              className={({ isActive }) =>
                                cn(
                                  'flex items-baseline gap-3 border-b border-line py-3.5 font-display text-2xl transition-colors',
                                  isActive ? 'text-ink' : 'text-muted hover:text-ink',
                                )
                              }
                            >
                              <span className="font-sans text-[0.6rem] tracking-[0.12em] text-muted">
                                {link.index}
                              </span>
                              {dict.nav[link.key]}
                            </NavLink>
                          </motion.div>
                        ))}
                      </nav>

                      <div className="mt-auto flex flex-col gap-3">
                        <div className="flex items-center justify-between gap-2">
                          <LangSwitcher />
                          <div className="flex gap-2">
                            <ThemeToggle />
                            <MotionToggle />
                          </div>
                        </div>
                        <a
                          href={whatsappLink(lang)}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-ink text-sm font-medium text-canvas"
                        >
                          <MessageCircle aria-hidden="true" className="size-4" />
                          {dict.actions.whatsapp}
                        </a>
                      </div>
                    </motion.div>
                  </Dialog.Content>
                </Dialog.Portal>
              ) : null}
            </AnimatePresence>
          </Dialog.Root>
        </motion.div>
      </motion.div>
    </header>
  )
}
