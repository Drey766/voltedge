'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Zap, ShoppingCart, Heart, Menu, X, Search,
  User, LogOut, LayoutDashboard, Package, ChevronDown,
} from 'lucide-react'
import { useCart }     from '@/context/CartContext'
import { useWishlist } from '@/context/WishlistContext'
import { useAuth }     from '@/context/AuthContext'
import { cn }          from '@/lib/utils'
import AuthModal       from '@/components/ui/AuthModal'
import CartDrawer      from '@/components/cart/CartDrawer'

const NAV_LINKS = [
  { label: 'Shop',    href: '/shop' },
  { label: 'Blog',    href: '/blog' },
  { label: 'Contact', href: '/contact' },
]

export default function Navbar() {
  const pathname = usePathname()
  const { itemCount: cartCount } = useCart()
  const { itemCount: wishCount } = useWishlist()
  const { user, profile, isAdmin, signOut } = useAuth()

  const [scrolled,     setScrolled]     = useState(false)
  const [mobileOpen,   setMobileOpen]   = useState(false)
  const [authOpen,     setAuthOpen]     = useState(false)
  const [cartOpen,     setCartOpen]     = useState(false)
  const [userDropOpen, setUserDropOpen] = useState(false)
  const [searchOpen,   setSearchOpen]   = useState(false)
  const [searchQuery,  setSearchQuery]  = useState('')

  const dropdownRef = useRef<HTMLDivElement>(null)

  // Detect scroll for navbar background transition
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close mobile menu on route change
  useEffect(() => { setMobileOpen(false) }, [pathname])

  // Close user dropdown when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setUserDropOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      window.location.href = `/shop?search=${encodeURIComponent(searchQuery.trim())}`
      setSearchOpen(false)
      setSearchQuery('')
    }
  }

  return (
    <>
      {/* ── Main Navbar ─────────────────────────────────────────────── */}
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          // Transparent at top, frosted glass when scrolled
          scrolled
            ? 'bg-brand-dark/90 backdrop-blur-xl border-b border-brand-border shadow-dropdown'
            : 'bg-transparent'
        )}
      >
        <div className="container-site">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 bg-brand-accent rounded-lg flex items-center justify-center group-hover:shadow-accent transition-all duration-300">
                <Zap className="w-5 h-5 text-brand-dark" fill="currentColor" />
              </div>
              <span className="font-display font-black text-xl tracking-tight">
                Volt<span className="text-brand-accent">Edge</span>
              </span>
            </Link>

            {/* Desktop Nav Links */}
            <nav className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                    pathname === link.href || pathname.startsWith(link.href + '/')
                      ? 'text-brand-accent bg-brand-accent/10'
                      : 'text-brand-subtle hover:text-brand-text hover:bg-brand-elevated'
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-1">

              {/* Search toggle */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="btn-ghost p-2 rounded-lg"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Wishlist */}
              <Link href="/wishlist" className="btn-ghost p-2 rounded-lg relative" aria-label="Wishlist">
                <Heart className="w-5 h-5" />
                {wishCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-brand-danger text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {wishCount > 9 ? '9+' : wishCount}
                  </span>
                )}
              </Link>

              {/* Cart */}
              <button
                onClick={() => setCartOpen(true)}
                className="btn-ghost p-2 rounded-lg relative"
                aria-label="Cart"
              >
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-brand-accent text-brand-dark text-[10px] font-bold rounded-full flex items-center justify-center animate-glow-pulse">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </button>

              {/* Auth / User Menu */}
              {user ? (
                <div className="relative hidden md:block" ref={dropdownRef}>
                  <button
                    onClick={() => setUserDropOpen(!userDropOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-brand-elevated transition-colors duration-200"
                  >
                    <div className="w-7 h-7 rounded-full bg-brand-accent/20 border border-brand-accent/40 flex items-center justify-center">
                      <User className="w-4 h-4 text-brand-accent" />
                    </div>
                    <span className="text-sm text-brand-text font-medium max-w-[100px] truncate">
                      {profile?.full_name?.split(' ')[0] ?? 'Account'}
                    </span>
                    <ChevronDown className={cn('w-4 h-4 text-brand-subtle transition-transform', userDropOpen && 'rotate-180')} />
                  </button>

                  {userDropOpen && (
                    <div className="absolute right-0 top-full mt-2 w-52 glass rounded-xl shadow-dropdown overflow-hidden">
                      {isAdmin && (
                        <Link
                          href="/admin"
                          onClick={() => setUserDropOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 text-sm text-brand-text hover:bg-brand-elevated transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4 text-brand-accent" />
                          Admin Dashboard
                        </Link>
                      )}
                      <Link
                        href="/orders"
                        onClick={() => setUserDropOpen(false)}
                        className="flex items-center gap-3 px-4 py-3 text-sm text-brand-text hover:bg-brand-elevated transition-colors"
                      >
                        <Package className="w-4 h-4 text-brand-subtle" />
                        My Orders
                      </Link>
                      <div className="divider" />
                      <button
                        onClick={() => { signOut(); setUserDropOpen(false) }}
                        className="flex items-center gap-3 px-4 py-3 text-sm text-brand-danger hover:bg-brand-elevated transition-colors w-full text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => setAuthOpen(true)}
                  className="hidden md:flex btn-primary py-2 px-4 text-sm"
                >
                  Sign In
                </button>
              )}

              {/* Mobile menu toggle */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="md:hidden btn-ghost p-2 rounded-lg"
                aria-label="Menu"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Search Bar (expands below navbar) */}
          {searchOpen && (
            <div className="pb-3">
              <form onSubmit={handleSearchSubmit} className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-subtle" />
                <input
                  autoFocus
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search laptops, phones, accessories..."
                  className="input pl-10 pr-24"
                />
                <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 btn-primary py-1.5 px-4 text-xs">
                  Search
                </button>
              </form>
            </div>
          )}
        </div>

        {/* ── Mobile Menu ───────────────────────────────────────────── */}
        {mobileOpen && (
          <div className="md:hidden bg-brand-surface border-t border-brand-border">
            <div className="container-site py-4 flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'px-4 py-3 rounded-lg text-sm font-medium transition-colors',
                    pathname === link.href
                      ? 'text-brand-accent bg-brand-accent/10'
                      : 'text-brand-subtle hover:text-brand-text hover:bg-brand-elevated'
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <div className="divider my-2" />
              {user ? (
                <>
                  {isAdmin && (
                    <Link href="/admin" className="flex items-center gap-3 px-4 py-3 text-sm text-brand-text">
                      <LayoutDashboard className="w-4 h-4 text-brand-accent" /> Admin Dashboard
                    </Link>
                  )}
                  <button
                    onClick={signOut}
                    className="flex items-center gap-3 px-4 py-3 text-sm text-brand-danger w-full text-left"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </>
              ) : (
                <button onClick={() => { setAuthOpen(true); setMobileOpen(false) }} className="btn-primary w-full mt-2">
                  Sign In / Register
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Spacer so content doesn't hide behind fixed navbar */}
      <div className="h-16" />

      {/* ── Modals & Drawers ─────────────────────────────────────────── */}
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  )
}
