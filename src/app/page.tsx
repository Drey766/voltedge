'use client'

// MUST be "use client" — server-side Supabase fetch fails with
// TypeError: fetch failed in local dev. All data fetching done client-side.

import React, { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Product } from '@/types'
import HeroSection  from '@/components/home/HeroSection'
import {
  MarqueeBar,
  CategoryGrid,
  FeaturedProducts,
  PromoSection,
  Testimonials,
} from '@/components/home/HomeSections'

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([])

  useEffect(() => {
    const fetchFeatured = async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_featured', true)
        .eq('in_stock', true)
        .order('created_at', { ascending: false })
        .limit(8)

      if (!error && data) {
        setFeaturedProducts(data as Product[])
      }
    }

    fetchFeatured()
  }, [])

  return (
    <>
      {/* Scrolling promo strip at very top */}
      <MarqueeBar />

      {/* Hero — full-height above the fold */}
      <HeroSection />

      {/* Category grid */}
      <CategoryGrid />

      {/* Featured products — populated from DB */}
      <FeaturedProducts products={featuredProducts} />

      {/* Dual promo banner */}
      <PromoSection />

      {/* Social proof testimonials */}
      <Testimonials />
    </>
  )
}
