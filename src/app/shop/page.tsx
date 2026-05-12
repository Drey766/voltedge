'use client'

import React, { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Search, SlidersHorizontal, X, ChevronDown } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { Product, ProductCategory } from '@/types'
import { CATEGORY_LABELS, cn } from '@/lib/utils'
import ProductCard from '@/components/shop/ProductCard'

const SORT_OPTIONS = [
  { label: 'Newest First',     value: 'created_at-desc' },
  { label: 'Price: Low–High',  value: 'price-asc'       },
  { label: 'Price: High–Low',  value: 'price-desc'      },
  { label: 'Top Rated',        value: 'rating-desc'     },
]

const PRICE_RANGES = [
  { label: 'Under KSh 5,000',          min: 0,     max: 5000   },
  { label: 'KSh 5,000 – 15,000',       min: 5000,  max: 15000  },
  { label: 'KSh 15,000 – 40,000',      min: 15000, max: 40000  },
  { label: 'KSh 40,000 – 100,000',     min: 40000, max: 100000 },
  { label: 'Over KSh 100,000',         min: 100000,max: 9999999},
]

// Inner component that uses useSearchParams (must be wrapped in Suspense)
function ShopInner() {
  const searchParams = useSearchParams()
  const router       = useRouter()

  const [products,     setProducts]     = useState<Product[]>([])
  const [loading,      setLoading]      = useState(true)
  const [totalCount,   setTotalCount]   = useState(0)
  const [filterOpen,   setFilterOpen]   = useState(false)

  // Read filters from URL params
  const categoryParam = searchParams.get('category') as ProductCategory | null
  const searchParam   = searchParams.get('search') ?? ''
  const sortParam     = searchParams.get('sort')   ?? 'created_at-desc'
  const priceParam    = searchParams.get('price')  ?? ''

  const [searchInput, setSearchInput] = useState(searchParam)

  const updateParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) { params.set(key, value) } else { params.delete(key) }
    router.push(`/shop?${params.toString()}`)
  }

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true)

      let query = supabase.from('products').select('*', { count: 'exact' })

      if (categoryParam) query = query.eq('category', categoryParam)
      if (searchParam)   query = query.ilike('name', `%${searchParam}%`)

      if (priceParam) {
        const range = PRICE_RANGES.find((r) => r.label === priceParam)
        if (range) query = query.gte('price', range.min).lte('price', range.max)
      }

      const [sortField, sortDir] = sortParam.split('-')
      query = query.order(sortField, { ascending: sortDir === 'asc' })

      const { data, error, count } = await query.limit(24)
      if (!error && data) {
        setProducts(data as Product[])
        setTotalCount(count ?? 0)
      }
      setLoading(false)
    }

    fetchProducts()
  }, [categoryParam, searchParam, sortParam, priceParam])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    updateParam('search', searchInput.trim() || null)
  }

  return (
    <div className="container-site section-padding">

      {/* Page header */}
      <div className="mb-8">
        <div className="section-tag mb-2">All Products</div>
        <h1 className="text-display-md font-display font-black text-brand-text">
          {categoryParam ? CATEGORY_LABELS[categoryParam] : 'Shop Everything'}
        </h1>
        <p className="text-brand-subtle mt-1">{totalCount} products found</p>
      </div>

      {/* Search + Sort bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <form onSubmit={handleSearch} className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-subtle" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search products..."
            className="input pl-10"
          />
        </form>

        <div className="flex gap-3">
          {/* Mobile filter toggle */}
          <button
            onClick={() => setFilterOpen(!filterOpen)}
            className="btn-outline px-4 py-2.5 sm:hidden flex items-center gap-2"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>

          {/* Sort dropdown */}
          <div className="relative">
            <select
              value={sortParam}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="select pr-10 py-2.5"
            >
              {SORT_OPTIONS.map(({ label, value }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-subtle pointer-events-none" />
          </div>
        </div>
      </div>

      <div className="flex gap-8">
        {/* ── Sidebar Filters ─────────────────────────────────────────── */}
        <aside className={cn(
          'w-64 flex-shrink-0 space-y-6',
          'hidden sm:block',              // Desktop: always visible
          filterOpen && '!block'          // Mobile: toggleable
        )}>
          {/* Category filter */}
          <div className="card p-5">
            <h3 className="font-semibold text-brand-text text-sm mb-4">Category</h3>
            <div className="space-y-2">
              <button
                onClick={() => updateParam('category', null)}
                className={cn('w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                  !categoryParam ? 'bg-brand-accent/10 text-brand-accent' : 'text-brand-subtle hover:text-brand-text hover:bg-brand-elevated'
                )}
              >
                All Categories
              </button>
              {Object.entries(CATEGORY_LABELS).map(([slug, label]) => (
                <button
                  key={slug}
                  onClick={() => updateParam('category', slug)}
                  className={cn('w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                    categoryParam === slug ? 'bg-brand-accent/10 text-brand-accent' : 'text-brand-subtle hover:text-brand-text hover:bg-brand-elevated'
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Price range filter */}
          <div className="card p-5">
            <h3 className="font-semibold text-brand-text text-sm mb-4">Price Range</h3>
            <div className="space-y-2">
              <button
                onClick={() => updateParam('price', null)}
                className={cn('w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                  !priceParam ? 'bg-brand-accent/10 text-brand-accent' : 'text-brand-subtle hover:text-brand-text hover:bg-brand-elevated'
                )}
              >
                Any Price
              </button>
              {PRICE_RANGES.map(({ label }) => (
                <button
                  key={label}
                  onClick={() => updateParam('price', label)}
                  className={cn('w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                    priceParam === label ? 'bg-brand-accent/10 text-brand-accent' : 'text-brand-subtle hover:text-brand-text hover:bg-brand-elevated'
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Active filters summary */}
          {(categoryParam || searchParam || priceParam) && (
            <div className="card p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-brand-text text-sm">Active Filters</h3>
                <button
                  onClick={() => router.push('/shop')}
                  className="text-xs text-brand-danger hover:underline"
                >
                  Clear All
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {categoryParam && (
                  <span className="flex items-center gap-1 text-xs bg-brand-accent/10 text-brand-accent px-2 py-1 rounded-full">
                    {CATEGORY_LABELS[categoryParam]}
                    <button onClick={() => updateParam('category', null)}><X className="w-3 h-3" /></button>
                  </span>
                )}
                {searchParam && (
                  <span className="flex items-center gap-1 text-xs bg-brand-accent/10 text-brand-accent px-2 py-1 rounded-full">
                    &ldquo;{searchParam}&rdquo;
                    <button onClick={() => updateParam('search', null)}><X className="w-3 h-3" /></button>
                  </span>
                )}
              </div>
            </div>
          )}
        </aside>

        {/* ── Product Grid ──────────────────────────────────────────────── */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={`skeleton-shop-${i}`} className="card">
                  <div className="skeleton aspect-square rounded-t-2xl" />
                  <div className="p-4 space-y-2">
                    <div className="skeleton h-4 w-3/4 rounded" />
                    <div className="skeleton h-3 w-1/2 rounded" />
                    <div className="skeleton h-5 w-1/3 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-24">
              <p className="text-brand-subtle text-lg mb-2">No products found</p>
              <p className="text-brand-subtle/60 text-sm mb-6">Try adjusting your filters or search</p>
              <button onClick={() => router.push('/shop')} className="btn-outline">
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Outer component wraps inner in Suspense (required by Next.js for useSearchParams)
export default function ShopPage() {
  return (
    <Suspense fallback={
      <div className="container-site section-padding">
        <div className="skeleton h-10 w-48 rounded mb-8" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={`loading-${i}`} className="card">
              <div className="skeleton aspect-square rounded-t-2xl" />
              <div className="p-4 space-y-2">
                <div className="skeleton h-4 w-3/4 rounded" />
                <div className="skeleton h-5 w-1/3 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    }>
      <ShopInner />
    </Suspense>
  )
}
