'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { formatPrice } from '@/lib/utils'

export default function CartPage() {
  const { items, subtotal, itemCount, removeItem, updateQuantity, clearCart } = useCart()

  if (items.length === 0) {
    return (
      <div className="container-site section-padding text-center py-32">
        <ShoppingBag className="w-16 h-16 text-brand-muted mx-auto mb-6" />
        <h1 className="text-2xl font-display font-bold text-brand-text mb-3">Your Cart is Empty</h1>
        <p className="text-brand-subtle mb-8">Looks like you haven&apos;t added anything yet.</p>
        <Link href="/shop" className="btn-primary">Start Shopping</Link>
      </div>
    )
  }

  const shipping = subtotal >= 10000 ? 0 : 200  // Free shipping over KSh 10k estimate
  const total    = subtotal + shipping

  return (
    <div className="container-site section-padding">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-display-md font-display font-black text-brand-text">
          Your Cart <span className="text-brand-subtle text-2xl font-normal">({itemCount})</span>
        </h1>
        <button onClick={clearCart} className="text-sm text-brand-danger hover:underline">
          Clear Cart
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* ── Line Items ─────────────────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div
              key={`cart-${item.product.id}-${item.variant ?? 'default'}`}
              className="card p-5 flex gap-5"
            >
              {/* Thumbnail */}
              <div className="relative w-24 h-24 rounded-xl overflow-hidden flex-shrink-0 bg-brand-elevated">
                {item.product.images[0] && (
                  <Image src={item.product.images[0]} alt={item.product.name} fill className="object-cover" />
                )}
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <Link href={`/shop/${item.product.slug}`} className="font-semibold text-brand-text hover:text-brand-accent transition-colors line-clamp-2">
                  {item.product.name}
                </Link>
                {item.variant && <p className="text-xs text-brand-subtle mt-1">{item.variant}</p>}
                {item.product.spec_subtitle && (
                  <p className="text-xs text-brand-subtle mt-0.5">{item.product.spec_subtitle}</p>
                )}

                <div className="flex items-center justify-between mt-4">
                  {/* Qty controls */}
                  <div className="flex items-center gap-2 bg-brand-elevated border border-brand-border rounded-xl px-3 py-1.5">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1, item.variant ?? undefined)}
                      className="w-6 h-6 flex items-center justify-center text-brand-subtle hover:text-brand-text"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center text-sm font-semibold text-brand-text">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1, item.variant ?? undefined)}
                      className="w-6 h-6 flex items-center justify-center text-brand-subtle hover:text-brand-text"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="font-bold text-brand-accent">
                      {formatPrice(item.product.price * item.quantity)}
                    </span>
                    <button
                      onClick={() => removeItem(item.product.id, item.variant ?? undefined)}
                      className="text-brand-subtle hover:text-brand-danger transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Order Summary ──────────────────────────────────────────── */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24 space-y-4">
            <h2 className="font-display font-bold text-brand-text text-lg">Order Summary</h2>

            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-brand-subtle">Subtotal ({itemCount} items)</span>
                <span className="text-brand-text font-medium">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-brand-subtle">Shipping</span>
                <span className={shipping === 0 ? 'text-brand-success font-medium' : 'text-brand-text font-medium'}>
                  {shipping === 0 ? 'FREE' : formatPrice(shipping)}
                </span>
              </div>
              <div className="divider" />
              <div className="flex justify-between">
                <span className="font-bold text-brand-text">Total</span>
                <span className="font-black text-brand-accent text-lg">{formatPrice(total)}</span>
              </div>
            </div>

            <Link href="/checkout" className="btn-primary w-full">
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/shop" className="btn-ghost w-full justify-center text-sm">
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
