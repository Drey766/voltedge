'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowRight, Star, Quote } from 'lucide-react'
import ProductCard from '@/components/shop/ProductCard'
import type { Product } from '@/types'

// ── MarqueeBar ────────────────────────────────────────────────────────────────
const MARQUEE_ITEMS = [
  '⚡ Free Delivery on Orders Over KSh 10,000',
  '📱 Latest Samsung Galaxy S25 Now In Stock',
  '💻 MacBook Pro M4 — Order Yours Today',
  '🎧 Sony WH-1000XM6 Headphones — Limited Stock',
  '🎮 PlayStation 5 Bundles Available',
  '🔥 Up to 30% Off Selected Accessories',
  '✅ M-Pesa Payments — Fast & Secure',
]

export function MarqueeBar() {
  const doubled = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS] // Double for seamless loop

  return (
    <div className="bg-brand-accent text-brand-dark py-2.5 overflow-hidden">
      <div className="flex animate-marquee whitespace-nowrap">
        {doubled.map((item, i) => (
          // Use index combined with text fragment to ensure unique keys
          <span key={`marquee-${i}-${item.slice(0, 10)}`} className="inline-flex items-center mx-8 text-sm font-semibold">
            {item}
          </span>
        ))}
      </div>
    </div>
  )
}

// ── CategoryGrid ──────────────────────────────────────────────────────────────
const CATEGORIES = [
  { label: 'Laptops',      slug: 'laptops',      emoji: '💻', color: 'from-blue-500/20 to-blue-600/5'   },
  { label: 'Smartphones',  slug: 'smartphones',  emoji: '📱', color: 'from-cyan-500/20 to-cyan-600/5'   },
  { label: 'Tablets',      slug: 'tablets',      emoji: '🖥️', color: 'from-purple-500/20 to-purple-600/5'},
  { label: 'Audio',        slug: 'audio',        emoji: '🎧', color: 'from-pink-500/20 to-pink-600/5'   },
  { label: 'Accessories',  slug: 'accessories',  emoji: '🔌', color: 'from-orange-500/20 to-orange-600/5'},
  { label: 'Gaming',       slug: 'gaming',       emoji: '🎮', color: 'from-green-500/20 to-green-600/5' },
  { label: 'Networking',   slug: 'networking',   emoji: '📡', color: 'from-yellow-500/20 to-yellow-600/5'},
  { label: 'Printers',     slug: 'printers',     emoji: '🖨️', color: 'from-red-500/20 to-red-600/5'    },
]

