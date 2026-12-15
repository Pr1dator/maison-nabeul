import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type Lang = 'fr' | 'ar'

const STORAGE_KEY = 'maison-nabeul.lang'

const fr = {
  brand: 'Maison Nabeul',
  tagline: 'Céramique utilitaire · Nabeul',
  nav: {
    home: 'Accueil',
    shop: 'Boutique',
    atelier: 'L’atelier',
    admin: 'Espace admin',
    menu: 'Menu',
    close: 'Fermer',
  },
  actions: {
    seeAll: 'Voir toute la collection',
    whatsapp: 'Commander sur WhatsApp',
    visitAtelier: 'Visiter l’atelier',
    back: 'Retour à la collection',
    retry: 'Réessayer',
    reset: 'Tout effacer',
    next: 'Page suivante',
    prev: 'Page précédente',
  },
  hero: {
    eyebrow: 'Nabeul, Tunisie · depuis 1974',
    lines: ['La terre', 'qui passe', 'à table.'],
    intro:
      'Assiettes, bols, vases et luminaires en grès. Tournés à la main dans un atelier de quatre personnes, émaillés un par un, cuits une fois par semaine.',
    note: 'Pièces uniques, petites séries, livraison en 48 h.',
    scroll: 'Descendre',
  },
  marquee: [
    'Grès émaillé',
    'Tourné main',
    'Nabeul',
    'Petites séries',
    'Livraison 48 h',
    'Depuis 1974',
  ],
  featured: {
    eyebrow: 'Sortie du four',
    title: 'Nouvelles pièces',
    intro: 'Sept pièces choisies dans la dernière cuisson. Chaque exemplaire garde la trace du tour.',
  },
  families: {
    eyebrow: 'La collection',
    title: 'Quatre familles',
    intro: 'Tout ce que l’atelier produit, rangé par usage. Les prix sont en dinars tunisiens.',
    count: 'pièces',
  },
  atelier: {
    eyebrow: 'L’atelier',
    title: 'Quatre paires de mains, un seul four',
    body: 'L’argile vient de Soliman, à vingt kilomètres. Les émaux sont préparés sur place à partir de cendres d’olivier et d’oxyde de fer. Rien n’est sous-traité: le tour, l’émaillage et la cuisson se font dans la même cour.',
    stats: [
      { value: '1974', label: 'première cuisson' },
      { value: '4', label: 'céramistes' },
      { value: '1280', label: 'degrés, cuisson lente' },
    ],
    cta: 'Voir la collection',
  },
  shop: {
    eyebrow: 'Boutique',
    title: 'La collection',
    intro: 'Toutes les pièces disponibles aujourd’hui. Filtrez par famille, par prix, ou cherchez un nom.',
    search: 'Chercher une pièce, une matière…',
    sortLabel: 'Trier',
    sort: {
      recent: 'Nouveautés',
      'price-asc': 'Prix croissant',
      'price-desc': 'Prix décroissant',
      name: 'Nom, A à Z',
    },
    filters: {
      title: 'Filtres',
      category: 'Famille',
      all: 'Toutes',
      maxPrice: 'Prix maximum',
      inStock: 'En stock seulement',
      open: 'Filtres',
      close: 'Fermer les filtres',
    },
    results: '{n} pièces',
    resultsOne: '1 pièce',
    empty: 'Aucune pièce ne correspond',
    emptyBody: 'Élargissez le prix, changez de famille, ou effacez la recherche.',
    loading: 'Chargement de la collection…',
    error: 'La collection n’a pas pu se charger.',
    errorBody: 'Vérifiez votre connexion, puis réessayez.',
    page: 'Page {page} sur {pages}',
  },
  product: {
    stock: 'En stock ({n})',
    lowStock: 'Plus que {n} pièces',
    outOfStock: 'Épuisé — réapprovisionnement en cours',
    material: 'Matière',
    dimensions: 'Dimensions',
    reference: 'Référence',
    delivery: 'Livraison',
    deliveryBody: 'Tunis, La Marsa, Sousse et Nabeul sous 48 h. Reste de la Tunisie en 3 à 5 jours. Emballage en paille.',
    handmade: 'Pièce tournée et émaillée à la main. De légères différences de ton sont normales.',
    order: 'Commander sur WhatsApp',
    orderNote: 'Le message part déjà rempli avec le nom et le prix de la pièce.',
    back: 'La collection',
    related: 'Dans la même famille',
    loading: 'Chargement de la pièce…',
    error: 'Cette pièce n’a pas pu se charger.',
    missing: 'Cette pièce n’existe pas ou n’est plus au catalogue.',
    notFound: 'Pièce introuvable',
  },
  admin: {
    eyebrow: 'Espace admin',
    title: 'Le catalogue, côté atelier',
    intro: 'Connectez-vous pour ajouter une pièce, changer un prix ou retirer un article épuisé.',
    password: 'Mot de passe',
    signIn: 'Se connecter',
    signOut: 'Se déconnecter',
    wrongPassword: 'Mot de passe incorrect.',
    demo: 'Mot de passe de démonstration : atelier-2026',
    ephemeral:
      'Mode mémoire : aucune base de données n’est branchée, donc les changements disparaissent au redémarrage du serveur.',
    database: 'Base de données branchée.',
    new: 'Nouvelle pièce',
    edit: 'Modifier',
    delete: 'Supprimer',
    cancel: 'Annuler',
    save: 'Enregistrer',
    saving: 'Enregistrement…',
    table: {
      name: 'Pièce',
      category: 'Famille',
      price: 'Prix',
      stock: 'Stock',
      actions: 'Actions',
    },
    form: {
      titleCreate: 'Ajouter une pièce',
      titleEdit: 'Modifier la pièce',
      nameFr: 'Nom (français)',
      nameAr: 'Nom (arabe)',
      descriptionFr: 'Description (français)',
      descriptionAr: 'Description (arabe)',
      price: 'Prix en TND',
      category: 'Famille',
      materialFr: 'Matière (français)',
      materialAr: 'Matière (arabe)',
      dimensions: 'Dimensions',
      stock: 'Stock',
      image: 'Image (chemin ou URL)',
      featured: 'Mettre en avant sur l’accueil',
    },
    messages: {
      created: 'Pièce ajoutée.',
      updated: 'Pièce mise à jour.',
      deleted: 'Pièce supprimée.',
      confirmDelete: 'Supprimer cette pièce du catalogue ?',
      failed: 'L’enregistrement a échoué. Vérifiez les champs en rouge.',
      loading: 'Chargement du catalogue…',
      listError: 'Impossible de charger le catalogue.',
      empty: 'Aucune pièce pour le moment.',
    },
  },
  footer: {
    blurb:
      'Atelier de céramique utilitaire ouvert en 1974, à deux rues de la mer. Visite libre du mardi au samedi.',
    shopTitle: 'Boutique',
    infoTitle: 'Maison',
    contactTitle: 'Contact',
    address: '4, rue Sidi Ali Azzouz, 8000 Nabeul',
    hours: 'Mardi – samedi, 9 h – 18 h',
    rights: 'Site de démonstration. Maison Nabeul est une marque fictive.',
    credit: 'Site conçu et développé par Mohamed\u00a0Aziz\u00a0Masri',
  },
  ui: {
    loading: 'Chargement…',
    error: 'Une erreur est survenue.',
    themeLight: 'Passer en mode clair',
    themeDark: 'Passer en mode sombre',
    motionOn: 'Activer les animations',
    motionOff: 'Couper les animations',
    langSwitch: 'Arabe',
    currency: 'TND',
    skip: 'Aller au contenu',
  },
  notFound: {
    title: 'Cette page n’existe pas',
    body: 'Le lien est peut-être ancien, ou la pièce a quitté le catalogue.',
    cta: 'Revenir à l’accueil',
  },
}

