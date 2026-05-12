import type { Metadata } from 'next'
import { Toaster } from 'react-hot-toast'
import './globals.css'

import { AuthProvider }     from '@/context/AuthContext'
import { CartProvider }     from '@/context/CartContext'
import { WishlistProvider } from '@/context/WishlistContext'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

// NOTE: We intentionally do NOT use next/font/google here.
// On Windows, next/font fetches font files from Google at dev-server startup.
// If that request times out (firewall, slow DNS, etc.) it crashes the entire
// layout chunk with: ChunkLoadError: Loading chunk app/layout failed.
// Fonts are loaded instead via @import in globals.css — safe, cached by browser.

// ── Site Metadata ─────────────────────────────────────────────────────────────
export const metadata: Metadata = {
  title: {
    default:  'VoltEdge — Power Your World',
    template: '%s | VoltEdge',
  },
  description:
    "Kenya's premier electronics store. Shop laptops, smartphones, tablets, audio and accessories with fast nationwide delivery and M-Pesa payments.",
  keywords: [
    'electronics Kenya', 'laptops Nairobi', 'smartphones Kenya',
    'buy laptop online Kenya', 'VoltEdge', 'tablets Kenya',
    'headphones Kenya', 'M-Pesa shopping',
  ],
  authors: [{ name: 'VoltEdge' }],
  creator: 'VoltEdge',
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? 'https://voltedge.co.ke'
  ),
  openGraph: {
    type:        'website',
    locale:      'en_KE',
    url:         process.env.NEXT_PUBLIC_SITE_URL ?? 'https://voltedge.co.ke',
    siteName:    'VoltEdge',
    title:       'VoltEdge — Power Your World',
    description: "Kenya's premier electronics store. Laptops, phones, tablets and accessories.",
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'VoltEdge' }],
  },
  twitter: {
    card:        'summary_large_image',
    title:       'VoltEdge — Power Your World',
    description: "Kenya's premier electronics store.",
    images:      ['/og-image.png'],
  },
  robots: {
    index:  true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        {/*
          Provider order matters:
          AuthProvider — outermost (cart/wishlist may need user info)
          CartProvider — needs auth for order placement
          WishlistProvider — needs auth for sync
        */}
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>

              {/* Global sticky navigation */}
              <Navbar />

              {/* Page content — flex-1 pushes footer to bottom */}
              <main className="flex-1">
                {children}
              </main>

              {/* Site-wide footer */}
              <Footer />

              {/*
                Toast notification system.
                position="bottom-right" keeps it out of the way on mobile.
              */}
              <Toaster
                position="bottom-right"
                toastOptions={{
                  duration: 3000,
                  style: {
                    background: '#13131A',      // brand-surface
                    color:      '#E2E8F0',      // brand-text
                    border:     '1px solid #1E1E2E', // brand-border
                    borderRadius: '12px',
                    fontSize: '14px',
                  },
                  success: {
                    iconTheme: { primary: '#06B6D4', secondary: '#0A0A0F' },
                  },
                  error: {
                    iconTheme: { primary: '#EF4444', secondary: '#fff' },
                  },
                }}
              />

            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
