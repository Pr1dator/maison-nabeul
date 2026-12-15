import { z } from 'zod'

/** Shared between the API and the browser: one shape, one validation. */

export type LocalizedText = { fr: string; ar: string }

export const CATEGORY_SLUGS = ['vaisselle', 'decoration', 'luminaires', 'mobilier'] as const
export type CategorySlug = (typeof CATEGORY_SLUGS)[number]

export type Category = {
  slug: CategorySlug
  name: LocalizedText
  blurb: LocalizedText
}

export const categories: Category[] = [
  {
    slug: 'vaisselle',
    name: { fr: 'Vaisselle', ar: 'أواني المائدة' },
    blurb: {
      fr: 'Assiettes, bols et plats tournés à la main, émaillés un par un.',
      ar: 'أطباق وزلفات وأواني تقديم مشغولة باليد، مطلية واحدة واحدة.',
    },
  },
  {
    slug: 'decoration',
    name: { fr: 'Décoration', ar: 'ديكور' },
    blurb: {
      fr: 'Vases, jarres et brûleurs d’encens pour les pièces où l’on s’assoit.',
      ar: 'مزهريات ومرطبانات ومباخر للغرف التي نجلس فيها.',
    },
  },
  {
    slug: 'luminaires',
    name: { fr: 'Luminaires', ar: 'إضاءة' },
    blurb: {
      fr: 'Lumière chaude à travers un grès mince, montée sur lin brut.',
      ar: 'ضوء دافئ عبر فخار رقيق، على كتان خام.',
    },
  },
  {
    slug: 'mobilier',
    name: { fr: 'Petit mobilier', ar: 'أثاث صغير' },
    blurb: {
      fr: 'Tables et tabourets de hammam, céramique épaisse et bois d’olivier.',
      ar: 'طاولات وكراسي حمّام من فخار سميك وخشب زيتون.',
    },
  },
]

const text = (max: number) => z.string().trim().min(1).max(max)
const localized = (max: number) => z.object({ fr: text(max), ar: text(max) })

export const productInputSchema = z.object({
  name: localized(90),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug')
    .min(2)
    .max(80)
    .optional(),
  description: localized(1200),
  price: z.coerce.number().min(1, 'price').max(100000, 'price'),
  category: z.enum(CATEGORY_SLUGS),
  material: localized(90),
  dimensions: text(60),
  stock: z.coerce.number().int().min(0).max(9999),
  image: z.string().trim().min(1).max(400),
  featured: z.boolean().default(false),
})

export type ProductInput = z.infer<typeof productInputSchema>

export type Product = {
  id: string
  slug: string
  name: LocalizedText
  description: LocalizedText
  price: number
  category: CategorySlug
  material: LocalizedText
  dimensions: string
  stock: number
  image: string
  featured: boolean
  createdAt: string
}

export type SortKey = 'recent' | 'price-asc' | 'price-desc' | 'name'

export type ProductQuery = {
  q?: string
  category?: CategorySlug | 'tous'
  sort?: SortKey
  maxPrice?: number
  inStock?: boolean
  page?: number
  limit?: number
}

export type ProductListResult = {
  items: Product[]
  total: number
  page: number
  limit: number
  pages: number
}

export type CategoryCount = { slug: CategorySlug; count: number }

export type CatalogueStats = {
  total: number
  inStock: number
  categories: CategoryCount[]
  priceMin: number
  priceMax: number
}

const base = new Date('2026-11-02T09:00:00.000Z').getTime()
const day = 86_400_000

function product(index: number, data: Omit<Product, 'id' | 'createdAt'>): Product {
  return {
    id: `p-${String(index).padStart(2, '0')}`,
    createdAt: new Date(base + (24 - index) * day).toISOString(),
    ...data,
  }
}

