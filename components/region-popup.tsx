'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { useI18n } from '@/lib/i18n/context'
import { Language } from '@/lib/i18n/translations'

interface Region {
  label: string
  lang: Language
  region: string
  flag: string
}

const REGIONS: Region[] = [
  { label: 'Қазақстан', lang: 'kk', region: 'kz', flag: '🇰🇿' },
  { label: 'Россия', lang: 'ru', region: 'ru', flag: '🇷🇺' },
  { label: 'World', lang: 'en', region: 'world', flag: '🌍' },
]

const KEY = 'tawakkul-region'

/**
 * Выбор региона — НЕ блокирует сайт.
 * Компактная плашка снизу: покупатель сразу видит товары, а язык можно выбрать одним нажатием.
 */
export function RegionPopup() {
  const { setLanguage } = useI18n()
  const [show, setShow] = useState(false)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
      if (!localStorage.getItem(KEY)) {
        // Даём сначала увидеть сайт, потом мягко показываем выбор
        timer = setTimeout(() => setShow(true), 1500)
      }
    } catch { /* ignore */ }
    return () => {
      if (timer) clearTimeout(timer)
    }
  }, [])

  const remember = (value: string) => {
    try { localStorage.setItem(KEY, value) } catch { /* ignore */ }
  }

  const pick = (r: Region) => {
    remember(r.region)
    setLanguage(r.lang)
    setShow(false)
  }

  const close = () => {
    remember('skip')
    setShow(false)
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-x-3 bottom-3 z-[100] sm:left-auto sm:right-5 sm:bottom-5 sm:w-[380px]"
        >
          <div className="relative rounded-2xl border border-white/15 bg-[#0d0d0d]/95 backdrop-blur-xl p-4 shadow-2xl shadow-black/60">
            <button
              onClick={close}
              aria-label="Close"
              className="absolute top-3 right-3 p-1 text-white/40 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
            <p className="text-sm font-medium pr-6">Откуда вы? · Where are you from?</p>
            <p className="text-[11px] text-white/40 mt-0.5 mb-3">Язык и цены под ваш регион</p>
            <div className="grid grid-cols-3 gap-2">
              {REGIONS.map((r) => (
                <button
                  key={r.region}
                  onClick={() => pick(r)}
                  className="flex flex-col items-center gap-1 rounded-xl border border-white/10 py-2.5 text-xs text-white/80 hover:border-white/40 hover:bg-white/5 active:scale-[0.98] transition-all"
                >
                  <span className="text-lg leading-none">{r.flag}</span>
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
