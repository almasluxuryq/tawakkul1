/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Отдаём фото в современных лёгких форматах (AVIF/WebP) — в разы меньше JPG
    formats: ['image/avif', 'image/webp'],
    // Сжатые версии фото кэшируются на сервере на 31 день
    minimumCacheTTL: 2678400,
  },
}

export default nextConfig
