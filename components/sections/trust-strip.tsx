'use client'

import Link from 'next/link'
import { Truck, CreditCard, RefreshCw, PackageSearch } from 'lucide-react'
import { useI18n } from '@/lib/i18n/context'
import type { Language } from '@/lib/i18n/translations'

// Короткие ответы на главные вопросы покупателя — сразу под главным экраном.
const TRUST_T: Record<Language, { title: string; text: string }[]> = {
  ru: [
    { title: 'Доставка', text: 'Казахстан, Россия и весь мир' },
    { title: 'Оплата', text: 'Kaspi · перевод на карту' },
    { title: 'Обмен размера', text: 'Если не подошёл — поможем' },
    { title: 'Отслеживание', text: 'Статус заказа онлайн' },
  ],
  kk: [
    { title: 'Жеткізу', text: 'Қазақстан, Ресей және бүкіл әлем' },
    { title: 'Төлем', text: 'Kaspi · картаға аудару' },
    { title: 'Өлшемді ауыстыру', text: 'Сәйкес келмесе — көмектесеміз' },
    { title: 'Бақылау', text: 'Тапсырыс статусы онлайн' },
  ],
  en: [
    { title: 'Delivery', text: 'Kazakhstan, Russia & worldwide' },
    { title: 'Payment', text: 'Kaspi · card transfer' },
    { title: 'Size exchange', text: "If it doesn't fit — we'll help" },
    { title: 'Tracking', text: 'Order status online' },
  ],
}

const ICONS = [Truck, CreditCard, RefreshCw, PackageSearch]
const LINKS = ['/delivery', '/faq', '/delivery', '/track']

export function TrustStrip() {
  const { language } = useI18n()
  const items = TRUST_T[language]

  return (
    <section className="section-darker border-y border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4">
          {items.map((item, i) => {
            const Icon = ICONS[i]
            return (
              <Link
                key={item.title}
                href={LINKS[i]}
                className={`group flex items-start gap-3 py-6 lg:py-7 px-1 sm:px-4 ${
                  i % 2 === 0 ? 'pr-3' : 'pl-3 sm:pl-4'
                } ${i < 2 ? 'border-b border-white/10 lg:border-b-0' : ''} ${
                  i > 0 ? 'lg:border-l lg:border-white/10' : ''
                }`}
              >
                <Icon className="h-5 w-5 mt-0.5 flex-shrink-0 text-white/40 group-hover:text-white transition-colors" strokeWidth={1.5} />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white/90">{item.title}</p>
                  <p className="text-xs text-white/45 mt-0.5 leading-snug">{item.text}</p>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
