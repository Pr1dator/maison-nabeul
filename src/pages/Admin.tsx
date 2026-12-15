import { useCallback, useEffect, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, LogOut, Pencil, Plus, Trash2, X } from 'lucide-react'
import {
  categories,
  formatPrice,
  type CategorySlug,
  type Product,
  type ProductInput,
} from '@shared/catalogue'
import { Photo } from '@/components/Photo'
import { ErrorPanel } from '@/components/StatusPanel'
import {
  ApiError,
  adminCreateProduct,
  adminDeleteProduct,
  adminListProducts,
  adminLogin,
  adminUpdateProduct,
  fetchAdminConfig,
  type AdminConfig,
} from '@/lib/api'
import { useLang } from '@/lib/i18n'
import { usePageMeta } from '@/lib/seo'
import { cn } from '@/lib/utils'

const TOKEN_KEY = 'maison-nabeul.token'

type Draft = {
  nameFr: string
  nameAr: string
  descriptionFr: string
  descriptionAr: string
  materialFr: string
  materialAr: string
  price: string
  stock: string
  dimensions: string
  image: string
  category: CategorySlug
  featured: boolean
}

function toDraft(product: Product | null): Draft {
  return {
    nameFr: product?.name.fr ?? '',
    nameAr: product?.name.ar ?? '',
    descriptionFr: product?.description.fr ?? '',
    descriptionAr: product?.description.ar ?? '',
    materialFr: product?.material.fr ?? '',
    materialAr: product?.material.ar ?? '',
    price: product ? String(product.price) : '',
    stock: product ? String(product.stock) : '1',
    dimensions: product?.dimensions ?? '',
    image: product?.image ?? '/images/assiette-terra.jpg',
    category: product?.category ?? 'vaisselle',
    featured: product?.featured ?? false,
  }
}

