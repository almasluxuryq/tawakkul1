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

const WA_NUMBER = '77009570233'
const TG_BOT = 'tawakkulgpt'

const ORDER_T = {
  ru: {
    title: 'Удобнее заказать в мессенджере?',
    text: 'Напишите нам — поможем с размером и оформим заказ или предзаказ.',
    wa: 'Заказать через WhatsApp',
    tg: 'Заказать через Telegram',
    msg: 'Ас-саля́му ‘алейкум (السلام عليكم — мир вам)!\nХочу оформить заказ / предзаказ на сайте TAWAKKUL.\nТовар: \nРазмер: \nГород доставки: ',
    cardBtn: 'Заказать в WhatsApp',
    cardMsg: 'Ас-саля́му ‘алейкум (السلام عليكم — мир вам)!\nХочу заказать: ',
    sizeLine: 'Размер: \nГород доставки: ',
  },
  kk: {
    title: 'Мессенджер арқылы тапсырыс беру ыңғайлы ма?',
    text: 'Бізге жазыңыз — өлшемді таңдауға көмектесеміз және тапсырыс рәсімдейміз.',
    wa: 'WhatsApp арқылы тапсырыс',
    tg: 'Telegram арқылы тапсырыс',
    msg: 'Ас-саля́му ‘алейкум (السلام عليكم — сізге бейбітшілік)!\nTAWAKKUL сайтынан тапсырыс / алдын ала тапсырыс бергім келеді.\nТауар: \nӨлшем: \nҚала: ',
    cardBtn: 'WhatsApp-та тапсырыс',
    cardMsg: 'Ас-саля́му ‘алейкум (السلام عليكم — сізге бейбітшілік)!\nТапсырыс бергім келеді: ',
    sizeLine: 'Өлшем: \nҚала: ',
  },
  en: {
    title: 'Prefer to order via messenger?',
    text: 'Message us — we’ll help with sizing and place your order or pre-order.',
    wa: 'Order via WhatsApp',
    tg: 'Order via Telegram',
    msg: 'Assalamu alaikum (السلام عليكم — peace be upon you)!\nI’d like to place an order / pre-order from TAWAKKUL.\nItem: \nSize: \nCity / country: ',
    cardBtn: 'Order on WhatsApp',
    cardMsg: 'Assalamu alaikum (السلام عليكم — peace be upon you)!\nI’d like to order: ',
    sizeLine: 'Size: \nCity / country: ',
  },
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
  const o = ORDER_T[language]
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
                {product.status !== 'coming_soon' && product.status !== 'sold_out' && (
                  <a
                    href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
                      `${o.cardMsg}${product.name}${onlyPreorder ? ` (${c.pre})` : ''}\n${o.sizeLine}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 flex w-full items-center justify-center gap-2 py-2.5 text-[12px] sm:text-[13px] font-semibold text-white active:scale-[0.98] transition-transform"
                    style={{ backgroundColor: '#25D366' }}
                  >
                    <svg className="h-4 w-4 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.32l-.34-.2-3.57.94.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.23-9.43 9.44-9.43 2.52 0 4.89.98 6.67 2.77a9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.23 9.43-9.44 9.43m8.03-17.46A11.27 11.27 0 0 0 12.05.72C5.79.72.7 5.81.7 12.07c0 2 .52 3.95 1.52 5.67L.6 23.6l6-1.57a11.32 11.32 0 0 0 5.43 1.38h.01c6.26 0 11.35-5.09 11.35-11.35 0-3.03-1.18-5.88-3.32-8.02" />
                    </svg>
                    {o.cardBtn}
                  </a>
                )}
              </motion.div>
            )
          })}
        </div>

        {/* Заказ через мессенджеры */}
        <div className="mt-12 lg:mt-16 border border-white/10 bg-white/[0.03] px-4 py-6 sm:px-8 sm:py-8 text-center">
          <p className="font-display text-lg lg:text-2xl font-medium tracking-tight">{o.title}</p>
          <p className="mt-1.5 text-sm text-white/50">{o.text}</p>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-xl mx-auto">
            <a
              href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(o.msg)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2.5 py-4 text-sm font-semibold text-white active:scale-[0.98] transition-transform"
              style={{ backgroundColor: '#25D366' }}
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.32l-.34-.2-3.57.94.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.23-9.43 9.44-9.43 2.52 0 4.89.98 6.67 2.77a9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.23 9.43-9.44 9.43m8.03-17.46A11.27 11.27 0 0 0 12.05.72C5.79.72.7 5.81.7 12.07c0 2 .52 3.95 1.52 5.67L.6 23.6l6-1.57a11.32 11.32 0 0 0 5.43 1.38h.01c6.26 0 11.35-5.09 11.35-11.35 0-3.03-1.18-5.88-3.32-8.02" />
              </svg>
              {o.wa}
            </a>
            <a
              href={`https://t.me/${TG_BOT}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2.5 py-4 text-sm font-semibold text-white active:scale-[0.98] transition-transform"
              style={{ backgroundColor: '#229ED9' }}
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M11.94 0A12 12 0 1 0 24 12 12 12 0 0 0 11.94 0Zm5.88 8.17-1.97 9.27c-.15.66-.54.82-1.09.51l-3-2.21-1.45 1.4c-.16.16-.3.3-.6.3l.21-3.05 5.56-5.02c.24-.21-.05-.33-.38-.12l-6.87 4.33-2.96-.92c-.64-.2-.66-.64.14-.95l11.57-4.46c.54-.2 1.01.13.84.92Z" />
              </svg>
              {o.tg}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
