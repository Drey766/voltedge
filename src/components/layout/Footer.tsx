'use client'

// MUST be "use client" — contains onSubmit handler for newsletter form

import React, { useState } from 'react'
import Link from 'next/link'
import { Zap, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Youtube, ArrowRight } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import toast from 'react-hot-toast'

const SHOP_LINKS = [
  { label: 'Laptops & Computers', href: '/shop?category=laptops' },
  { label: 'Smartphones',         href: '/shop?category=smartphones' },
  { label: 'Tablets',             href: '/shop?category=tablets' },
  { label: 'Audio',               href: '/shop?category=audio' },
  { label: 'Accessories',         href: '/shop?category=accessories' },
  { label: 'Gaming',              href: '/shop?category=gaming' },
]

const INFO_LINKS = [
  { label: 'About VoltEdge', href: '/about' },
  { label: 'Blog',           href: '/blog' },
  { label: 'Contact Us',     href: '/contact' },
  { label: 'Shipping Policy',href: '/shipping' },
  { label: 'Return Policy',  href: '/returns' },
  { label: 'Privacy Policy', href: '/privacy' },
]

const SOCIAL_LINKS = [
  { icon: Facebook,  href: 'https://facebook.com',  label: 'Facebook' },
  { icon: Twitter,   href: 'https://twitter.com',   label: 'Twitter' },
  { icon: Instagram, href: 'https://instagram.com', label: 'Instagram' },
  { icon: Youtube,   href: 'https://youtube.com',   label: 'YouTube' },
]

export default function Footer() {
  const [email,       setEmail]       = useState('')
  const [subscribing, setSubscribing] = useState(false)

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return

    setSubscribing(true)
    try {
      const { error } = await supabase
        .from('newsletter_subscribers')
        .insert({ email: email.trim() })

      if (error) {
        if (error.code === '23505') {
          toast.error('This email is already subscribed!')
        } else {
          toast.error('Something went wrong. Please try again.')
        }
      } else {
        toast.success('Subscribed! Welcome to the VoltEdge family 🎉')
        setEmail('')
      }
    } catch {
      toast.error('Failed to subscribe. Please try again.')
    } finally {
      setSubscribing(false)
    }
  }

  return (
    <footer className="bg-brand-surface border-t border-brand-border mt-auto">

      {/* ── Newsletter Strip ─────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-brand-accent/10 via-brand-blue/10 to-brand-accent/10 border-b border-brand-border">
        <div className="container-site py-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="font-display text-xl font-bold text-brand-text mb-1">
                Stay in the Loop
              </h3>
              <p className="text-brand-subtle text-sm">
                Get the latest deals, product launches and tech tips straight to your inbox.
              </p>
            </div>
            <form onSubmit={handleNewsletter} className="flex gap-2 w-full md:w-auto">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                className="input flex-1 md:w-72"
              />
              <button
                type="submit"
                disabled={subscribing}
                className="btn-primary whitespace-nowrap"
              >
                {subscribing ? 'Subscribing…' : (
                  <><span>Subscribe</span><ArrowRight className="w-4 h-4" /></>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* ── Main Footer ──────────────────────────────────────────────── */}
      <div className="container-site py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand column */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-brand-accent rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-brand-dark" fill="currentColor" />
              </div>
              <span className="font-display font-black text-xl">
                Volt<span className="text-brand-accent">Edge</span>
              </span>
            </Link>
            <p className="text-brand-subtle text-sm leading-relaxed mb-5">
              Kenya&apos;s premier electronics destination. Premium tech at unbeatable prices,
              with fast nationwide delivery and M-Pesa payments.
            </p>

            {/* Contact info */}
            <div className="space-y-2">
              <a href="tel:+254700000000" className="flex items-center gap-2 text-sm text-brand-subtle hover:text-brand-accent transition-colors">
                <Phone className="w-4 h-4 text-brand-accent flex-shrink-0" />
                +254 700 000 000
              </a>
              <a href="mailto:hello@voltedge.co.ke" className="flex items-center gap-2 text-sm text-brand-subtle hover:text-brand-accent transition-colors">
                <Mail className="w-4 h-4 text-brand-accent flex-shrink-0" />
                hello@voltedge.co.ke
              </a>
              <p className="flex items-center gap-2 text-sm text-brand-subtle">
                <MapPin className="w-4 h-4 text-brand-accent flex-shrink-0" />
                Westlands, Nairobi, Kenya
              </p>
            </div>
          </div>

          {/* Shop links */}
          <div>
            <h4 className="font-display font-bold text-brand-text mb-4 text-sm uppercase tracking-wider">
              Shop
            </h4>
            <ul className="space-y-2.5">
              {SHOP_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-brand-subtle hover:text-brand-accent transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info links */}
          <div>
            <h4 className="font-display font-bold text-brand-text mb-4 text-sm uppercase tracking-wider">
              Information
            </h4>
            <ul className="space-y-2.5">
              {INFO_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-brand-subtle hover:text-brand-accent transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Payment & Delivery */}
          <div>
            <h4 className="font-display font-bold text-brand-text mb-4 text-sm uppercase tracking-wider">
              We Accept
            </h4>
            <div className="space-y-3">
              {/* M-Pesa badge */}
              <div className="flex items-center gap-3 bg-brand-elevated rounded-xl px-4 py-3 border border-brand-border">
                <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center text-white font-bold text-xs">M</div>
                <div>
                  <p className="text-sm font-semibold text-brand-text">M-Pesa</p>
                  <p className="text-xs text-brand-subtle">STK Push · Instant</p>
                </div>
              </div>
              {/* Delivery info */}
              <div className="bg-brand-elevated rounded-xl px-4 py-3 border border-brand-border">
                <p className="text-sm font-semibold text-brand-text mb-1">Nationwide Delivery</p>
                <p className="text-xs text-brand-subtle">Nairobi Metro — KSh 200</p>
                <p className="text-xs text-brand-subtle">Upcountry — KSh 400</p>
              </div>
            </div>

            {/* Social links */}
            <div className="flex items-center gap-2 mt-5">
              {SOCIAL_LINKS.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-8 h-8 rounded-lg bg-brand-elevated border border-brand-border flex items-center justify-center text-brand-subtle hover:text-brand-accent hover:border-brand-accent transition-all duration-200"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom Bar ───────────────────────────────────────────────── */}
      <div className="border-t border-brand-border">
        <div className="container-site py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-brand-subtle">
            © {new Date().getFullYear()} VoltEdge Kenya. All rights reserved.
          </p>
          <p className="text-xs text-brand-subtle">
            Built with ❤️ in Nairobi — Powered by M-Pesa
          </p>
        </div>
      </div>
    </footer>
  )
}