export default function Admin() {
  const { dict, lang, pick } = useLang()
  usePageMeta({
    title: `${dict.admin.eyebrow} — Maison Nabeul`,
    description: dict.admin.intro,
    path: '/admin',
  })

  const [token, setToken] = useState(() => {
    try {
      return window.sessionStorage.getItem(TOKEN_KEY) ?? ''
    } catch {
      return ''
    }
  })
  const [config, setConfig] = useState<AdminConfig | null>(null)
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState(false)
  const [busy, setBusy] = useState(false)

  const [products, setProducts] = useState<Product[]>([])
  const [listState, setListState] = useState<'idle' | 'loading' | 'error' | 'ready'>('idle')
  const [notice, setNotice] = useState('')
  const [editing, setEditing] = useState<Product | 'new' | null>(null)

  useEffect(() => {
    fetchAdminConfig().then(setConfig, () => setConfig(null))
  }, [])

  const loadProducts = useCallback(
    async (activeToken: string) => {
      setListState('loading')
      try {
        const result = await adminListProducts(activeToken)
        setProducts(result.items)
        setListState('ready')
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          setToken('')
          window.sessionStorage.removeItem(TOKEN_KEY)
          setListState('idle')
          return
        }
        setListState('error')
      }
    },
    [],
  )

  useEffect(() => {
    if (token) {
      void loadProducts(token)
    } else {
      setListState('idle')
    }
  }, [token, loadProducts])

  async function handleLogin(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setLoginError(false)
    try {
      const session = await adminLogin(password)
      window.sessionStorage.setItem(TOKEN_KEY, session.token)
      setConfig({ demoPassword: session.demoPassword, ephemeral: session.ephemeral })
      setPassword('')
      setToken(session.token)
    } catch {
      setLoginError(true)
    } finally {
      setBusy(false)
    }
  }

  function signOut() {
    window.sessionStorage.removeItem(TOKEN_KEY)
    setToken('')
    setProducts([])
  }

  async function handleSave(input: ProductInput, id?: string) {
    const result = id
      ? await adminUpdateProduct(token, id, input)
      : await adminCreateProduct(token, input)
    setNotice(id ? dict.admin.messages.updated : dict.admin.messages.created)
    setEditing(null)
    await loadProducts(token)
    return result
  }

  async function handleDelete(product: Product) {
    if (!window.confirm(dict.admin.messages.confirmDelete)) return
    try {
      await adminDeleteProduct(token, product.id)
      setNotice(dict.admin.messages.deleted)
      await loadProducts(token)
    } catch {
      setNotice(dict.admin.messages.failed)
    }
  }

  if (!token) {
    return (
      <div className="shell flex min-h-[70svh] items-center justify-center py-16">
        <div className="w-full max-w-sm">
          <p className="label">{dict.admin.eyebrow}</p>
          <h1 className="mt-3 text-[clamp(2rem,4vw,3rem)] leading-[0.95]">{dict.admin.title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">{dict.admin.intro}</p>

          <form onSubmit={handleLogin} className="mt-8 space-y-4">
            <label className="block">
              <span className="label">{dict.admin.password}</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                autoComplete="current-password"
                className="mt-2 h-11 w-full border border-line bg-canvas px-3 text-sm focus:border-ink focus:outline-none"
              />
            </label>

            {loginError ? (
              <p role="alert" className="border-s-2 border-ink ps-3 text-sm text-ink">
                {dict.admin.wrongPassword}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-ink text-sm font-medium text-canvas transition-opacity hover:opacity-85 disabled:opacity-60"
            >
              {dict.admin.signIn}
            </button>
          </form>

          {config?.demoPassword ? (
            <p className="mt-4 text-[0.78rem] text-muted">{dict.admin.demo}</p>
          ) : null}
          {config?.ephemeral ? (
            <p className="mt-3 border-s-2 border-line ps-3 text-[0.72rem] leading-relaxed text-muted">
              {dict.admin.ephemeral}
            </p>
          ) : null}
        </div>
      </div>
    )
  }

  return (
    <div className="shell pb-20 pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="label">{dict.admin.eyebrow}</p>
          <h1 className="mt-3 text-[clamp(2.2rem,5vw,3.6rem)] leading-[0.92]">{dict.admin.title}</h1>
          <p className="mt-2 max-w-xl text-sm text-muted">
            {config?.ephemeral ? dict.admin.ephemeral : dict.admin.database}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setNotice('')
              setEditing('new')
            }}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-canvas transition-colors hover:bg-accent hover:text-accent-ink"
          >
            <Plus aria-hidden="true" className="size-4" />
            {dict.admin.new}
          </button>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-line px-4 text-sm text-ink transition-colors hover:border-ink"
          >
            <LogOut aria-hidden="true" className="size-4" />
            <span className="hidden sm:inline">{dict.admin.signOut}</span>
          </button>
        </div>
      </div>

      <div aria-live="polite" className="min-h-6">
        {notice ? (
          <p className="mt-4 inline-flex items-center gap-2 border border-line px-3 py-1.5 text-sm">
            <Check aria-hidden="true" className="size-4" />
            {notice}
          </p>
        ) : null}
      </div>

      <div className="mt-4">
        {listState === 'loading' ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-16 w-full animate-pulse bg-surface" />
            ))}
            <span className="sr-only">{dict.admin.messages.loading}</span>
          </div>
        ) : null}

        {listState === 'error' ? (
          <ErrorPanel
            title={dict.admin.messages.listError}
            onRetry={() => void loadProducts(token)}
            retryLabel={dict.actions.retry}
          />
        ) : null}

        {listState === 'ready' ? (
          <div className="overflow-x-auto border border-line">
            <table className="w-full min-w-[44rem] text-sm">
              <thead className="bg-surface/70 text-start">
                <tr className="text-[0.6rem] uppercase tracking-[0.14em] text-muted">
                  <th scope="col" className="px-4 py-3 text-start font-medium">
                    {dict.admin.table.name}
                  </th>
                  <th scope="col" className="px-4 py-3 text-start font-medium">
                    {dict.admin.table.category}
                  </th>
                  <th scope="col" className="px-4 py-3 text-end font-medium">
                    {dict.admin.table.price}
                  </th>
                  <th scope="col" className="px-4 py-3 text-end font-medium">
                    {dict.admin.table.stock}
                  </th>
                  <th scope="col" className="px-4 py-3 text-end font-medium">
                    {dict.admin.table.actions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {products.map((product) => (
                  <tr key={product.id} className="transition-colors hover:bg-surface/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Photo
                          src={product.image}
                          alt=""
                          className="size-11 shrink-0 bg-surface"
                          imgClassName="object-cover"
                        />
                        <div>
                          <p className="font-medium text-ink">{pick(product.name)}</p>
                          <p className="text-[0.68rem] text-muted">
                            {product.dimensions} · {product.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {pick(categories.find((entry) => entry.slug === product.category)?.name ?? { fr: '', ar: '' })}
                    </td>
                    <td dir="ltr" className="px-4 py-3 text-end tabular-nums">
                      {formatPrice(product.price, lang)}
                    </td>
                    <td className="px-4 py-3 text-end tabular-nums">
                      <span
                        className={cn(
                          'inline-block min-w-8 rounded-full px-2 py-0.5 text-[0.7rem]',
                          product.stock === 0 ? 'bg-ink text-canvas' : 'bg-surface',
                        )}
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setNotice('')
                            setEditing(product)
                          }}
                          aria-label={`${dict.admin.edit} ${pick(product.name)}`}
                          className="grid size-9 place-items-center rounded-full border border-line text-ink transition-colors hover:border-ink"
                        >
                          <Pencil aria-hidden="true" className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(product)}
                          aria-label={`${dict.admin.delete} ${pick(product.name)}`}
                          className="grid size-9 place-items-center rounded-full border border-line text-ink transition-colors hover:border-ink hover:bg-ink hover:text-canvas"
                        >
                          <Trash2 aria-hidden="true" className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {products.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-muted">{dict.admin.messages.empty}</p>
            ) : null}
          </div>
        ) : null}
      </div>

      <AnimatePresence>
        {editing ? (
          <ProductDialog
            key={editing === 'new' ? 'new' : editing.id}
            product={editing === 'new' ? null : editing}
            onClose={() => setEditing(null)}
            onSave={handleSave}
          />
        ) : null}
      </AnimatePresence>
    </div>
  )
}

