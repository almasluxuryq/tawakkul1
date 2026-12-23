export type Size = 'S' | 'M' | 'L' | 'XL'

export type ProductId = 'tawakkul-hoodie' | 'one-ummah-zip-hoodie' | 'awrah-shorts'

export type ProductStatus = 'available' | 'preorder' | 'coming_soon' | 'sold_out'

export type Color = 'BLACK' | 'NAVY' | 'GREY'

export interface Product {
  id: ProductId
  slug: string
  name: string
  subtitle: string
  priceKZT: number
  priceUSD: number
  priceRUB: number
  /** Discounted price shown when status is 'preorder' */
  preorderPriceKZT?: number
  preorderPriceRUB?: number
  /** Old (regular) price shown crossed out next to the current price */
  compareAtKZT?: number
  compareAtUSD?: number
  compareAtRUB?: number
  sizes: Size[]
  colors?: Color[]
  /** Per-color list of sizes that are out of stock (cannot be selected / bought). */
  outOfStock?: Partial<Record<Color, Size[]>>
  /** Sizes that are sold out for products WITHOUT colors. */
  soldOutSizes?: Size[]
  /**
   * Предзаказ ОТДЕЛЬНЫХ размеров, пока остальные размеры в наличии.
   * Эти размеры продаются по своей (сниженной) цене; обычная цена товара показывается зачёркнутой.
   */
  sizePreorder?: { sizes: Size[]; priceKZT: number; priceRUB: number; priceUSD: number }
  status: ProductStatus
  preorderDate?: string
  thumb: string
  gallery: string[]
  hasSizeChart: boolean
}

// Порядок здесь = порядок на главной:
// 1) HOODIE TAWAKKUL (новинка), 2) ONE UMMAH ZIP HOODIE, 3) AWRAH SHORTS.
export const PRODUCTS: Record<ProductId, Product> = {
  'tawakkul-hoodie': {
    id: 'tawakkul-hoodie',
    slug: 'tawakkul-hoodie',
    name: 'HOODIE TAWAKKUL',
    subtitle: '',
    // В НАЛИЧИИ. Чтобы снова включить предзаказ: status 'preorder' + compareAt-цены.
    priceKZT: 21990,
    priceUSD: 49,
    priceRUB: 3990,
    sizes: ['S', 'M', 'L', 'XL'],
    status: 'available',
    thumb: '/photos/tawakkul/street-mosque.jpg',
    gallery: [
      '/photos/tawakkul/street-mosque.jpg',
      '/photos/tawakkul/day-night.jpg',
      '/photos/tawakkul/front.jpg',
      '/photos/tawakkul/print-snow.jpg',
      '/photos/tawakkul/blizzard.jpg',
      '/photos/tawakkul/chairlift.jpg',
      '/photos/tawakkul/elevator.jpg',
      '/photos/tawakkul/print-detail.jpg',
    ],
    // Таблица рост/вес — components/modals/size-chart-modal.tsx
    hasSizeChart: true,
  },
  'one-ummah-zip-hoodie': {
    id: 'one-ummah-zip-hoodie',
    slug: 'one-ummah-zip-hoodie',
    name: 'ONE UMMAH ZIP HOODIE',
    subtitle: '',
    // ВСЕ размеры распроданы — открыт ПРЕДЗАКАЗ со скидкой на S, M, L, XL.
    // Обычная цена (21 990 ₸) показывается зачёркнутой.
    priceKZT: 21990,
    priceUSD: 49,
    priceRUB: 3990,
    sizes: ['S', 'M', 'L', 'XL'],
    status: 'available',
    sizePreorder: {
      sizes: ['S', 'M', 'L', 'XL'],
      priceKZT: 19990,
      priceRUB: 3790,
      priceUSD: 44.99,
    },
    // Чтобы закрыть предзаказ и пометить размеры распроданными — удалите sizePreorder
    // и верните: soldOutSizes: ['S', 'M', 'L'],
    thumb: '/photos/IMG_4716.JPG',
    gallery: [
      '/photos/IMG_2515 (3).JPEG',
      '/photos/IMG_4716.JPG',
      '/photos/IMG_1827.JPG',
      '/photos/IMG_4719.JPG',
      '/photos/IMG_4717.JPG',
      '/photos/IMG_2527.JPG',
    ],
    hasSizeChart: true,
  },
  'awrah-shorts': {
    id: 'awrah-shorts',
    slug: 'awrah-shorts',
    name: 'AWRAH SHORTS',
    subtitle: '',
    // Обычная цена (в наличии) — показывается зачёркнутой рядом с ценой предзаказа
    priceKZT: 12000,
    priceUSD: 20,
    priceRUB: 2000,
    sizes: ['M', 'L', 'XL'],
    // Сейчас продаём ТОЛЬКО чёрный цвет — по предзаказу, все размеры M, L, XL.
    // Другие цвета убраны из выбора.
    colors: ['BLACK'],
    status: 'available',
    sizePreorder: {
      sizes: ['M', 'L', 'XL'],
      priceKZT: 9990,
      priceRUB: 1800,
      priceUSD: 17.99,
    },
    thumb: '/photos/awrah/black-flat-white.jpg',
    gallery: [
      '/photos/awrah/black-flat-white.jpg',
      '/photos/awrah/black-track.jpg',
      '/photos/awrah/black-three.jpg',
      '/photos/awrah/black-dark-front.jpg',
      '/photos/awrah/black-pullup.jpg',
      '/photos/awrah/black-tape.jpg',
      '/photos/awrah/black-dark-fold.jpg',
      '/photos/awrah/black-court.jpg',
      '/photos/awrah/black-seven.jpg',
    ],
    hasSizeChart: true,
  },
}