const ar: Dictionary = {
  brand: 'ميزون نابل',
  tagline: 'فخار للاستعمال اليومي · نابل',
  nav: {
    home: 'الرئيسية',
    shop: 'المتجر',
    atelier: 'المشغل',
    admin: 'فضاء الإدارة',
    menu: 'القائمة',
    close: 'إغلاق',
  },
  actions: {
    seeAll: 'شاهد كل المجموعة',
    whatsapp: 'اطلب على واتساب',
    visitAtelier: 'زيارة المشغل',
    back: 'رجوع إلى المتجر',
    retry: 'إعادة المحاولة',
    reset: 'مسح الكل',
    next: 'الصفحة التالية',
    prev: 'الصفحة السابقة',
  },
  hero: {
    eyebrow: 'نابل، تونس · منذ 1974',
    lines: ['طين', 'يصل', 'إلى المائدة.'],
    intro:
      'أطباق وزلفات ومزهريات ومصابيح من الفخار. مشغولة باليد في مشغل من أربعة أشخاص، مطلية واحدة واحدة، وتُحرق مرة في الأسبوع.',
    note: 'قطع فريدة، دفعات صغيرة، توصيل في 48 ساعة.',
    scroll: 'انزل',
  },
  marquee: ['فخار مطلي', 'مشغول باليد', 'نابل', 'دفعات صغيرة', 'توصيل 48 ساعة', 'منذ 1974'],
  featured: {
    eyebrow: 'من الفرن',
    title: 'قطع جديدة',
    intro: 'سبع قطع من آخر حرق. كل واحدة تحفظ أثر الدولاب.',
  },
  families: {
    eyebrow: 'المجموعة',
    title: 'أربع عائلات',
    intro: 'كل ما ينتجه المشغل، مرتّب حسب الاستعمال. الأسعار بالدينار التونسي.',
    count: 'قطعة',
  },
  atelier: {
    eyebrow: 'المشغل',
    title: 'أربعة أزواج من الأيدي، وفرن واحد',
    body: 'الطين يأتي من سليمان، على عشرين كيلومترا. الطلاءات تُحضَّر هنا من رماد الزيتون وأكسيد الحديد. لا شيء يُنجز خارج المشغل: الدولاب والطلاء والحرق في نفس الساحة.',
    stats: [
      { value: '1974', label: 'أول حرق' },
      { value: '4', label: 'حرفيين' },
      { value: '1280', label: 'درجة، حرق بطيء' },
    ],
    cta: 'شاهد المجموعة',
  },
  shop: {
    eyebrow: 'المتجر',
    title: 'المجموعة',
    intro: 'كل القطع المتوفرة اليوم. رتّب حسب العائلة أو السعر، أو ابحث بالاسم.',
    search: 'ابحث عن قطعة أو مادة…',
    sortLabel: 'ترتيب',
    sort: {
      recent: 'الأحدث',
      'price-asc': 'السعر: من الأقل',
      'price-desc': 'السعر: من الأعلى',
      name: 'الاسم، أ إلى ي',
    },
    filters: {
      title: 'تصفية',
      category: 'العائلة',
      all: 'الكل',
      maxPrice: 'أقصى سعر',
      inStock: 'المتوفر فقط',
      open: 'تصفية',
      close: 'إغلاق التصفية',
    },
    results: '{n} قطعة',
    resultsOne: 'قطعة واحدة',
    empty: 'لا توجد قطعة مطابقة',
    emptyBody: 'ارفع حد السعر، غيّر العائلة، أو امسح البحث.',
    loading: 'جار تحميل المجموعة…',
    error: 'تعذّر تحميل المجموعة.',
    errorBody: 'تحقق من اتصالك ثم أعد المحاولة.',
    page: 'صفحة {page} من {pages}',
  },
  product: {
    stock: 'متوفر ({n})',
    lowStock: 'بقي {n} فقط',
    outOfStock: 'نفدت الكمية — إعادة التزويد قريبا',
    material: 'المادة',
    dimensions: 'المقاسات',
    reference: 'المرجع',
    delivery: 'التوصيل',
    deliveryBody: 'تونس، المرسى، سوسة ونابل في 48 ساعة. بقية البلاد من 3 إلى 5 أيام. التغليف بالقش.',
    handmade: 'قطعة مشغولة ومطلية باليد. الاختلاف البسيط في الدرجة طبيعي.',
    order: 'اطلب على واتساب',
    orderNote: 'الرسالة تخرج جاهزة باسم القطعة وسعرها.',
    back: 'المجموعة',
    related: 'من نفس العائلة',
    loading: 'جار تحميل القطعة…',
    error: 'تعذّر تحميل هذه القطعة.',
    missing: 'هذه القطعة غير موجودة أو خرجت من المتجر.',
    notFound: 'القطعة غير موجودة',
  },
  admin: {
    eyebrow: 'فضاء الإدارة',
    title: 'المتجر من جهة المشغل',
    intro: 'سجّل الدخول لإضافة قطعة، أو تغيير سعر، أو حذف قطعة نفدت.',
    password: 'كلمة المرور',
    signIn: 'دخول',
    signOut: 'خروج',
    wrongPassword: 'كلمة المرور غير صحيحة.',
    demo: 'كلمة مرور العرض: atelier-2026',
    ephemeral: 'وضع الذاكرة: لا توجد قاعدة بيانات، لذلك تضيع التغييرات عند إعادة تشغيل الخادم.',
    database: 'قاعدة البيانات موصولة.',
    new: 'قطعة جديدة',
    edit: 'تعديل',
    delete: 'حذف',
    cancel: 'إلغاء',
    save: 'حفظ',
    saving: 'جار الحفظ…',
    table: {
      name: 'القطعة',
      category: 'العائلة',
      price: 'السعر',
      stock: 'المخزون',
      actions: 'إجراءات',
    },
    form: {
      titleCreate: 'إضافة قطعة',
      titleEdit: 'تعديل القطعة',
      nameFr: 'الاسم (فرنسي)',
      nameAr: 'الاسم (عربي)',
      descriptionFr: 'الوصف (فرنسي)',
      descriptionAr: 'الوصف (عربي)',
      price: 'السعر بالدينار',
      category: 'العائلة',
      materialFr: 'المادة (فرنسي)',
      materialAr: 'المادة (عربي)',
      dimensions: 'المقاسات',
      stock: 'المخزون',
      image: 'الصورة (مسار أو رابط)',
      featured: 'إبراز في الصفحة الرئيسية',
    },
    messages: {
      created: 'تمت إضافة القطعة.',
      updated: 'تم تحديث القطعة.',
      deleted: 'تم حذف القطعة.',
      confirmDelete: 'حذف هذه القطعة من المتجر؟',
      failed: 'فشل الحفظ. تحقق من الحقول الحمراء.',
      loading: 'جار تحميل المتجر…',
      listError: 'تعذّر تحميل المتجر.',
      empty: 'لا توجد قطع حاليا.',
    },
  },
  footer: {
    blurb: 'مشغل فخار للاستعمال اليومي، مفتوح منذ 1974 على بعد زقاقين من البحر. الزيارة مفتوحة من الثلاثاء إلى السبت.',
    shopTitle: 'المتجر',
    infoTitle: 'الدار',
    contactTitle: 'اتصال',
    address: '4، نهج سيدي علي عزوز، 8000 نابل',
    hours: 'الثلاثاء – السبت، 9 – 18',
    rights: 'موقع للعرض. ميزون نابل علامة خيالية.',
    credit: 'تصميم وتطوير الموقع: Mohamed\u00a0Aziz\u00a0Masri',
  },
  ui: {
    loading: 'جار التحميل…',
    error: 'حدث خطأ.',
    themeLight: 'التبديل إلى الوضع الفاتح',
    themeDark: 'التبديل إلى الوضع الداكن',
    motionOn: 'تشغيل الحركة',
    motionOff: 'إيقاف الحركة',
    langSwitch: 'الفرنسية',
    currency: 'د.ت',
    skip: 'انتقل إلى المحتوى',
  },
  notFound: {
    title: 'هذه الصفحة غير موجودة',
    body: 'قد يكون الرابط قديما، أو خرجت القطعة من المتجر.',
    cta: 'العودة إلى الرئيسية',
  },
}

export type Dictionary = typeof fr

const dictionaries: Record<Lang, Dictionary> = { fr, ar }

type LanguageContextValue = {
  lang: Lang
  dir: 'ltr' | 'rtl'
  dict: Dictionary
  setLang: (next: Lang) => void
  toggleLang: () => void
  pick: <T>(value: { fr: T; ar: T }) => T
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

function readLang(): Lang {
  if (typeof window === 'undefined') return 'fr'
  const stored = window.localStorage.getItem(STORAGE_KEY)
  return stored === 'ar' ? 'ar' : 'fr'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readLang)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    window.localStorage.setItem(STORAGE_KEY, lang)
  }, [lang])

  const value: LanguageContextValue = {
    lang,
    dir: lang === 'ar' ? 'rtl' : 'ltr',
    dict: dictionaries[lang],
    setLang: setLangState,
    toggleLang: () => setLangState((current) => (current === 'fr' ? 'ar' : 'fr')),
    pick: (text) => text[lang],
  }

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLang(): LanguageContextValue {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLang must be used inside LanguageProvider')
  }
  return context
}

/** Fills "{n}" and "{page}" style placeholders. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  )
}
