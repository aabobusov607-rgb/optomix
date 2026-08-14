/**
 * OPTOMIX.KG × MOND — Catalog Database & Config
 * Wholesale footwear from Kyrgyzstan
 */

const CURRENCY_RATES = {
  KGS: { symbol: 'сом', rate: 1, label: 'KGS (сом)' },
  RUB: { symbol: '₽', rate: 1.05, label: 'RUB (₽)' },
  USD: { symbol: '$', rate: 0.0115, label: 'USD ($)' }
};

let currentCurrency = 'KGS';

const PRODUCTS_DATA = [
  {
    id: 'mond-apex-01',
    article: 'MND-APX-01',
    name: 'MOND APEX-01 MATTE BLACK',
    brand: 'MOND',
    isBrandFounder: true,
    category: 'sneakers',
    categoryName: 'Кроссовки',
    badge: 'ФЛАГМАН MOND',
    isHit: true,
    isNew: true,
    season: 'Всесезон',
    pricePairKGS: 1950,
    pairsPerBox: 8,
    sizeRun: [
      { size: 39, qty: 1 },
      { size: 40, qty: 2 },
      { size: 41, qty: 2 },
      { size: 42, qty: 2 },
      { size: 43, qty: 1 }
    ],
    suggestedRetailKGS: 4400,
    colors: [
      { name: 'Matte Black / Emerald', code: '#080B09', secondary: '#00A85A' },
      { name: 'Graphite / Chalk', code: '#1E2420', secondary: '#F3F1E9' }
    ],
    materials: 'Премиальная кожа Nappa, дышащий текстиль Cordura, амортизирующая подошва EVA Grip',
    origin: 'Бишкек, Кыргызстан (Собственная линия MOND)',
    image: 'assets/images/hero_shoe.jpg',
    imageAlt: 'assets/images/cat_sneakers.jpg',
    description: 'Флагманская модель MOND, созданная дизайн-бюро OPTOMIX. Архитектурный силуэт, многослойный верх из итальянской матовой кожи и облегченная подошва с акцентными изумрудными элементами.'
  },
  {
    id: 'mond-strata-season',
    article: 'MND-STR-26',
    name: 'MOND STRATA NEW SEASON',
    brand: 'MOND',
    isBrandFounder: true,
    category: 'new',
    categoryName: 'Новинки',
    badge: 'NEW SEASON 2026',
    isHit: true,
    isNew: true,
    season: 'Демисезон',
    pricePairKGS: 2150,
    pairsPerBox: 8,
    sizeRun: [
      { size: 40, qty: 1 },
      { size: 41, qty: 2 },
      { size: 42, qty: 2 },
      { size: 43, qty: 2 },
      { size: 44, qty: 1 }
    ],
    suggestedRetailKGS: 4900,
    colors: [
      { name: 'Deep Olive / Black', code: '#2D3A2F', secondary: '#080B09' },
      { name: 'Dark Basalt', code: '#111512', secondary: '#00A85A' }
    ],
    materials: 'Текстурированная тисненая кожа, замшевые накладки, усиленный рант, подошва из каучука',
    origin: 'Кыргызстан (Фабрика MOND)',
    image: 'assets/images/mond_new_season.jpg',
    imageAlt: 'assets/images/cat_sneakers.jpg',
    description: 'Новейший релиз бренда MOND. Тисненая фактурная кожа в сочетании с оливково-черной гаммой. Модель с высочайшим спросом в розничных магазинах обуви.'
  },
  {
    id: 'mond-vortex-runner',
    article: 'MND-VTX-09',
    name: 'MOND VORTEX OLIVE SNEAKER',
    brand: 'MOND',
    isBrandFounder: true,
    category: 'sneakers',
    categoryName: 'Кроссовки',
    badge: 'ТОП ПРОДАЖ',
    isHit: true,
    isNew: false,
    season: 'Всесезон',
    pricePairKGS: 1850,
    pairsPerBox: 8,
    sizeRun: [
      { size: 39, qty: 1 },
      { size: 40, qty: 2 },
      { size: 41, qty: 2 },
      { size: 42, qty: 2 },
      { size: 43, qty: 1 }
    ],
    suggestedRetailKGS: 4200,
    colors: [
      { name: 'Army Olive / Black', code: '#384232', secondary: '#111512' },
      { name: 'All Black Noir', code: '#080B09', secondary: '#1A211D' }
    ],
    materials: 'Комбинация плотного канваса и натуральной кожи, усиленный носок, подошва Ultra-Traction',
    origin: 'Кыргызстан',
    image: 'assets/images/cat_sneakers.jpg',
    imageAlt: 'assets/images/hero_shoe.jpg',
    description: 'Городские технологичные кроссовки MOND. Идеальный баланс между сдержанным уличным стилем и надежностью для ежедневной носки.'
  },
  {
    id: 'mond-keds-minimal',
    article: 'MND-KED-04',
    name: 'MOND RAW CHALK LOW KEDS',
    brand: 'MOND',
    isBrandFounder: true,
    category: 'keds',
    categoryName: 'Кеды',
    badge: 'MINIMAL LUXURY',
    isHit: false,
    isNew: true,
    season: 'Лето / Весна',
    pricePairKGS: 1750,
    pairsPerBox: 8,
    sizeRun: [
      { size: 39, qty: 1 },
      { size: 40, qty: 2 },
      { size: 41, qty: 2 },
      { size: 42, qty: 2 },
      { size: 43, qty: 1 }
    ],
    suggestedRetailKGS: 3900,
    colors: [
      { name: 'Milk White / Black Trim', code: '#F3F1E9', secondary: '#080B09' },
      { name: 'Monochrome Dark Slate', code: '#1B211E', secondary: '#00A85A' }
    ],
    materials: 'Гладкая матовая кожа Chalk, подкладка из натуральной телячьей кожи, вулканизированная подошва',
    origin: 'Кыргызстан',
    image: 'assets/images/cat_keds.jpg',
    imageAlt: 'assets/images/hero_shoe.jpg',
    description: 'Лаконичные премиальные кеды в молочно-белом исполнении с контрастным черным кантом. Базовая классика, обеспечивающая стабильный поток повторных продаж.'
  },
  {
    id: 'mond-derby-chunky',
    article: 'MND-DRB-12',
    name: 'MOND ARCHITECT DERBY LEATHER',
    brand: 'MOND',
    isBrandFounder: true,
    category: 'derby',
    categoryName: 'Туфли',
    badge: 'ИТАЛЬЯНСКАЯ КОЛОДКА',
    isHit: true,
    isNew: false,
    season: 'Демисезон',
    pricePairKGS: 2350,
    pairsPerBox: 6,
    sizeRun: [
      { size: 40, qty: 1 },
      { size: 41, qty: 2 },
      { size: 42, qty: 2 },
      { size: 43, qty: 1 }
    ],
    suggestedRetailKGS: 5600,
    colors: [
      { name: 'Polished Onyx', code: '#080B09', secondary: '#063D27' },
      { name: 'Espresso Brown', code: '#241913', secondary: '#080B09' }
    ],
    materials: '100% натуральная отборная кожа растительного дубления, наборный каблук, рифленый протектор Commando',
    origin: 'Кыргызстан (Линия MOND Black Label)',
    image: 'assets/images/cat_derby.jpg',
    imageAlt: 'assets/images/mond_collection.jpg',
    description: 'Мужские туфли дерби на современной массивной подошве. Безупречная геометрия колодки, строгий журнальный стиль и премиальные материалы.'
  },
  {
    id: 'mond-chelsea-black',
    article: 'MND-CLS-07',
    name: 'MOND MONOLITH CHELSEA BOOTS',
    brand: 'MOND',
    isBrandFounder: true,
    category: 'boots',
    categoryName: 'Ботинки',
    badge: 'ХИТ СЕЗОНА',
    isHit: true,
    isNew: false,
    season: 'Демисезон / Зима',
    pricePairKGS: 2600,
    pairsPerBox: 6,
    sizeRun: [
      { size: 40, qty: 1 },
      { size: 41, qty: 2 },
      { size: 42, qty: 2 },
      { size: 43, qty: 1 }
    ],
    suggestedRetailKGS: 6200,
    colors: [
      { name: 'Matte Deep Black', code: '#080B09', secondary: '#00A85A' },
      { name: 'Charcoal Waxed Nubuck', code: '#1B1E1C', secondary: '#F3F1E9' }
    ],
    materials: 'Плотная гидрофобная кожа, эластичные боковые вставки плотного плетения, нескользящая зимняя подошва',
    origin: 'Кыргызстан',
    image: 'assets/images/cat_boots.jpg',
    imageAlt: 'assets/images/mond_collection.jpg',
    description: 'Культовые ботинки челси MOND. Чистые линии без лишних деталей, удобная посадка по ноге и высокий запас прочности для розничной сети.'
  },
  {
    id: 'optomix-craft-classic',
    article: 'OPT-CRF-55',
    name: 'OPTOMIX CRAFT CITY LOAFER',
    brand: 'OPTOMIX',
    isBrandFounder: false,
    category: 'derby',
    categoryName: 'Туфли',
    badge: 'ОПТОВЫЙ ХИТ',
    isHit: true,
    isNew: false,
    season: 'Всесезон',
    pricePairKGS: 1650,
    pairsPerBox: 8,
    sizeRun: [
      { size: 39, qty: 1 },
      { size: 40, qty: 2 },
      { size: 41, qty: 2 },
      { size: 42, qty: 2 },
      { size: 43, qty: 1 }
    ],
    suggestedRetailKGS: 3600,
    colors: [
      { name: 'Classic Black', code: '#111512', secondary: '#00A85A' },
      { name: 'Deep Cognac', code: '#3B2418', secondary: '#F3F1E9' }
    ],
    materials: 'Мягкая натуральная кожа, гибкая облегченная подошва, мягкая подпяточная вставка',
    origin: 'Кыргызстан',
    image: 'assets/images/prod_optomix_craft.jpg',
    imageAlt: 'assets/images/cat_derby.jpg',
    description: 'Проверенная временем базовая модель от OPTOMIX.KG с высокой скоростью оборачиваемости и привлекательной оптовой ценой.'
  },
  {
    id: 'optomix-aero-speed',
    article: 'OPT-AER-21',
    name: 'OPTOMIX URBAN AERO TRAINER',
    brand: 'OPTOMIX',
    isBrandFounder: false,
    category: 'sneakers',
    categoryName: 'Кроссовки',
    badge: 'ВЫГОДНЫЙ ОПТ',
    isHit: false,
    isNew: true,
    season: 'Лето / Демисезон',
    pricePairKGS: 1550,
    pairsPerBox: 8,
    sizeRun: [
      { size: 39, qty: 1 },
      { size: 40, qty: 2 },
      { size: 41, qty: 2 },
      { size: 42, qty: 2 },
      { size: 43, qty: 1 }
    ],
    suggestedRetailKGS: 3400,
    colors: [
      { name: 'Emerald Shadow', code: '#063D27', secondary: '#080B09' },
      { name: 'Graphite Storm', code: '#1D2420', secondary: '#00A85A' }
    ],
    materials: 'Инженерная дышащая сетка, накладки из термополиуретана, пеноматериал высокой упругости',
    origin: 'Кыргызстан',
    image: 'assets/images/prod_optomix_runner.jpg',
    imageAlt: 'assets/images/hero_shoe.jpg',
    description: 'Универсальные спортивно-городские кроссовки для массового розничного сегмента с максимальной маржинальностью.'
  }
];

