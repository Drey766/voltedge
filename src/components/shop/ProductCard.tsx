'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Heart, ShoppingCart, Star, Zap } from 'lucide-react'
import { useCart }     from '@/context/CartContext'
import { useWishlist } from '@/context/WishlistContext'
import { formatPrice, getDiscountPercent, isLowStock, productUrl, cn } from '@/lib/utils'
import type { Product } from '@/types'
import toast from 'react-hot-toast'

interface ProductCardProps {
  product: Product
  className?: string
}

export default function ProductCard({ product, className }: ProductCardProps) {
  const { addItem, isInCart }       = useCart()
  const { toggleItem, isInWishlist } = useWishlist()
  const [imageError, setImageError]  = useState(false)

  const inCart      = isInCart(product.id)
  const inWishlist  = isInWishlist(product.id)
  const isOnSale    = product.original_price && product.original_price > product.price
  const discountPct = isOnSale ? getDiscountPercent(product.original_price!, product.price) : 0
  const lowStock    = isLowStock(product.stock_count)

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!product.in_stock) return
    addItem(product)
    toast.success(`${product.name.split(' ').slice(0, 3).join(' ')} added to cart`)
  }

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    toggleItem(product)
  }

  return (
    <Link href={productUrl(product.slug)} className={cn('block group', className)}>
      <div className="card-hover h-full flex flex-col">

        {/* ── Image ──────────────────────────────────────────────────── */}
        <div className="relative overflow-hidden bg-brand-elevated aspect-square rounded-t-2xl">
          {!imageError && product.images[0] ? (
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              onError={() => setImageError(true)}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          ) : (
            // Fallback placeholder
            <div className="w-full h-full flex items-center justify-center">
              <Zap className="w-10 h-10 text-brand-muted" />
            </div>
          )}

          {/* Badges overlay */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {product.is_new     && <span className="badge-new">New</span>}
            {isOnSale           && <span className="badge-sale">-{discountPct}%</span>}
            {!product.in_stock  && <span className="badge-oos">Out of Stock</span>}
            {lowStock && product.in_stock && (
              <span className="badge-low">Only {product.stock_count} left</span>
            )}
          </div>

          {/* Wishlist button — top right */}
          <button
            onClick={handleWishlist}
            aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
            className={cn(
              'absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200',
              'bg-brand-surface/80 backdrop-blur-sm border border-brand-border',
              inWishlist
                ? 'text-brand-danger border-brand-danger/50'
                : 'text-brand-subtle hover:text-brand-danger hover:border-brand-danger/50'
            )}
          >
            <Heart className="w-4 h-4" fill={inWishlist ? 'currentColor' : 'none'} />
          </button>

          {/* Quick-add overlay — appears on hover */}
          <div className="absolute inset-x-0 bottom-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <button
              onClick={handleAddToCart}
              disabled={!product.in_stock}
              className={cn(
                'w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-200',
                product.in_stock
                  ? 'bg-brand-accent text-brand-dark hover:bg-brand-accent-hover shadow-accent'
                  : 'bg-brand-muted text-brand-subtle cursor-not-allowed'
              )}
            >
              <ShoppingCart className="w-4 h-4" />
              {inCart ? 'Add Another' : product.in_stock ? 'Add to Cart' : 'Out of Stock'}
            </button>
          </div>
        </div>

        {/* ── Info ───────────────────────────────────────────────────── */}
        <div className="p-4 flex flex-col flex-1">
          {/* Rating */}
          {product.review_count > 0 && (
            <div className="flex items-center gap-1 mb-2">
              <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
              <span className="text-xs font-semibold text-brand-text">{product.rating.toFixed(1)}</span>
              <span className="text-xs text-brand-subtle">({product.review_count})</span>
            </div>
          )}

          {/* Name */}
          <h3 className="text-sm font-semibold text-brand-text leading-snug line-clamp-2 mb-1 group-hover:text-brand-accent transition-colors">
            {product.name}
          </h3>

          {/* Spec subtitle — e.g. "8GB · 256GB · 15.6 inch" */}
          {product.spec_subtitle && (
            <p className="text-xs text-brand-subtle mb-3 line-clamp-1">{product.spec_subtitle}</p>
          )}

          {/* Price row — push to bottom */}
          <div className="flex items-baseline gap-2 mt-auto">
            <span className="text-base font-bold text-brand-accent">
              {formatPrice(product.price)}
            </span>
            {isOnSale && (
              <span className="text-xs text-brand-subtle line-through">
                {formatPrice(product.original_price!)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