type ProductDialogProps = {
  product: Product | null
  onClose: () => void
  onSave: (input: ProductInput, id?: string) => Promise<unknown>
}

function ProductDialog({ product, onClose, onSave }: ProductDialogProps) {
  const { dict, lang } = useLang()
  const [draft, setDraft] = useState<Draft>(() => toDraft(product))
  const [fields, setFields] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setFields({})

    const payload: ProductInput = {
      name: { fr: draft.nameFr.trim(), ar: draft.nameAr.trim() },
      description: { fr: draft.descriptionFr.trim(), ar: draft.descriptionAr.trim() },
      material: { fr: draft.materialFr.trim(), ar: draft.materialAr.trim() },
      price: Number(draft.price),
      stock: Number(draft.stock),
      dimensions: draft.dimensions.trim(),
      image: draft.image.trim(),
      category: draft.category,
      featured: draft.featured,
    }

    try {
      await onSave(payload, product?.id)
    } catch (caught) {
      if (caught instanceof ApiError && caught.fields) {
        setFields(caught.fields)
      }
      setError(dict.admin.messages.failed)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog.Root open onOpenChange={(open) => (open ? undefined : onClose())}>
      <Dialog.Portal forceMount>
        <Dialog.Overlay asChild forceMount>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-ink/45 backdrop-blur-sm"
          />
        </Dialog.Overlay>
        <Dialog.Content asChild forceMount>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 bottom-0 z-50 max-h-[92svh] overflow-y-auto border-t border-line bg-canvas p-6 md:inset-x-auto md:start-1/2 md:top-1/2 md:bottom-auto md:w-[min(46rem,92vw)] md:-translate-x-1/2 md:-translate-y-1/2 md:border md:p-8 rtl:md:translate-x-1/2"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <Dialog.Title className="font-display text-2xl">
                  {product ? dict.admin.form.titleEdit : dict.admin.form.titleCreate}
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-[0.72rem] text-muted">
                  {lang === 'ar' ? 'املأ الفرنسية والعربية. كل الحقول مطلوبة.' : 'FR et AR obligatoires.'}
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label={dict.nav.close}
                  className="grid size-9 shrink-0 place-items-center rounded-full border border-line transition-colors hover:bg-surface"
                >
                  <X aria-hidden="true" className="size-4" />
                </button>
              </Dialog.Close>
            </div>

            <form onSubmit={submit} className="mt-6 grid gap-4 md:grid-cols-2">
              <Field label={dict.admin.form.nameFr} error={fields['name.fr']}>
                <input
                  value={draft.nameFr}
                  onChange={(event) => set('nameFr', event.target.value)}
                  required
                  className={inputClass(fields['name.fr'])}
                />
              </Field>
              <Field label={dict.admin.form.nameAr} error={fields['name.ar']}>
                <input
                  value={draft.nameAr}
                  onChange={(event) => set('nameAr', event.target.value)}
                  required
                  dir="rtl"
                  className={inputClass(fields['name.ar'])}
                />
              </Field>

              <Field label={dict.admin.form.descriptionFr} error={fields['description.fr']} className="md:col-span-2">
                <textarea
                  value={draft.descriptionFr}
                  onChange={(event) => set('descriptionFr', event.target.value)}
                  required
                  rows={3}
                  className={inputClass(fields['description.fr'])}
                />
              </Field>
              <Field label={dict.admin.form.descriptionAr} error={fields['description.ar']} className="md:col-span-2">
                <textarea
                  value={draft.descriptionAr}
                  onChange={(event) => set('descriptionAr', event.target.value)}
                  required
                  dir="rtl"
                  rows={3}
                  className={inputClass(fields['description.ar'])}
                />
              </Field>

              <Field label={dict.admin.form.price} error={fields.price}>
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={draft.price}
                  onChange={(event) => set('price', event.target.value)}
                  required
                  className={inputClass(fields.price)}
                />
              </Field>
              <Field label={dict.admin.form.stock} error={fields.stock}>
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={draft.stock}
                  onChange={(event) => set('stock', event.target.value)}
                  required
                  className={inputClass(fields.stock)}
                />
              </Field>

              <Field label={dict.admin.form.category} error={fields.category}>
                <select
                  value={draft.category}
                  onChange={(event) => set('category', event.target.value as CategorySlug)}
                  className={inputClass()}
                >
                  {categories.map((category) => (
                    <option key={category.slug} value={category.slug}>
                      {category.name.fr}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={dict.admin.form.dimensions} error={fields.dimensions}>
                <input
                  value={draft.dimensions}
                  onChange={(event) => set('dimensions', event.target.value)}
                  required
                  placeholder="Ø 27 cm · h 2,5 cm"
                  className={inputClass(fields.dimensions)}
                />
              </Field>

              <Field label={dict.admin.form.materialFr} error={fields['material.fr']}>
                <input
                  value={draft.materialFr}
                  onChange={(event) => set('materialFr', event.target.value)}
                  required
                  className={inputClass(fields['material.fr'])}
                />
              </Field>
              <Field label={dict.admin.form.materialAr} error={fields['material.ar']}>
                <input
                  value={draft.materialAr}
                  onChange={(event) => set('materialAr', event.target.value)}
                  required
                  dir="rtl"
                  className={inputClass(fields['material.ar'])}
                />
              </Field>

              <Field label={dict.admin.form.image} error={fields.image} className="md:col-span-2">
                <input
                  value={draft.image}
                  onChange={(event) => set('image', event.target.value)}
                  required
                  dir="ltr"
                  placeholder="/images/assiette-terra.jpg"
                  className={inputClass(fields.image)}
                />
              </Field>

              <label className="flex items-center gap-2 text-sm md:col-span-2">
                <input
                  type="checkbox"
                  checked={draft.featured}
                  onChange={(event) => set('featured', event.target.checked)}
                  className="size-4 accent-[var(--ink)]"
                />
                {dict.admin.form.featured}
              </label>

              {error ? (
                <p role="alert" className="border-s-2 border-ink ps-3 text-sm md:col-span-2">
                  {error}
                </p>
              ) : null}

              <div className="mt-2 flex items-center justify-end gap-2 md:col-span-2">
                <Dialog.Close asChild>
                  <button
                    type="button"
                    className="inline-flex h-11 items-center rounded-full border border-line px-5 text-sm transition-colors hover:border-ink"
                  >
                    {dict.admin.cancel}
                  </button>
                </Dialog.Close>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-11 items-center rounded-full bg-ink px-6 text-sm font-medium text-canvas transition-opacity hover:opacity-85 disabled:opacity-60"
                >
                  {saving ? dict.admin.saving : dict.admin.save}
                </button>
              </div>
            </form>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function inputClass(error?: string): string {
  return cn(
    'mt-2 w-full border bg-canvas px-3 py-2.5 text-sm text-ink focus:outline-none',
    error ? 'border-red-600' : 'border-line focus:border-ink',
  )
}

function Field({
  label,
  error,
  children,
  className,
}: {
  label: string
  error?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <label className={cn('block', className)}>
      <span className="label">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-[0.68rem] text-red-600">{error}</span> : null}
    </label>
  )
}
