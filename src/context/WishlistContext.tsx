'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import type { Product } from '@/types'
import toast from 'react-hot-toast'

interface WishlistContextValue {
  items: Product[]
  addItem: (product: Product) => void
  removeItem: (productId: string) => void
  toggleItem: (product: Product) => void
  isInWishlist: (productId: string) => boolean
  itemCount: number
  clearWishlist: () => void
}

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined)
const WISHLIST_KEY = 'voltedge_wishlist'

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Product[]>([])

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(WISHLIST_KEY)
      if (stored) setItems(JSON.parse(stored))
    } catch {
      localStorage.removeItem(WISHLIST_KEY)
    }
  }, [])

  // Persist to localStorage on change
  useEffect(() => {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(items))
  }, [items])

  const addItem = (product: Product) => {
    setItems((prev) => {
      if (prev.some((p) => p.id === product.id)) return prev
      toast.success(`${product.name} added to wishlist`)
      return [...prev, product]
    })
  }

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((p) => p.id !== productId))
    toast.success('Removed from wishlist')
  }

  const toggleItem = (product: Product) => {
    if (items.some((p) => p.id === product.id)) {
      removeItem(product.id)
    } else {
      addItem(product)
    }
  }

  const isInWishlist = (productId: string) => items.some((p) => p.id === productId)

  const clearWishlist = () => {
    setItems([])
    localStorage.removeItem(WISHLIST_KEY)
  }

  return (
    <WishlistContext.Provider value={{
      items,
      addItem,
      removeItem,
      toggleItem,
      isInWishlist,
      itemCount: items.length,
      clearWishlist,
    }}>
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error('useWishlist must be used inside <WishlistProvider>')
  return ctx
}
