'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, useInView } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useI18n } from '@/lib/i18n/context'
import { PRODUCT_LIST, Product, Size } from '@/lib/cart/products'

function formatPrice(price: number, currency: string) {
  return new Intl.NumberFormat('ru-RU').format(price) + ' ' + currency
}

const CARD_T = {
  ru: { inStock: 'В наличии', soldOut: 'Нет в наличии', isNew: 'Новинка', pre: 'Предзаказ' },
  kk: { inStock: 'Қоймада', soldOut: 'Қоймада жоқ', isNew: 'Жаңа', pre: 'Алдын ала тапсырыс' },
  en: { inStock: 'In stock', soldOut: 'Sold out', isNew: 'New', pre: 'Pre-order' },
} as const

// Товары, которые помечаем бейджем «Новинка»
const NEW_PRODUCTS = new Set<string>(['tawakkul-hoodie'])

/** Размеры, которые реально можно купить (с учётом распроданных размеров и цветов). */
function availableSizes(p: Product): Size[] {
  const pre = p.sizePreorder?.sizes ?? []
  if (p.colors && p.colors.length > 0) {
    return p.sizes.filter(
      (s) => !pre.includes(s) && p.colors!.some((c) => !(p.outOfStock?.[c] || []).includes(s))
    )
  }
  return p.sizes.filter((s) => !(p.soldOutSizes || []).includes(s) && !pre.includes(s))
}

