'use client'

import React from 'react'
import Link from 'next/link'
import { Heart, Trash2, ShoppingCart } from 'lucide-react'
import { useWishlist } from '@/context/WishlistContext'
import { useCart }     from '@/context/CartContext'
import ProductCard     from '@/components/shop/ProductCard'
import toast           from 'react-hot-toast'

export default function WishlistPage() {
  const { items, removeItem, clearWishlist } = useWishlist()
  const { addItem } = useCart()

  const moveAllToCart = () => {
    items.forEach((p) => addItem(p))
    toast.success(`${items.length} items added to cart!`)
  }

  if (items.length === 0) {
    return (
      <div className="container-site section-padding text-center py-32">
        <Heart className="w-16 h-16 text-brand-muted mx-auto mb-6" />
        <h1 className="text-2xl font-display font-bold text-brand-text mb-3">Your Wishlist is Empty</h1>
        <p className="text-brand-subtle mb-8">Save products you love and come back to them anytime.</p>
        <Link href="/shop" className="btn-primary">Browse Products</Link>
      </div>
    )
  }

  return (
    <div className="container-site section-padding">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-display-md font-display font-black text-brand-text">
            Wishlist <span className="text-brand-subtle text-2xl font-normal">({items.length})</span>
          </h1>
          <p className="text-brand-subtle mt-1 text-sm">Products you&apos;ve saved for later</p>
        </div>
        <div className="flex gap-3">
          <button onClick={moveAllToCart} className="btn-primary text-sm">
            <ShoppingCart className="w-4 h-4" /> Move All to Cart
          </button>
          <button onClick={clearWishlist} className="btn-outline text-sm border-brand-danger text-brand-danger hover:bg-brand-danger hover:border-brand-danger">
            <Trash2 className="w-4 h-4" /> Clear All
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {items.map((product) => (
          <div key={product.id} className="relative">
            <ProductCard product={product} />
            <button
              onClick={() => removeItem(product.id)}
              className="absolute top-3 left-3 w-7 h-7 bg-brand-danger/90 text-white rounded-full flex items-center justify-center hover:bg-brand-danger transition-colors z-10"
              aria-label="Remove from wishlist"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
