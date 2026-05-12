'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowRight, Zap, Shield, Truck, Headphones } from 'lucide-react'

const TRUST_BADGES = [
  { icon: Shield,     label: 'Warranty Included',  sub: 'On all products'   },
  { icon: Truck,      label: 'Fast Delivery',       sub: 'Nationwide Kenya'  },
  { icon: Headphones, label: '24/7 Support',        sub: 'Always here'       },
  { icon: Zap,        label: 'M-Pesa Payments',     sub: 'Quick & secure'    },
]

export default function HeroSection() {
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden">

      {/* ── Background — gradient mesh + subtle grid ─────────────────── */}
      <div className="absolute inset-0 bg-brand-dark">
        {/* Radial glow from top-left */}
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-brand-accent/8 rounded-full blur-[120px] -translate-y-1/2" />
        {/* Radial glow from bottom-right */}
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-brand-blue/8 rounded-full blur-[100px] translate-y-1/2" />
        {/* Subtle dot grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'radial-gradient(circle, #06B6D4 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />
      </div>

      <div className="container-site relative z-10 py-20">
        <div className="max-w-3xl">

          {/* Eyebrow label */}
          <div className="section-tag mb-6">
            <span>Kenya&apos;s Premier Electronics Store</span>
          </div>

          {/* Main headline */}
          <h1 className="text-display-lg md:text-display-xl font-display font-black text-brand-text mb-6 leading-none">
            Power{' '}
            <span className="text-gradient">Your World</span>
            {' '}with{' '}
            <br className="hidden sm:block" />
            Premium Tech
          </h1>

          {/* Sub-copy */}
          <p className="text-lg md:text-xl text-brand-subtle leading-relaxed mb-10 max-w-xl">
            Laptops, smartphones, tablets and accessories — all with fast nationwide
            delivery and instant M-Pesa payments.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap gap-4 mb-16">
            <Link href="/shop" className="btn-primary text-base px-8 py-4">
              Shop Now <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="/shop?category=smartphones" className="btn-outline text-base px-8 py-4">
              View Smartphones
            </Link>
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {TRUST_BADGES.map(({ icon: Icon, label, sub }) => (
              <div
                key={label}
                className="flex items-center gap-3 bg-brand-surface/50 border border-brand-border/50 rounded-xl px-4 py-3"
              >
                <div className="w-9 h-9 bg-brand-accent/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-brand-accent" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-brand-text leading-tight">{label}</p>
                  <p className="text-xs text-brand-subtle">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