export function StorefrontProducts() {
  const { t, language } = useI18n()
  const c = CARD_T[language]
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section id="collection" className="section-dark pt-8 pb-16 lg:pt-16 lg:pb-24 scroll-mt-16">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8">
        <div ref={ref} className="flex items-end justify-between mb-5 lg:mb-10 px-1">
          <h2 className="font-display text-xl lg:text-3xl font-medium tracking-tight">
            {t.storefront.collectionLabel}
          </h2>
          <span className="text-[11px] tracking-[0.2em] uppercase text-white/35">
            {PRODUCT_LIST.length} · TWKKL
          </span>
        </div>

        {/* Телефон: новинка на всю ширину, остальные — по 2 в ряд. Компьютер: 3 в ряд. */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-8 sm:gap-x-5 lg:gap-x-8 lg:gap-y-12">
          {PRODUCT_LIST.map((product, i) => {
            const sizesLeft = availableSizes(product)
            const preSizes = product.sizePreorder?.sizes ?? []
            const onlyPreorder = product.status === 'available' && sizesLeft.length === 0 && preSizes.length > 0
            const isAvailable = product.status === 'available' && sizesLeft.length > 0
            const hoverImage = product.gallery.find((g) => g !== product.thumb)
            const featured = i === 0
            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.8, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                className={featured ? 'col-span-2 lg:col-span-1' : ''}
              >
                <Link href={`/product/${product.slug}`} className="group block">
                  <div
                    className={`relative overflow-hidden bg-neutral-900 ${
                      featured ? 'aspect-[4/5]' : 'aspect-[3/4] lg:aspect-[4/5]'
                    }`}
                  >
                    <Image
                      src={product.thumb}
                      alt={product.name}
                      fill
                      priority={i < 3}
                      className="object-cover transition-all duration-700 group-hover:scale-105"
                      sizes={featured ? '(max-width: 1024px) 100vw, 33vw' : '(max-width: 1024px) 50vw, 33vw'}
                    />
                    {/* Второе фото при наведении (только на компьютере) */}
                    {hoverImage && (
                      <Image
                        src={hoverImage}
                        alt=""
                        fill
                        className="hidden lg:block object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100"
                        sizes="33vw"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                    <div className="absolute top-2.5 left-2.5 sm:top-4 sm:left-4 flex flex-wrap gap-1.5">
                      {NEW_PRODUCTS.has(product.id) && (
                        <span className="bg-white text-black text-[9px] sm:text-[10px] font-semibold tracking-[0.15em] uppercase px-2 py-1 sm:px-3 sm:py-1.5">
                          {c.isNew}
                        </span>
                      )}
                      {onlyPreorder && (
                        <span className="bg-black/60 backdrop-blur-sm text-white border border-white/30 text-[9px] sm:text-[10px] font-semibold tracking-[0.15em] uppercase px-2 py-1 sm:px-3 sm:py-1.5">
                          {c.pre}
                        </span>
                      )}
                      {product.status === 'coming_soon' && (
                        <span className="bg-white text-black text-[10px] font-semibold tracking-[0.15em] uppercase px-3 py-1.5">
                          {t.status.comingSoon}
                        </span>
                      )}
                      {product.status === 'preorder' && (
                        <span className="bg-white/10 backdrop-blur-sm text-white border border-white/30 text-[10px] font-semibold tracking-[0.15em] uppercase px-3 py-1.5">
                          {t.status.preorder}
                        </span>
                      )}
                      {(product.status === 'sold_out' ||
                        (product.status === 'available' && sizesLeft.length === 0 && preSizes.length === 0)) && (
                        <span className="bg-black/80 backdrop-blur-sm text-white border border-white/30 text-[10px] font-semibold tracking-[0.15em] uppercase px-3 py-1.5">
                          {t.status.soldOut}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className={featured ? 'pt-4' : 'pt-3 lg:pt-5'}>
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        className={`font-display font-medium tracking-tight leading-snug ${
                          featured ? 'text-lg lg:text-xl' : 'text-[13px] sm:text-base lg:text-xl'
                        }`}
                      >
                        {product.name}
                      </h3>
                      <ArrowRight className="hidden sm:block h-4 w-4 mt-1 flex-shrink-0 text-white/30 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                    </div>

                    {product.status === 'coming_soon' ? (
                      <p className="text-sm text-white/50 mt-1">
                        {t.status.dropsIn} · {t.status.dropDate}
                      </p>
                    ) : onlyPreorder && product.sizePreorder ? (
                      // Все размеры только по предзаказу — цена предзаказа и зачёркнутая обычная
                      <p className="text-sm mt-1 tabular-nums">
                        <span className="text-white">{formatPrice(product.sizePreorder.priceRUB, t.common.price.rub)}</span>
                        <s className="ml-1.5 text-xs text-white/30">{formatPrice(product.priceRUB, t.common.price.rub)}</s>
                        <span className={`block text-xs text-white/40 ${featured ? 'sm:inline' : ''}`}>
                          {featured && <span className="hidden sm:inline"> · </span>}
                          {formatPrice(product.sizePreorder.priceKZT, t.common.price.kzt)}
                        </span>
                      </p>
                    ) : (
                      <p className="text-sm mt-1 tabular-nums">
                        <span className="text-white">{formatPrice(product.priceRUB, t.common.price.rub)}</span>
                        {product.compareAtRUB && (
                          <s className="ml-1.5 text-xs text-white/30">{formatPrice(product.compareAtRUB, t.common.price.rub)}</s>
                        )}
                        <span className={`block text-xs text-white/40 ${featured ? 'sm:inline' : ''}`}>
                          {featured && <span className="hidden sm:inline"> · </span>}
                          {formatPrice(product.priceKZT, t.common.price.kzt)}
                        </span>
                      </p>
                    )}

                    {isAvailable && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-[10px] sm:text-[11px] tracking-[0.1em] uppercase text-white/45">
                        <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-emerald-400/80" />
                        {c.inStock}: {sizesLeft.join(' · ')}
                      </p>
                    )}
                    {product.status === 'available' && preSizes.length > 0 && product.sizePreorder && (
                      <p className="mt-1 flex items-center gap-1.5 text-[10px] sm:text-[11px] tracking-[0.1em] uppercase text-white/45">
                        <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-amber-300/80" />
                        {c.pre}: {preSizes.join(' · ')}
                      </p>
                    )}
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