export const PRODUCT_LIST: Product[] = Object.values(PRODUCTS)

export function getProduct(id: ProductId): Product {
  return PRODUCTS[id]
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCT_LIST.find((p) => p.slug === slug)
}

export function isProductId(value: string): value is ProductId {
  return value in PRODUCTS
}

export type Currency = 'KZT' | 'RUB' | 'USD'

/** Этот размер товара продаётся как предзаказ? (весь товар на предзаказе или только этот размер) */
export function isPreorderLine(p: Product, size: Size): boolean {
  return p.status === 'preorder' || !!p.sizePreorder?.sizes.includes(size)
}

/** Цена одной штуки с учётом размера (у размеров на предзаказе — своя цена). */
export function linePrice(p: Product, size: Size, cur: Currency): number {
  const sp = p.sizePreorder
  if (sp && sp.sizes.includes(size)) {
    return cur === 'KZT' ? sp.priceKZT : cur === 'RUB' ? sp.priceRUB : sp.priceUSD
  }
  return cur === 'KZT' ? p.priceKZT : cur === 'RUB' ? p.priceRUB : p.priceUSD
}

/** Зачёркнутая «старая» цена для строки (если есть). */
export function lineCompareAt(p: Product, size: Size, cur: Currency): number | undefined {
  if (p.sizePreorder && p.sizePreorder.sizes.includes(size)) {
    return cur === 'KZT' ? p.priceKZT : cur === 'RUB' ? p.priceRUB : p.priceUSD
  }
  if (p.status === 'preorder') {
    return cur === 'KZT' ? p.compareAtKZT : cur === 'RUB' ? p.compareAtRUB : p.compareAtUSD
  }
  return undefined
}

/** Per-color image for the shorts gallery — used to jump the gallery to the chosen color. */
export const SHORTS_COLOR_IMAGE: Record<Color, string> = {
  BLACK: '/photos/awrah/black-flat-white.jpg',
  NAVY: '/photos/IMG_2726.JPG',
  GREY: '/photos/IMG_2725.JPG',
}
