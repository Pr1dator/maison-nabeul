import { whatsappOrderMessage, type Product } from '@shared/catalogue'
import type { Lang } from './i18n'

/** Fictional contact details: placeholder number, `*.example` mail. */
export const WHATSAPP_NUMBER = '21600000000'

function waLink(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export function whatsappLink(lang: Lang): string {
  return waLink(
    lang === 'ar'
      ? 'مرحبا ميزون نابل، أريد معلومات عن قطعكم.'
      : 'Bonjour Maison Nabeul, je voudrais des informations sur vos pièces.',
  )
}

export function productOrderLink(product: Product, lang: Lang): string {
  return waLink(whatsappOrderMessage(product, lang))
}

/** OpenStreetMap embed around rue Sidi Ali Azzouz, Nabeul. No key needed. */
export const MAPS_EMBED =
  'https://www.openstreetmap.org/export/embed.html?bbox=10.7240%2C36.4430%2C10.7500%2C36.4600&layer=mapnik&marker=36.4513%2C10.7357'
