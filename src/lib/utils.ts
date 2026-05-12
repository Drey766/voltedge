import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { KenyaCounty } from '@/types'

// ─────────────────────────────────────────────────────────────────────────────
// Class Name Utility
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Merges Tailwind class names safely, resolving conflicts.
 * Usage: cn('px-4 py-2', condition && 'bg-brand-accent', className)
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ─────────────────────────────────────────────────────────────────────────────
// Price Formatting
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Formats a number as Kenyan Shillings.
 * e.g. formatPrice(45000) → "KSh 45,000"
 */
export function formatPrice(amount: number): string {
  return `KSh ${amount.toLocaleString('en-KE')}`
}

/**
 * Calculates the discount percentage between original and sale price.
 * e.g. getDiscountPercent(80000, 65000) → 19
 */
export function getDiscountPercent(original: number, sale: number): number {
  return Math.round(((original - sale) / original) * 100)
}

// ─────────────────────────────────────────────────────────────────────────────
// String Utilities
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Converts a product name to a URL-friendly slug.
 * e.g. slugify("Samsung Galaxy S24 Ultra") → "samsung-galaxy-s24-ultra"
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')  // Remove special characters except hyphens
    .replace(/\s+/g, '-')       // Replace spaces with hyphens
    .replace(/-+/g, '-')        // Collapse multiple hyphens
    .trim()
}

/**
 * Truncates text to a max length and appends ellipsis.
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trimEnd() + '…'
}

/**
 * Capitalises the first letter of a string.
 */
export function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

// ─────────────────────────────────────────────────────────────────────────────
// Date Formatting
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Formats an ISO date string for display.
 * e.g. formatDate("2024-11-15T10:30:00Z") → "15 November 2024"
 */
export function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

/**
 * Returns a relative time string.
 * e.g. "3 days ago", "just now"
 */