const CATEGORIES_DATA = [
  { id: 'all', name: 'ВСЕ МОДЕЛИ', count: 8 },
  { id: 'mond', name: 'MOND ORIGINALS', count: 6, isBrand: true },
  { id: 'sneakers', name: 'КРОССОВКИ', count: 3, image: 'assets/images/cat_sneakers.jpg' },
  { id: 'keds', name: 'КЕДЫ', count: 1, image: 'assets/images/cat_keds.jpg' },
  { id: 'derby', name: 'ТУФЛИ', count: 2, image: 'assets/images/cat_derby.jpg' },
  { id: 'boots', name: 'БОТИНКИ', count: 1, image: 'assets/images/cat_boots.jpg' },
  { id: 'new', name: 'НОВИНКИ', count: 3, image: 'assets/images/cat_new.jpg' }
];

const COMPANY_INFO = {
  name: 'OPTOMIX.KG',
  brandName: 'MOND',
  established: 2024,
  market: 'Кыргызстан, г. Бишкек, Торгово-рыночный комплекс «Дордой», рынок «Кербен», ряд 9, контейнер 58',
  phone: '+996 700 000 000',
  whatsappPhone: '996700000000',
  instagram: '@optomix.kg',
  telegram: '@optomix_kg',
  workingHours: 'Ежедневно: 07:00 – 16:00 (GMT+6)',
  subscribers: '4 000+',
  minOrder: 'от 1 линейки (6-8 пар)'
};
