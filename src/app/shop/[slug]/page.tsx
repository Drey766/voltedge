'use client'

import React, { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import {
  ShoppingCart, Heart, Star, ChevronLeft, ChevronRight,
  Check, AlertTriangle, Share2, ArrowRight,
} from 'lucide-react'
import { supabase }    from '@/lib/supabase'
import type { Product } from '@/types'
import { useCart }     from '@/context/CartContext'
import { useWishlist } from '@/context/WishlistContext'
import {
  formatPrice, getDiscountPercent, isLowStock, cn,
} from '@/lib/utils'
import ProductCard from '@/components/shop/ProductCard'
import toast       from 'react-hot-toast'

export default function ProductDetailPage() {
  const { slug }   = useParams<{ slug: string }>()
  const { addItem, isInCart }        = useCart()
  const { toggleItem, isInWishlist } = useWishlist()

  const [product,    setProduct]    = useState<Product | null>(null)
  const [related,    setRelated]    = useState<Product[]>([])
  const [loading,    setLoading]    = useState(true)
  const [activeImg,  setActiveImg]  = useState(0)
  const [quantity,   setQuantity]   = useState(1)

  useEffect(() => {
    if (!slug) return
    const fetch = async () => {
      setLoading(true)
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('slug', slug)
        .single()

      if (data) {
        setProduct(data as Product)
        // Fetch related products in same category
        const { data: rel } = await supabase
          .from('products')
          .select('*')
          .eq('category', data.category)
          .neq('id', data.id)
          .limit(4)
        setRelated((rel ?? []) as Product[])
      }
      setLoading(false)
    }
    fetch()
  }, [slug])

  if (loading) return (
    <div className="container-site section-padding">
      <div className="grid md:grid-cols-2 gap-12">
        <div className="skeleton aspect-square rounded-2xl" />
        <div className="space-y-4">
          <div className="skeleton h-8 w-3/4 rounded" />
          <div className="skeleton h-5 w-1/2 rounded" />
          <div className="skeleton h-10 w-1/3 rounded" />
          <div className="skeleton h-32 w-full rounded" />
        </div>
      </div>
    </div>
  )

  if (!product) return (
    <div className="container-site section-padding text-center">
      <p className="text-brand-subtle text-lg mb-4">Product not found.</p>
      <Link href="/shop" className="btn-primary">Back to Shop</Link>
    </div>
  )

  const inCart     = isInCart(product.id)
  const inWishlist = isInWishlist(product.id)
  const isOnSale   = product.original_price && product.original_price > product.price
  const lowStock   = isLowStock(product.stock_count)

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) addItem(product)
    toast.success(`${product.name.split(' ').slice(0, 3).join(' ')} added to cart`)
  }

  const handleShare = async () => {
    try {
      await navigator.share({ title: product.name, url: window.location.href })
    } catch {
      navigator.clipboard.writeText(window.location.href)
      toast.success('Link copied!')
    }
  }

  return (
    <>
      <div className="container-site section-padding">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-brand-subtle mb-8">
          <Link href="/" className="hover:text-brand-accent">Home</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-brand-accent">Shop</Link>
          <span>/</span>
          <span className="text-brand-text line-clamp-1">{product.name}</span>
        </nav>

        <div className="grid md:grid-cols-2 gap-12">

          {/* ── Image Gallery ──────────────────────────────────────────── */}
          <div className="space-y-4">
            {/* Main image */}
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-brand-surface border border-brand-border group">
              {product.images[activeImg] ? (
                <Image
                  src={product.images[activeImg]}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  priority
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-brand-muted">No image</div>
              )}

              {/* Prev/Next arrows */}
              {product.images.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveImg((p) => (p - 1 + product.images.length) % product.images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 glass rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <ChevronLeft className="w-5 h-5 text-brand-text" />
                  </button>
                  <button
                    onClick={() => setActiveImg((p) => (p + 1) % product.images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 glass rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <ChevronRight className="w-5 h-5 text-brand-text" />
                  </button>
                </>
              )}

              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {product.is_new  && <span className="badge-new">New</span>}
                {isOnSale        && <span className="badge-sale">-{getDiscountPercent(product.original_price!, product.price)}%</span>}
              </div>
            </div>

            {/* Thumbnail strip */}
            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-1">
                {product.images.map((img, i) => (
                  <button
                    key={`thumb-${i}`}
                    onClick={() => setActiveImg(i)}
                    className={cn(
                      'relative w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all',
                      activeImg === i ? 'border-brand-accent' : 'border-brand-border hover:border-brand-accent/50'
                    )}
                  >
                    <Image src={img} alt={`View ${i + 1}`} fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Product Info ───────────────────────────────────────────── */}
          <div>
            {/* Rating */}
            {product.review_count > 0 && (
              <div className="flex items-center gap-2 mb-3">
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={`rating-star-${i}`} className={cn('w-4 h-4', i < Math.round(product.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-brand-muted')} />
                  ))}
                </div>
                <span className="text-sm text-brand-subtle">{product.rating.toFixed(1)} ({product.review_count} reviews)</span>
              </div>
            )}

            <h1 className="text-2xl md:text-3xl font-display font-black text-brand-text mb-2">
              {product.name}
            </h1>
            {product.spec_subtitle && (
              <p className="text-brand-subtle text-sm mb-4">{product.spec_subtitle}</p>
            )}

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-3xl font-black text-brand-accent">{formatPrice(product.price)}</span>
              {isOnSale && (
                <span className="text-lg text-brand-subtle line-through">{formatPrice(product.original_price!)}</span>
              )}
            </div>

            {/* Stock status */}
            <div className="mb-6">
              {product.in_stock ? (
                <div className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-brand-success" />
                  <span className="text-brand-success font-medium">In Stock</span>
                  {lowStock && (
                    <span className="badge-low ml-1">Only {product.stock_count} left!</span>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2 text-sm">
                  <AlertTriangle className="w-4 h-4 text-brand-danger" />
                  <span className="text-brand-danger font-medium">Out of Stock</span>
                </div>
              )}
            </div>

            {/* Description */}
            <p className="text-brand-subtle leading-relaxed mb-8">{product.description}</p>

            {/* Quantity + Add to cart */}
            {product.in_stock && (
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-2 bg-brand-elevated border border-brand-border rounded-xl px-3 py-2">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-7 h-7 rounded-lg hover:bg-brand-muted flex items-center justify-center text-brand-text"
                  >−</button>
                  <span className="w-8 text-center font-semibold text-brand-text">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-7 h-7 rounded-lg hover:bg-brand-muted flex items-center justify-center text-brand-text"
                  >+</button>
                </div>
                <button onClick={handleAddToCart} className="btn-primary flex-1">
                  <ShoppingCart className="w-5 h-5" />
                  {inCart ? 'Add More' : 'Add to Cart'}
                </button>
              </div>
            )}

            {/* Wishlist + Share */}
            <div className="flex gap-3">
              <button
                onClick={() => toggleItem(product)}
                className={cn('btn-outline flex-1', inWishlist && 'border-brand-danger text-brand-danger hover:bg-brand-danger hover:border-brand-danger')}
              >
                <Heart className="w-4 h-4" fill={inWishlist ? 'currentColor' : 'none'} />
                {inWishlist ? 'Wishlisted' : 'Add to Wishlist'}
              </button>
              <button onClick={handleShare} className="btn-ghost px-4 border border-brand-border rounded-xl">
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* ── Specs Table ─────────────────────────────────────────────── */}
        {product.specs && Object.keys(product.specs).length > 0 && (
          <div className="mt-16">
            <h2 className="text-xl font-display font-bold text-brand-text mb-6">Specifications</h2>
            <div className="card divide-y divide-brand-border">
              {Object.entries(product.specs).map(([key, val], i) => (
                <div key={`spec-${i}-${key}`} className="flex py-3 px-5">
                  <span className="w-1/3 text-sm text-brand-subtle font-medium">{key}</span>
                  <span className="text-sm text-brand-text">{val}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Related Products ─────────────────────────────────────────── */}
        {related.length > 0 && (
          <div className="mt-20">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-display font-bold text-brand-text">You Might Also Like</h2>
              <Link href={`/shop?category=${product.category}`} className="btn-ghost text-sm">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
