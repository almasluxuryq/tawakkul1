'use client'

import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { StorefrontHero } from '@/components/sections/storefront-hero'
import { StorefrontProducts } from '@/components/sections/storefront-products'
import { ManifestoSection } from '@/components/sections/manifesto'
import { BrandPhilosophySection } from '@/components/sections/brand-philosophy'
import { TelegramDropSection } from '@/components/sections/telegram-drop'
import { TrustStrip } from '@/components/sections/trust-strip'
import { CartDrawer } from '@/components/cart/cart-drawer'

/** Общая главная страница — используется на /, /kz, /ru, /eng. */
export function HomeContent() {
  return (
    <>
      <Header />
      <main>
        <StorefrontHero />
        <TrustStrip />
        <StorefrontProducts />
        <ManifestoSection />
        <BrandPhilosophySection />
        <TelegramDropSection />
      </main>
      <Footer />
      <CartDrawer />
    </>
  )
}
