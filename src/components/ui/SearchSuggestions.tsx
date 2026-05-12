'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Search, X, Loader2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { Product } from '@/types'
import { formatPrice, productUrl } from '@/lib/utils'

interface SearchSuggestionsProps {
  onClose?: () => void
  className?: string
}

export default function SearchSuggestions({ onClose, className }: SearchSuggestionsProps) {
  const router  = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const wrapRef  = useRef<HTMLDivElement>(null)

  const [query,       setQuery]       = useState('')
  const [results,     setResults]     = useState<Product[]>([])
  const [loading,     setLoading]     = useState(false)
  const [showResults, setShowResults] = useState(false)

  // Debounced search
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([])
      setShowResults(false)
      return
    }

    setLoading(true)
    const timer = setTimeout(async () => {
      const { data } = await supabase
        .from('products')
        .select('id, name, slug, images, price, spec_subtitle, category')
        .ilike('name', `%${query.trim()}%`)
        .eq('in_stock', true)
        .limit(6)

      setResults((data ?? []) as Product[])
      setShowResults(true)
      setLoading(false)
    }, 280) // 280ms debounce

    return () => clearTimeout(timer)
  }, [query])

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setShowResults(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Auto-focus
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    router.push(`/shop?search=${encodeURIComponent(query.trim())}`)
    setShowResults(false)
    onClose?.()
  }

  const handleSelect = (slug: string) => {
    router.push(productUrl(slug))
    setShowResults(false)
    setQuery('')
    onClose?.()
  }

  return (
    <div ref={wrapRef} className={`relative ${className ?? ''}`}>
      {/* Search input */}
      <form onSubmit={handleSubmit}>
        <div className="relative">
          {loading
            ? <Loader2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-accent animate-spin" />
            : <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-subtle" />
          }
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => results.length > 0 && setShowResults(true)}
            placeholder="Search laptops, phones, accessories…"
            className="input pl-10 pr-10"
          />
          {query && (
            <button
              type="button"
              onClick={() => { setQuery(''); setResults([]); setShowResults(false) }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-subtle hover:text-brand-text"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </form>

      {/* Suggestions dropdown */}
      {showResults && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-brand-surface border border-brand-border rounded-xl shadow-dropdown overflow-hidden z-50">
          {results.map((product) => (
            <button
              key={product.id}
              onClick={() => handleSelect(product.slug)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-brand-elevated transition-colors text-left"
            >
              {/* Tiny thumbnail */}
              <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-brand-elevated flex-shrink-0">
                {product.images?.[0] && (
                  <Image src={product.images[0]} alt={product.name} fill className="object-cover" sizes="40px" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-brand-text truncate">{product.name}</p>
                {product.spec_subtitle && (
                  <p className="text-xs text-brand-subtle truncate">{product.spec_subtitle}</p>
                )}
              </div>
              <span className="text-sm font-bold text-brand-accent flex-shrink-0">
                {formatPrice(product.price)}
              </span>
            </button>
          ))}

          {/* View all results link */}
          <button
            onClick={handleSubmit}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm text-brand-accent hover:bg-brand-elevated transition-colors border-t border-brand-border"
          >
            <Search className="w-4 h-4" />
            View all results for &ldquo;{query}&rdquo;
          </button>
        </div>
      )}

      {/* No results state */}
      {showResults && results.length === 0 && !loading && query.length >= 2 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-brand-surface border border-brand-border rounded-xl shadow-dropdown px-4 py-6 text-center z-50">
          <p className="text-sm text-brand-subtle">No products found for &ldquo;{query}&rdquo;</p>
          <p className="text-xs text-brand-subtle/60 mt-1">Try a different keyword</p>
        </div>
      )}
    </div>
  )
}