export function timeAgo(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime()
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1)   return 'just now'
  if (minutes < 60)  return `${minutes} minute${minutes === 1 ? '' : 's'} ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24)    return `${hours} hour${hours === 1 ? '' : 's'} ago`
  const days = Math.floor(hours / 24)
  if (days < 30)     return `${days} day${days === 1 ? '' : 's'} ago`
  return formatDate(isoString)
}

// ─────────────────────────────────────────────────────────────────────────────
// Shipping Logic
// ─────────────────────────────────────────────────────────────────────────────

/** Flat shipping rates in KES */
export const SHIPPING_RATES = {
  nairobi:   200,
  upcountry: 400,
} as const

/**
 * Returns shipping cost based on county zone.
 */
export function getShippingCost(county: string): number {
  const countyData = KENYA_COUNTIES.find(
    (c) => c.name.toLowerCase() === county.toLowerCase()
  )
  if (!countyData) return SHIPPING_RATES.upcountry
  return SHIPPING_RATES[countyData.shipping_zone]
}

// ─────────────────────────────────────────────────────────────────────────────
// Kenya Counties — Full List with Shipping Zones
// ─────────────────────────────────────────────────────────────────────────────

/**
 * All 47 Kenya counties with their delivery zone.
 * Nairobi Metro zone (200 KSh): Nairobi, Kiambu, Machakos, Kajiado, Murang'a
 * All others are upcountry (400 KSh).
 */
export const KENYA_COUNTIES: KenyaCounty[] = [
  // ── Nairobi Metro Zone (KSh 200) ──────────────────────────────────
  { name: 'Nairobi',    shipping_zone: 'nairobi' },
  { name: 'Kiambu',     shipping_zone: 'nairobi' },
  { name: 'Machakos',   shipping_zone: 'nairobi' },
  { name: 'Kajiado',    shipping_zone: 'nairobi' },
  { name: "Murang'a",   shipping_zone: 'nairobi' },

  // ── Upcountry (KSh 400) ───────────────────────────────────────────
  { name: 'Mombasa',       shipping_zone: 'upcountry' },
  { name: 'Kwale',         shipping_zone: 'upcountry' },
  { name: 'Kilifi',        shipping_zone: 'upcountry' },
  { name: 'Tana River',    shipping_zone: 'upcountry' },
  { name: 'Lamu',          shipping_zone: 'upcountry' },
  { name: 'Taita Taveta',  shipping_zone: 'upcountry' },
  { name: 'Garissa',       shipping_zone: 'upcountry' },
  { name: 'Wajir',         shipping_zone: 'upcountry' },
  { name: 'Mandera',       shipping_zone: 'upcountry' },
  { name: 'Marsabit',      shipping_zone: 'upcountry' },
  { name: 'Isiolo',        shipping_zone: 'upcountry' },
  { name: 'Meru',          shipping_zone: 'upcountry' },
  { name: 'Tharaka Nithi', shipping_zone: 'upcountry' },
  { name: 'Embu',          shipping_zone: 'upcountry' },
  { name: 'Kitui',         shipping_zone: 'upcountry' },
  { name: 'Makueni',       shipping_zone: 'upcountry' },
  { name: 'Nyandarua',     shipping_zone: 'upcountry' },
  { name: 'Nyeri',         shipping_zone: 'upcountry' },
  { name: 'Kirinyaga',     shipping_zone: 'upcountry' },
  { name: 'Kakamega',      shipping_zone: 'upcountry' },
  { name: 'Vihiga',        shipping_zone: 'upcountry' },
  { name: 'Bungoma',       shipping_zone: 'upcountry' },
  { name: 'Busia',         shipping_zone: 'upcountry' },
  { name: 'Siaya',         shipping_zone: 'upcountry' },
  { name: 'Kisumu',        shipping_zone: 'upcountry' },
  { name: 'Homa Bay',      shipping_zone: 'upcountry' },
  { name: 'Migori',        shipping_zone: 'upcountry' },
  { name: 'Kisii',         shipping_zone: 'upcountry' },
  { name: 'Nyamira',       shipping_zone: 'upcountry' },
  { name: 'Narok',         shipping_zone: 'upcountry' },
  { name: 'Kericho',       shipping_zone: 'upcountry' },
  { name: 'Bomet',         shipping_zone: 'upcountry' },
  { name: 'Nakuru',        shipping_zone: 'upcountry' },
  { name: 'Nandi',         shipping_zone: 'upcountry' },
  { name: 'Baringo',       shipping_zone: 'upcountry' },
  { name: 'Laikipia',      shipping_zone: 'upcountry' },
  { name: 'Samburu',       shipping_zone: 'upcountry' },
  { name: 'Trans Nzoia',   shipping_zone: 'upcountry' },
  { name: 'Uasin Gishu',   shipping_zone: 'upcountry' },
  { name: 'Elgeyo Marakwet', shipping_zone: 'upcountry' },
  { name: 'West Pokot',    shipping_zone: 'upcountry' },
  { name: 'Turkana',       shipping_zone: 'upcountry' },
]

// ─────────────────────────────────────────────────────────────────────────────
// Product Category Labels
// ─────────────────────────────────────────────────────────────────────────────

export const CATEGORY_LABELS: Record<string, string> = {
  laptops:      'Laptops & Computers',
  smartphones:  'Smartphones',
  tablets:      'Tablets',
  accessories:  'Accessories',
  audio:        'Audio',
  networking:   'Networking',
  gaming:       'Gaming',
  printers:     'Printers & Scanners',
}

export const CATEGORIES = Object.keys(CATEGORY_LABELS)

// ─────────────────────────────────────────────────────────────────────────────
// Stock Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns true if stock count is low (≤5 units).
 */
export function isLowStock(count: number | null): boolean {
  return count !== null && count > 0 && count <= 5
}

// ─────────────────────────────────────────────────────────────────────────────
// URL Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Builds the canonical product URL.
 */
export function productUrl(slug: string): string {
  return `/shop/${slug}`
}

/**
 * Builds the canonical blog post URL.
 */
export function blogUrl(slug: string): string {
  return `/blog/${slug}`
}