export function CategoryGrid() {
  return (
    <section className="section-padding bg-brand-dark">
      <div className="container-site">
        <div className="text-center mb-12">
          <div className="section-tag justify-center mb-3">Shop by Category</div>
          <h2 className="text-display-md font-display font-black text-brand-text">
            Find What You Need
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
          {CATEGORIES.map(({ label, slug, emoji, color }) => (
            <Link
              key={slug}
              href={`/shop?category=${slug}`}
              className={`group flex flex-col items-center gap-3 p-5 rounded-2xl bg-gradient-to-b ${color} border border-brand-border hover:border-brand-accent/50 transition-all duration-300 hover:-translate-y-1`}
            >
              <span className="text-3xl group-hover:scale-110 transition-transform duration-300">
                {emoji}
              </span>
              <span className="text-xs font-semibold text-brand-text text-center leading-tight">
                {label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

// ── FeaturedProducts ──────────────────────────────────────────────────────────
interface FeaturedProductsProps {
  products: Product[]
}

export function FeaturedProducts({ products }: FeaturedProductsProps) {
  return (
    <section className="section-padding">
      <div className="container-site">
        <div className="flex items-end justify-between mb-10">
          <div>
            <div className="section-tag mb-3">Handpicked For You</div>
            <h2 className="text-display-md font-display font-black text-brand-text">
              Featured Products
            </h2>
          </div>
          <Link href="/shop" className="btn-ghost hidden sm:flex">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={`skeleton-featured-${i}`} className="card aspect-[3/4]">
                <div className="skeleton w-full h-2/3" />
                <div className="p-4 space-y-2">
                  <div className="skeleton h-4 w-3/4 rounded" />
                  <div className="skeleton h-3 w-1/2 rounded" />
                  <div className="skeleton h-5 w-1/3 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        <div className="text-center mt-8 sm:hidden">
          <Link href="/shop" className="btn-outline">
            View All Products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}

// ── PromoSection ──────────────────────────────────────────────────────────────
export function PromoSection() {
  return (
    <section className="section-padding bg-brand-surface">
      <div className="container-site">
        <div className="grid md:grid-cols-2 gap-6">

          {/* Promo card 1 — Laptops */}
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-brand-blue/20 to-brand-accent/10 border border-brand-border p-8 md:p-10 flex flex-col justify-between min-h-[240px]">
            <div className="absolute top-0 right-0 text-[140px] leading-none opacity-10 select-none">💻</div>
            <div className="relative z-10">
              <span className="badge-new mb-4 inline-flex">Limited Time</span>
              <h3 className="text-2xl md:text-3xl font-display font-black text-brand-text mb-2">
                Laptops from<br />
                <span className="text-gradient">KSh 35,000</span>
              </h3>
              <p className="text-brand-subtle text-sm mb-6">Intel Core i5 · 8GB RAM · SSD Storage</p>
              <Link href="/shop?category=laptops" className="btn-primary">
                Shop Laptops <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Promo card 2 — Smartphones */}
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-cyan-500/20 to-brand-blue/10 border border-brand-border p-8 md:p-10 flex flex-col justify-between min-h-[240px]">
            <div className="absolute top-0 right-0 text-[140px] leading-none opacity-10 select-none">📱</div>
            <div className="relative z-10">
              <span className="badge-sale mb-4 inline-flex">Up to 25% Off</span>
              <h3 className="text-2xl md:text-3xl font-display font-black text-brand-text mb-2">
                Smartphones<br />
                <span className="text-gradient">All Brands</span>
              </h3>
              <p className="text-brand-subtle text-sm mb-6">Samsung · iPhone · Tecno · Infinix</p>
              <Link href="/shop?category=smartphones" className="btn-primary">
                Shop Phones <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ── Testimonials ──────────────────────────────────────────────────────────────
const TESTIMONIALS = [
  {
    name:     'Amina Wanjiku',
    location: 'Nairobi',
    rating:   5,
    text:     'Ordered a laptop and it arrived the next day in perfect condition. M-Pesa payment was so easy — no hassle at all!',
    product:  'Dell Inspiron 15',
  },
  {
    name:     'Brian Omondi',
    location: 'Kisumu',
    rating:   5,
    text:     'Best electronics shop in Kenya hands down. Got my Samsung S24 at a great price and the delivery was super fast even upcountry.',
    product:  'Samsung Galaxy S24',
  },
  {
    name:     'Fatuma Hassan',
    location: 'Mombasa',
    rating:   5,
    text:     'The customer support team is amazing. They helped me choose the right laptop for my business. Highly recommend VoltEdge!',
    product:  'HP Pavilion 14',
  },
]

export function Testimonials() {
  return (
    <section className="section-padding bg-brand-dark">
      <div className="container-site">
        <div className="text-center mb-12">
          <div className="section-tag justify-center mb-3">Customer Reviews</div>
          <h2 className="text-display-md font-display font-black text-brand-text">
            What Our Customers Say
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map(({ name, location, rating, text, product }) => (
            <div key={`testimonial-${name}`} className="card-hover p-6">
              <Quote className="w-8 h-8 text-brand-accent/40 mb-4" />
              <div className="flex gap-0.5 mb-3">
                {Array.from({ length: rating }).map((_, i) => (
                  <Star key={`star-${name}-${i}`} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                ))}
              </div>
              <p className="text-brand-subtle text-sm leading-relaxed mb-4">{text}</p>
              <div className="border-t border-brand-border pt-4">
                <p className="font-semibold text-brand-text text-sm">{name}</p>
                <p className="text-xs text-brand-subtle">{location} · Bought: {product}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
