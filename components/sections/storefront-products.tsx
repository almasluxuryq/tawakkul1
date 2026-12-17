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
    <section id="collection" className="section-dark py-20 lg:py-28 scroll-mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div ref={ref} className="text-center mb-12 lg:mb-16">
          <span className="inline-flex items-center gap-3 text-xs tracking-[0.3em] uppercase text-white/40">
            <span className="h-px w-8 bg-white/15" />
            {t.storefront.collectionLabel}
            <span className="h-px w-8 bg-white/15" />
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12 lg:gap-x-8">
          {PRODUCT_LIST.map((product, i) => {
            const sizesLeft = availableSizes(product)
            const preSizes = product.sizePreorder?.sizes ?? []
            const onlyPreorder = product.status === 'available' && sizesLeft.length === 0 && preSizes.length > 0
            const isAvailable = product.status === 'available' && sizesLeft.length > 0
            const hoverImage = product.gallery.find((g) => g !== product.thumb)
            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.8, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
              >
                <Link href={`/product/${product.slug}`} className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden bg-neutral-900">
                    <Image
                      src={product.thumb}
                      alt={product.name}
                      fill
                      priority={i === 0}
                      className="object-cover transition-all duration-700 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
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

                    <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                      {NEW_PRODUCTS.has(product.id) && (
                        <span className="bg-white text-black text-[10px] font-semibold tracking-[0.15em] uppercase px-3 py-1.5">
                          {c.isNew}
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

                  <div className="pt-5">
                    <div className="flex items-start justify-between gap-4">
                      <h2 className="font-display text-lg lg:text-xl font-medium tracking-tight">
                        {product.name}
                      </h2>
                      <ArrowRight className="h-4 w-4 mt-1.5 flex-shrink-0 text-white/30 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                    </div>

                    {product.status === 'coming_soon' ? (
                      <p className="text-sm text-white/50 mt-1">
                        {t.status.dropsIn} · {t.status.dropDate}
                      </p>
                    ) : onlyPreorder && product.sizePreorder ? (
                      // Все размеры только по предзаказу — показываем цену предзаказа и зачёркнутую обычную
                      <p className="text-sm mt-1.5 tabular-nums">
                        <span className="text-white">{formatPrice(product.sizePreorder.priceRUB, t.common.price.rub)}</span>
                        <s className="ml-2 text-white/30">{formatPrice(product.priceRUB, t.common.price.rub)}</s>
                        <span className="text-white/35"> · {formatPrice(product.sizePreorder.priceKZT, t.common.price.kzt)}</span>
                      </p>
                    ) : (
                      <p className="text-sm mt-1.5 tabular-nums">
                        <span className="text-white">{formatPrice(product.priceRUB, t.common.price.rub)}</span>
                        {product.compareAtRUB && (
                          <s className="ml-2 text-white/30">{formatPrice(product.compareAtRUB, t.common.price.rub)}</s>
                        )}
                        <span className="text-white/35"> · {formatPrice(product.priceKZT, t.common.price.kzt)}</span>
                      </p>
                    )}

                    {isAvailable && (
                      <p className="mt-2 flex items-center gap-2 text-[11px] tracking-[0.12em] uppercase text-white/45">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/80" />
                        {c.inStock}: {sizesLeft.join(' · ')}
                      </p>
                    )}
                    {product.status === 'available' && preSizes.length > 0 && product.sizePreorder && (
                      <p className="mt-1.5 flex items-center gap-2 text-[11px] tracking-[0.12em] uppercase text-white/45">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-300/80" />
                        {c.pre}: {preSizes.join(' · ')}
                        {!onlyPreorder && (
                          <>
                            {' '}—{' '}
                            <span className="normal-case tracking-normal text-white/70">
                              {formatPrice(product.sizePreorder.priceRUB, t.common.price.rub)}
                            </span>
                          </>
                        )}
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