export const seedProducts: Product[] = [
  product(1, {
    slug: 'assiette-terra',
    name: { fr: 'Assiette Terra', ar: 'طبق ترّا' },
    description: {
      fr: 'Assiette plate en grès, émail crème tacheté et bord laissé brut. Passe au four et au lave-vaisselle. Chaque pièce sort du tour avec un bord légèrement différent.',
      ar: 'طبق مسطح من الفخار، بطلاء كريمي منقّط وحافة غير مطلية. يصلح للفرن وغسالة الأواني. كل قطعة تخرج من الدولاب بحافة مختلفة قليلا.',
    },
    price: 38,
    category: 'vaisselle',
    material: { fr: 'Grès émaillé', ar: 'فخار مطلي' },
    dimensions: 'Ø 27 cm · h 2,5 cm',
    stock: 18,
    image: '/images/assiette-terra.jpg',
    featured: true,
  }),
  product(2, {
    slug: 'assiette-terra-jeu-de-4',
    name: { fr: 'Assiette Terra, jeu de 4', ar: 'طبق ترّا، مجموعة من 4' },
    description: {
      fr: 'Quatre assiettes plates choisies dans la même cuisson, donc dans le même ton. Livrées dans un carton à calage en paille.',
      ar: 'أربعة أطباق مسطحة من نفس الحرق، لذلك من نفس الدرجة. تصل في علبة مع حشو من القش.',
    },
    price: 132,
    category: 'vaisselle',
    material: { fr: 'Grès émaillé', ar: 'فخار مطلي' },
    dimensions: '4 × Ø 27 cm',
    stock: 7,
    image: '/images/assiette-terra.jpg',
    featured: false,
  }),
  product(3, {
    slug: 'bol-nabeul',
    name: { fr: 'Bol Nabeul', ar: 'زلافة نابل' },
    description: {
      fr: 'Bol à petit-déjeuner, paroi épaisse qui garde le café chaud. Émail vert olive à l’extérieur, crème à l’intérieur.',
      ar: 'زلافة فطور، بجدار سميك يحفظ حرارة القهوة. طلاء زيتوني من الخارج وكريمي من الداخل.',
    },
    price: 26,
    category: 'vaisselle',
    material: { fr: 'Grès tourné', ar: 'فخار مشغول' },
    dimensions: 'Ø 14 cm · h 7 cm',
    stock: 32,
    image: '/images/bol-nabeul.jpg',
    featured: true,
  }),
  product(4, {
    slug: 'bol-nabeul-jeu-de-4',
    name: { fr: 'Bol Nabeul, jeu de 4', ar: 'زلافة نابل، مجموعة من 4' },
    description: {
      fr: 'Quatre bols empilés, un seul ton d’émail. Pour une famille ou pour offrir.',
      ar: 'أربع زلافات متراكبة، بدرجة واحدة من الطلاء. للعائلة أو للإهداء.',
    },
    price: 92,
    category: 'vaisselle',
    material: { fr: 'Grès tourné', ar: 'فخار مشغول' },
    dimensions: '4 × Ø 14 cm',
    stock: 9,
    image: '/images/bol-nabeul.jpg',
    featured: false,
  }),
  product(5, {
    slug: 'tasse-kahwa',
    name: { fr: 'Tasse Kahwa', ar: 'فنجان قهوة' },
    description: {
      fr: 'Petite tasse à café sans anse, comme on sert l’arabe à Nabeul. Le fond non émaillé garde le geste du tourneur.',
      ar: 'فنجان صغير بدون مقبض، كما تُقدَّم القهوة العربية في نابل. القاعدة غير المطلية تحفظ أثر يد الحرفي.',
    },
    price: 24,
    category: 'vaisselle',
    material: { fr: 'Grès émaillé', ar: 'فخار مطلي' },
    dimensions: 'Ø 6 cm · h 6,5 cm',
    stock: 40,
    image: '/images/tasse-kahwa.jpg',
    featured: false,
  }),
  product(6, {
    slug: 'duo-kahwa',
    name: { fr: 'Duo Kahwa', ar: 'ثنائي قهوة' },
    description: {
      fr: 'Deux tasses et une petite assiette à dattes. La table du café, complète.',
      ar: 'فنجانان وطبق صغير للتمر. طاولة قهوة كاملة.',
    },
    price: 44,
    category: 'vaisselle',
    material: { fr: 'Grès émaillé', ar: 'فخار مطلي' },
    dimensions: '2 × Ø 6 cm + Ø 16 cm',
    stock: 14,
    image: '/images/tasse-kahwa.jpg',
    featured: false,
  }),
  product(7, {
    slug: 'plat-de-service-zitouna',
    name: { fr: 'Plat de service Zitouna', ar: 'صحن تقديم زيتونة' },
    description: {
      fr: 'Grand plat creux pour le couscous du vendredi. Émail gris-vert, cuisson lente pour éviter les tensions dans l’argile.',
      ar: 'صحن عميق كبير لكسكسي الجمعة. طلاء أخضر رمادي وحرق بطيء لتجنّب تشقّق الطين.',
    },
    price: 78,
    category: 'vaisselle',
    material: { fr: 'Grès émaillé', ar: 'فخار مطلي' },
    dimensions: 'Ø 34 cm · h 6 cm',
    stock: 6,
    image: '/images/plat-zitouna.jpg',
    featured: true,
  }),
  product(8, {
    slug: 'plat-a-tajine-zitouna',
    name: { fr: 'Plat à tajine Zitouna', ar: 'طبق طاجين زيتونة' },
    description: {
      fr: 'Plat creux à couvercle conique, prévu pour le feu doux et la table. Passe au four jusqu’à 220 °C.',
      ar: 'طبق عميق بغطاء مخروطي، للنار الهادئة والمائدة. يصلح للفرن حتى 220 درجة.',
    },
    price: 96,
    category: 'vaisselle',
    material: { fr: 'Grès émaillé', ar: 'فخار مطلي' },
    dimensions: 'Ø 28 cm · h 18 cm',
    stock: 4,
    image: '/images/plat-zitouna.jpg',
    featured: false,
  }),
  product(9, {
    slug: 'vase-olive-grand',
    name: { fr: 'Vase Olive, grand', ar: 'مزهرية زيتون، كبيرة' },
    description: {
      fr: 'Vase à long col, tourné en deux fois. Le volume est calculé pour tenir une branche d’olivier sans support.',
      ar: 'مزهرية بعنق طويل، مشغولة على مرحلتين. الحجم مدروس لتحمل غصن زيتون دون سند.',
    },
    price: 148,
    category: 'decoration',
    material: { fr: 'Grès brut', ar: 'فخار خام' },
    dimensions: 'Ø 18 cm · h 42 cm',
    stock: 5,
    image: '/images/vase-olive.jpg',
    featured: true,
  }),
  product(10, {
    slug: 'vase-olive-petit',
    name: { fr: 'Vase Olive, petit', ar: 'مزهرية زيتون، صغيرة' },
    description: {
      fr: 'La même main, plus courte: parfaite pour une seule fleur séchée sur un rebord de fenêtre.',
      ar: 'نفس اليد، لكن أقصر: مناسبة لزهرة جافة واحدة على حافة النافذة.',
    },
    price: 86,
    category: 'decoration',
    material: { fr: 'Grès brut', ar: 'فخار خام' },
    dimensions: 'Ø 11 cm · h 24 cm',
    stock: 11,
    image: '/images/vase-olive.jpg',
    featured: false,
  }),
  product(11, {
    slug: 'vase-safran',
    name: { fr: 'Vase Safran', ar: 'مزهرية زعفران' },
    description: {
      fr: 'Vase rond à épaule haute, émail jaune safran obtenu sans oxyde de plomb. Une pièce qui prend la lumière du matin.',
      ar: 'مزهرية مستديرة بكتف عال، بطلاء زعفراني بدون أكسيد الرصاص. قطعة تلتقط ضوء الصباح.',
    },
    price: 112,
    category: 'decoration',
    material: { fr: 'Grès émaillé', ar: 'فخار مطلي' },
    dimensions: 'Ø 16 cm · h 28 cm',
    stock: 8,
    image: '/images/vase-safran.jpg',
    featured: false,
  }),
  product(12, {
    slug: 'bouteille-safran',
    name: { fr: 'Bouteille Safran', ar: 'قارورة زعفران' },
    description: {
      fr: 'Bouteille à eau pour la table, bouchon en liège. Se porte d’une main, même pleine.',
      ar: 'قارورة ماء للمائدة بسدادة فلين. تُحمل بيد واحدة حتى وهي ممتلئة.',
    },
    price: 74,
    category: 'decoration',
    material: { fr: 'Grès émaillé', ar: 'فخار مطلي' },
    dimensions: 'Ø 9 cm · h 26 cm · 75 cl',
    stock: 12,
    image: '/images/vase-safran.jpg',
    featured: false,
  }),
  product(13, {
    slug: 'jarre-a-epices',
    name: { fr: 'Jarre à épices', ar: 'مرطبان توابل' },
    description: {
      fr: 'Petite jarre à couvercle, joint en silicone. Pour le carvi, le coriandre et le tabil, à portée de main.',
      ar: 'مرطبان صغير بغطاء وحلقة سيليكون. للكراوية والكزبرة والتبل، في متناول اليد.',
    },
    price: 58,
    category: 'decoration',
    material: { fr: 'Grès émaillé', ar: 'فخار مطلي' },
    dimensions: 'Ø 10 cm · h 12 cm',
    stock: 20,
    image: '/images/jarre-epices.jpg',
    featured: false,
  }),
  product(14, {
    slug: 'jarre-a-huile',
    name: { fr: 'Jarre à huile', ar: 'مرطبان زيت' },
    description: {
      fr: 'Cruche à huile d’un litre, bec verseur moulé à la main. L’émail intérieur empêche l’huile de marquer l’argile.',
      ar: 'جرة زيت بسعة لتر، بفوهة مصبوبة يدويا. الطلاء الداخلي يمنع الزيت من تشريب الطين.',
    },
    price: 68,
    category: 'decoration',
    material: { fr: 'Grès émaillé', ar: 'فخار مطلي' },
    dimensions: 'Ø 11 cm · h 20 cm · 1 L',
    stock: 15,
    image: '/images/jarre-epices.jpg',
    featured: false,
  }),
  product(15, {
    slug: 'bruleur-encens-bkhour',
    name: { fr: 'Brûleur d’encens Bkhour', ar: 'مبخرة بخور' },
    description: {
      fr: 'Brûleur sur pied pour le bkhour et le bois de oud. La coupelle se retire pour être vidée et lavée.',
      ar: 'مبخرة على قاعدة للبخور وعود، الكأس يُفكّ للتفريغ والغسل.',
    },
    price: 46,
    category: 'decoration',
    material: { fr: 'Grès émaillé', ar: 'فخار مطلي' },
    dimensions: 'Ø 9 cm · h 14 cm',
    stock: 22,
    image: '/images/bruleur-bkhour.jpg',
    featured: false,
  }),
  product(16, {
    slug: 'coupelle-bkhour',
    name: { fr: 'Coupelle Bkhour', ar: 'صحن بخور' },
    description: {
      fr: 'Coupelle basse qui va au four et au lave-vaisselle. Sert aussi de vide-poche à l’entrée.',
      ar: 'صحن منخفض يصلح للفرن وغسالة الأواني. يستعمل أيضا كصحن مفاتيح عند المدخل.',
    },
    price: 32,
    category: 'decoration',
    material: { fr: 'Grès émaillé', ar: 'فخار مطلي' },
    dimensions: 'Ø 13 cm · h 4 cm',
    stock: 26,
    image: '/images/bruleur-bkhour.jpg',
    featured: false,
  }),
  product(17, {
    slug: 'lampe-de-table-pierre',
    name: { fr: 'Lampe de table Pierre', ar: 'مصباح طاولة حجر' },
    description: {
      fr: 'Pied en grès texturé et abat-jour en lin brut. Interrupteur sur le cordon, douille E27, ampoule non fournie.',
      ar: 'قاعدة من فخار منقّش وغطاء من كتان خام. مفتاح على السلك، مقبس E27، المصباح غير مرفق.',
    },
    price: 210,
    category: 'luminaires',
    material: { fr: 'Grès et lin', ar: 'فخار وكتان' },
    dimensions: 'Ø 26 cm · h 48 cm',
    stock: 6,
    image: '/images/lampe-pierre.jpg',
    featured: true,
  }),
  product(18, {
    slug: 'lampe-de-chevet-pierre',
    name: { fr: 'Lampe de chevet Pierre', ar: 'مصباح سرير حجر' },
    description: {
      fr: 'Version courte de la lampe Pierre, pour une table de nuit. Même grès, même lumière chaude.',
      ar: 'نسخة قصيرة من مصباح حجر، لطاولة السرير. نفس الفخار ونفس الضوء الدافئ.',
    },
    price: 168,
    category: 'luminaires',
    material: { fr: 'Grès et lin', ar: 'فخار وكتان' },
    dimensions: 'Ø 20 cm · h 34 cm',
    stock: 9,
    image: '/images/lampe-pierre.jpg',
    featured: false,
  }),
  product(19, {
    slug: 'suspension-lune',
    name: { fr: 'Suspension Lune', ar: 'مصباح معلّق قمر' },
    description: {
      fr: 'Suspension en grès fin, câble textile de 1,5 m. La lumière traverse la paroi et marque la table en dessous.',
      ar: 'مصباح معلّق من فخار رقيق، بسلك قماشي 1,5 متر. الضوء يعبر الجدار ويترك أثرا على الطاولة تحته.',
    },
    price: 245,
    category: 'luminaires',
    material: { fr: 'Grès translucide', ar: 'فخار شفاف' },
    dimensions: 'Ø 30 cm · h 22 cm · câble 1,5 m',
    stock: 4,
    image: '/images/suspension-lune.jpg',
    featured: true,
  }),
  product(20, {
    slug: 'suspension-lune-duo',
    name: { fr: 'Suspension Lune, duo', ar: 'مصباح معلّق قمر، ثنائي' },
    description: {
      fr: 'Deux suspensions de tailles différentes sur une même rosace, pour un îlot de cuisine ou un escalier.',
      ar: 'مصباحان معلّقان بحجمين مختلفين على قاعدة واحدة، لجزيرة مطبخ أو سلّم.',
    },
    price: 430,
    category: 'luminaires',
    material: { fr: 'Grès translucide', ar: 'فخار شفاف' },
    dimensions: 'Ø 30 et 22 cm · câbles 1,5 m',
    stock: 2,
    image: '/images/suspension-lune.jpg',
    featured: false,
  }),
  product(21, {
    slug: 'table-basse-carthage',
    name: { fr: 'Table basse Carthage', ar: 'طاولة منخفضة قرطاج' },
    description: {
      fr: 'Plateau en grès épais posé sur trois pieds en bois d’olivier. Le plateau se démonte pour le transport.',
      ar: 'سطح من فخار سميك على ثلاثة أرجل من خشب الزيتون. السطح يُفكّ للنقل.',
    },
    price: 480,
    category: 'mobilier',
    material: { fr: 'Grès et bois d’olivier', ar: 'فخار وخشب زيتون' },
    dimensions: 'Ø 60 cm · h 34 cm',
    stock: 3,
    image: '/images/table-carthage.jpg',
    featured: true,
  }),
  product(22, {
    slug: 'gueridon-carthage',
    name: { fr: 'Guéridon Carthage', ar: 'طاولة جانبية قرطاج' },
    description: {
      fr: 'Petite table d’appoint pour un fauteuil ou un lit. Même plateau, pieds plus hauts et plus fins.',
      ar: 'طاولة جانبية صغيرة لكرسي أو سرير. نفس السطح بأرجل أطول وأدق.',
    },
    price: 320,
    category: 'mobilier',
    material: { fr: 'Grès et bois d’olivier', ar: 'فخار وخشب زيتون' },
    dimensions: 'Ø 42 cm · h 52 cm',
    stock: 4,
    image: '/images/table-carthage.jpg',
    featured: false,
  }),
  product(23, {
    slug: 'tabouret-hammam',
    name: { fr: 'Tabouret Hammam', ar: 'كرسي حمّام' },
    description: {
      fr: 'Tabouret en grès plein, cuit à 1280 °C. Il reste dehors toute l’année, au jardin comme au hammam.',
      ar: 'كرسي من فخار صلب، محروق على 1280 درجة. يبقى في الخارج طول السنة، في الحديقة أو الحمّام.',
    },
    price: 190,
    category: 'mobilier',
    material: { fr: 'Grès plein', ar: 'فخار صلب' },
    dimensions: 'Ø 32 cm · h 45 cm',
    stock: 8,
    image: '/images/tabouret-hammam.jpg',
    featured: false,
  }),
  product(24, {
    slug: 'tabouret-hammam-paire',
    name: { fr: 'Tabouret Hammam, paire', ar: 'كرسي حمّام، زوج' },
    description: {
      fr: 'Deux tabourets de la même cuisson, pour une table basse ou un coin de terrasse.',
      ar: 'كرسيان من نفس الحرق، لطاولة منخفضة أو زاوية شرفة.',
    },
    price: 350,
    category: 'mobilier',
    material: { fr: 'Grès plein', ar: 'فخار صلب' },
    dimensions: '2 × Ø 32 cm · h 45 cm',
    stock: 5,
    image: '/images/tabouret-hammam.jpg',
    featured: false,
  }),
]

export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

export function formatPrice(price: number, lang: 'fr' | 'ar' = 'fr'): string {
  const value = new Intl.NumberFormat(lang === 'ar' ? 'ar-TN' : 'fr-TN', {
    maximumFractionDigits: 0,
  }).format(price)
  return lang === 'ar' ? `${value} د.ت` : `${value} TND`
}

export const whatsappOrderMessage = (product: Product, lang: 'fr' | 'ar'): string =>
  lang === 'ar'
    ? `مرحبا ميزون نابل، أريد طلب: ${product.name.ar} (${product.dimensions}) بسعر ${formatPrice(product.price, 'ar')}. هل هو متوفر؟`
    : `Bonjour Maison Nabeul, je souhaite commander : ${product.name.fr} (${product.dimensions}), à ${formatPrice(product.price, 'fr')}. Est-il disponible ?`
