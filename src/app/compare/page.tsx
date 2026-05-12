'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { X, Plus, GitCompare, ShoppingCart, Star } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { Product } from '@/types'
import { useCart } from '@/context/CartContext'
import { formatPrice, cn } from '@/lib/utils'
import toast from 'react-hot-toast'

const MAX_COMPARE = 3

export default function ComparePage() {
  const { addItem } = useCart()
  const [compareIds,  setCompareIds]  = useState<string[]>([])
  const [products,    setProducts]    = useState<Product[]>([])
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [pickerOpen,  setPickerOpen]  = useState(false)
  const [search,      setSearch]      = useState('')
  const [loading,     setLoading]     = useState(false)

  // Load compare list from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('voltedge_compare')
    if (stored) {
      try { setCompareIds(JSON.parse(stored)) } catch { /* ignore */ }
    }
  }, [])

  // Persist compare list
  useEffect(() => {
    localStorage.setItem('voltedge_compare', JSON.stringify(compareIds))
  }, [compareIds])

  // Fetch selected products
  useEffect(() => {
    if (!compareIds.length) { setProducts([]); return }
    setLoading(true)
    supabase
      .from('products')
      .select('*')
      .in('id', compareIds)
      .then(({ data }) => {
        setProducts((data ?? []) as Product[])
        setLoading(false)
      })
  }, [compareIds])

  // Fetch all products for picker
  useEffect(() => {
    if (!pickerOpen) return
    supabase
      .from('products')
      .select('id, name, images, category, price, spec_subtitle')
      .order('name')
      .then(({ data }) => setAllProducts((data ?? []) as Product[]))
  }, [pickerOpen])

  const removeProduct = (id: string) => setCompareIds((prev) => prev.filter((i) => i !== id))
  const addProduct    = (id: string) => {
    if (compareIds.includes(id)) { toast.error('Already in comparison'); return }
    if (compareIds.length >= MAX_COMPARE) { toast.error(`Max ${MAX_COMPARE} products`); return }
    setCompareIds((prev) => [...prev, id])
    setPickerOpen(false)
  }

  // Collect all unique spec keys across selected products
  const allSpecKeys = Array.from(
    new Set(products.flatMap((p) => Object.keys(p.specs ?? {})))
  )

  const filteredPicker = allProducts.filter(
    (p) => !compareIds.includes(p.id) &&
      p.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="container-site section-padding">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
        <div>
          <div className="section-tag mb-2">
            <GitCompare className="w-3 h-3" /> Compare Products
          </div>
          <h1 className="text-display-md font-display font-black text-brand-text">
            Side-by-Side Comparison
          </h1>
          <p className="text-brand-subtle text-sm mt-1">Compare up to {MAX_COMPARE} products at once</p>
        </div>
        {compareIds.length < MAX_COMPARE && (
          <button onClick={() => setPickerOpen(true)} className="btn-primary">
            <Plus className="w-4 h-4" /> Add Product
          </button>
        )}
      </div>

      {products.length === 0 && !loading ? (
        <div className="text-center py-24">
          <GitCompare className="w-16 h-16 text-brand-muted mx-auto mb-5" />
          <h2 className="text-xl font-display font-bold text-brand-text mb-3">No Products to Compare</h2>
          <p className="text-brand-subtle mb-6 text-sm">Add products to compare their specs side by side</p>
          <button onClick={() => setPickerOpen(true)} className="btn-primary">
            <Plus className="w-4 h-4" /> Add Your First Product
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px]">

            {/* Product header row */}
            <thead>
              <tr>
                <th className="w-40 text-left pb-6 pr-4 text-sm text-brand-subtle font-medium align-bottom">
                  Product
                </th>
                {products.map((p) => (
                  <th key={p.id} className="pb-6 px-3 align-top">
                    <div className="card p-4 text-left relative">
                      {/* Remove button */}
                      <button
                        onClick={() => removeProduct(p.id)}
                        className="absolute top-3 right-3 w-6 h-6 bg-brand-danger/10 text-brand-danger rounded-full flex items-center justify-center hover:bg-brand-danger hover:text-white transition-all"
                      >
                        <X className="w-3 h-3" />
                      </button>
                      {/* Thumbnail */}
                      <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-brand-elevated mb-3">
                        {p.images[0] && (
                          <Image src={p.images[0]} alt={p.name} fill className="object-cover" />
                        )}
                      </div>
                      <p className="font-semibold text-brand-text text-sm line-clamp-2 mb-1">{p.name}</p>
                      {p.spec_subtitle && (
                        <p className="text-xs text-brand-subtle mb-2 line-clamp-1">{p.spec_subtitle}</p>
                      )}
                      {/* Rating */}
                      {p.review_count > 0 && (
                        <div className="flex items-center gap-1 mb-2">
                          <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                          <span className="text-xs text-brand-subtle">{p.rating.toFixed(1)}</span>
                        </div>
                      )}
                      <p className="text-brand-accent font-black text-base mb-3">{formatPrice(p.price)}</p>
                      <button
                        onClick={() => { addItem(p); toast.success('Added to cart') }}
                        className="btn-primary w-full py-2 text-xs"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" /> Add to Cart
                      </button>
                    </div>
                  </th>
                ))}
                {/* Empty slot(s) */}
                {compareIds.length < MAX_COMPARE && (
                  <th className="pb-6 px-3 align-top">
                    <button
                      onClick={() => setPickerOpen(true)}
                      className="w-full aspect-square border-2 border-dashed border-brand-border hover:border-brand-accent rounded-2xl flex flex-col items-center justify-center gap-2 text-brand-subtle hover:text-brand-accent transition-all duration-200 p-6 min-h-[200px]"
                    >
                      <Plus className="w-8 h-8" />
                      <span className="text-sm font-medium">Add Product</span>
                    </button>
                  </th>
                )}
              </tr>
            </thead>

            {/* Specs rows */}
            <tbody>
              {/* Price row */}
              <tr className="border-t border-brand-border">
                <td className="py-4 pr-4 text-sm font-semibold text-brand-subtle">Price</td>
                {products.map((p) => (
                  <td key={p.id} className="py-4 px-3 text-sm font-bold text-brand-accent text-center">
                    {formatPrice(p.price)}
                    {p.original_price && (
                      <span className="block text-xs text-brand-subtle line-through font-normal">
                        {formatPrice(p.original_price)}
                      </span>
                    )}
                  </td>
                ))}
                {compareIds.length < MAX_COMPARE && <td />}
              </tr>

              {/* Category row */}
              <tr className="border-t border-brand-border bg-brand-elevated/30">
                <td className="py-4 pr-4 text-sm font-semibold text-brand-subtle">Category</td>
                {products.map((p) => (
                  <td key={p.id} className="py-4 px-3 text-sm text-brand-text text-center capitalize">
                    {p.category}
                  </td>
                ))}
                {compareIds.length < MAX_COMPARE && <td />}
              </tr>

              {/* In Stock row */}
              <tr className="border-t border-brand-border">
                <td className="py-4 pr-4 text-sm font-semibold text-brand-subtle">Availability</td>
                {products.map((p) => (
                  <td key={p.id} className="py-4 px-3 text-sm text-center">
                    <span className={cn(
                      'inline-block px-2 py-0.5 rounded-full text-xs font-semibold',
                      p.in_stock ? 'bg-brand-success/20 text-brand-success' : 'bg-brand-danger/20 text-brand-danger'
                    )}>
                      {p.in_stock ? 'In Stock' : 'Out of Stock'}
                    </span>
                  </td>
                ))}
                {compareIds.length < MAX_COMPARE && <td />}
              </tr>

              {/* Dynamic spec rows */}
              {allSpecKeys.map((key, idx) => (
                <tr
                  key={`spec-row-${idx}-${key}`}
                  className={cn('border-t border-brand-border', idx % 2 === 0 ? 'bg-brand-elevated/30' : '')}
                >
                  <td className="py-4 pr-4 text-sm font-semibold text-brand-subtle">{key}</td>
                  {products.map((p) => (
                    <td key={p.id} className="py-4 px-3 text-sm text-brand-text text-center">
                      {(p.specs as Record<string, string>)?.[key] ?? (
                        <span className="text-brand-muted">—</span>
                      )}
                    </td>
                  ))}
                  {compareIds.length < MAX_COMPARE && <td />}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Product Picker Modal ────────────────────────────────────────── */}
      {pickerOpen && (
        <>
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" onClick={() => setPickerOpen(false)} />
          <div className="fixed inset-x-4 top-20 bottom-20 z-50 max-w-xl mx-auto bg-brand-surface border border-brand-border rounded-2xl flex flex-col shadow-dropdown overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-brand-border">
              <h3 className="font-display font-bold text-brand-text">Choose a Product to Compare</h3>
              <button onClick={() => setPickerOpen(false)} className="btn-ghost p-1.5 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <div className="px-5 py-3 border-b border-brand-border">
              <input
                autoFocus
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="input"
              />
            </div>
            <div className="overflow-y-auto flex-1 p-4 space-y-2">
              {filteredPicker.map((p) => (
                <button
                  key={p.id}
                  onClick={() => addProduct(p.id)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-brand-elevated transition-colors text-left"
                >
                  <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-brand-elevated flex-shrink-0">
                    {p.images?.[0] && <Image src={p.images[0]} alt={p.name} fill className="object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-brand-text truncate">{p.name}</p>
                    <p className="text-xs text-brand-subtle capitalize">{p.category} · {formatPrice(p.price)}</p>
                  </div>
                  <Plus className="w-4 h-4 text-brand-accent flex-shrink-0" />
                </button>
              ))}
              {filteredPicker.length === 0 && (
                <p className="text-center text-brand-subtle text-sm py-8">No products found</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
