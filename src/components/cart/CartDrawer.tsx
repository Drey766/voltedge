'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { X, ShoppingCart, Plus, Minus, Trash2, ArrowRight } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { formatPrice } from '@/lib/utils'

interface CartDrawerProps {
  isOpen: boolean
  onClose: () => void
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, itemCount, subtotal, removeItem, updateQuantity } = useCart()

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      {/* Drawer — slides in from the right */}
      <div
        className={`fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-brand-surface border-l border-brand-border shadow-dropdown flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-brand-border">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-brand-accent" />
            <h2 className="font-display font-bold text-lg text-brand-text">
              Cart
              {itemCount > 0 && (
                <span className="ml-2 text-sm text-brand-subtle font-normal">({itemCount} items)</span>
              )}
            </h2>
          </div>
          <button onClick={onClose} className="btn-ghost p-1.5 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-16">
              <ShoppingCart className="w-12 h-12 text-brand-muted mb-4" />
              <p className="text-brand-subtle font-medium">Your cart is empty</p>
              <p className="text-sm text-brand-subtle/60 mt-1 mb-6">Add some products to get started</p>
              <button onClick={onClose} className="btn-primary">
                Browse Shop
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.product.id}-${item.variant ?? 'default'}`}
                className="flex gap-4 p-3 bg-brand-elevated rounded-xl border border-brand-border"
              >
                {/* Product image */}
                <div className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-brand-muted">
                  {item.product.images[0] && (
                    <Image
                      src={item.product.images[0]}
                      alt={item.product.name}
                      fill
                      className="object-cover"
                    />
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-brand-text line-clamp-2 leading-snug">
                    {item.product.name}
                  </p>
                  {item.variant && (
                    <p className="text-xs text-brand-subtle mt-0.5">{item.variant}</p>
                  )}
                  <p className="text-sm font-bold text-brand-accent mt-1">
                    {formatPrice(item.product.price)}
                  </p>

                  {/* Qty controls */}
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1, item.variant ?? undefined)}
                      className="w-7 h-7 rounded-lg bg-brand-muted hover:bg-brand-accent/20 flex items-center justify-center transition-colors"
                    >
                      <Minus className="w-3 h-3 text-brand-text" />
                    </button>
                    <span className="text-sm font-semibold text-brand-text w-6 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1, item.variant ?? undefined)}
                      className="w-7 h-7 rounded-lg bg-brand-muted hover:bg-brand-accent/20 flex items-center justify-center transition-colors"
                    >
                      <Plus className="w-3 h-3 text-brand-text" />
                    </button>
                  </div>
                </div>

                {/* Remove button */}
                <button
                  onClick={() => removeItem(item.product.id, item.variant ?? undefined)}
                  className="text-brand-subtle hover:text-brand-danger transition-colors self-start mt-1"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer — totals & CTA */}
        {items.length > 0 && (
          <div className="border-t border-brand-border px-6 py-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-brand-subtle text-sm">Subtotal</span>
              <span className="font-bold text-brand-text">{formatPrice(subtotal)}</span>
            </div>
            <p className="text-xs text-brand-subtle">Shipping calculated at checkout</p>
            <Link href="/checkout" onClick={onClose} className="btn-primary w-full">
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/cart" onClick={onClose} className="btn-outline w-full">
              View Full Cart
            </Link>
          </div>
        )}
      </div>
    </>
  )
}
