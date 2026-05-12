'use client'

import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
} from 'react'
import type { CartItem, Product } from '@/types'

// ─────────────────────────────────────────────────────────────────────────────
// State & Actions
// ─────────────────────────────────────────────────────────────────────────────

interface CartState {
  items: CartItem[]
}

type CartAction =
  | { type: 'ADD_ITEM';    payload: { product: Product; variant?: string } }
  | { type: 'REMOVE_ITEM'; payload: { productId: string; variant?: string } }
  | { type: 'UPDATE_QTY';  payload: { productId: string; variant?: string; quantity: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'HYDRATE';     payload: CartItem[] }

// ─────────────────────────────────────────────────────────────────────────────
// Reducer
// ─────────────────────────────────────────────────────────────────────────────

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {

    case 'HYDRATE':
      // Restore cart from localStorage on first load
      return { items: action.payload }

    case 'ADD_ITEM': {
      const { product, variant = null } = action.payload
      // Check if this exact product+variant combo already exists in cart
      const existing = state.items.find(
        (i) => i.product.id === product.id && i.variant === variant
      )

      if (existing) {
        // Increment quantity if already in cart
        return {
          items: state.items.map((i) =>
            i.product.id === product.id && i.variant === variant
              ? { ...i, quantity: i.quantity + 1 }
              : i
          ),
        }
      }

      // Add as new item
      return {
        items: [...state.items, { product, quantity: 1, variant }],
      }
    }

    case 'REMOVE_ITEM':
      return {
        items: state.items.filter(
          (i) =>
            !(i.product.id === action.payload.productId &&
              i.variant === (action.payload.variant ?? null))
        ),
      }

    case 'UPDATE_QTY': {
      const { productId, variant = null, quantity } = action.payload
      // If quantity drops to 0, remove the item entirely
      if (quantity <= 0) {
        return {
          items: state.items.filter(
            (i) => !(i.product.id === productId && i.variant === variant)
          ),
        }
      }
      return {
        items: state.items.map((i) =>
          i.product.id === productId && i.variant === variant
            ? { ...i, quantity }
            : i
        ),
      }
    }

    case 'CLEAR_CART':
      return { items: [] }

    default:
      return state
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Context
// ─────────────────────────────────────────────────────────────────────────────

interface CartContextValue {
  items: CartItem[]
  itemCount: number           // Total number of individual items (for badge)
  subtotal: number            // Sum of all items × prices
  addItem: (product: Product, variant?: string) => void
  removeItem: (productId: string, variant?: string) => void
  updateQuantity: (productId: string, quantity: number, variant?: string) => void
  clearCart: () => void
  isInCart: (productId: string) => boolean
}

const CartContext = createContext<CartContextValue | undefined>(undefined)

const CART_STORAGE_KEY = 'voltedge_cart'

// ─────────────────────────────────────────────────────────────────────────────
// Provider
// ─────────────────────────────────────────────────────────────────────────────

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] })

  // ── Hydrate from localStorage on Mount ────────────────────────────────────
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored) as CartItem[]
        dispatch({ type: 'HYDRATE', payload: parsed })
      }
    } catch {
      // Ignore parse errors — start with empty cart
      localStorage.removeItem(CART_STORAGE_KEY)
    }
  }, [])

  // ── Persist to localStorage on Every Change ───────────────────────────────
  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.items))
  }, [state.items])

  // ── Computed Values ───────────────────────────────────────────────────────
  const itemCount = state.items.reduce((sum, i) => sum + i.quantity, 0)
  const subtotal  = state.items.reduce(
    (sum, i) => sum + i.product.price * i.quantity, 0
  )

  // ── Actions ───────────────────────────────────────────────────────────────
  const addItem = (product: Product, variant?: string) =>
    dispatch({ type: 'ADD_ITEM', payload: { product, variant } })

  const removeItem = (productId: string, variant?: string) =>
    dispatch({ type: 'REMOVE_ITEM', payload: { productId, variant } })

  const updateQuantity = (productId: string, quantity: number, variant?: string) =>
    dispatch({ type: 'UPDATE_QTY', payload: { productId, variant, quantity } })

  const clearCart = () => dispatch({ type: 'CLEAR_CART' })

  const isInCart = (productId: string) =>
    state.items.some((i) => i.product.id === productId)

  return (
    <CartContext.Provider
      value={{
        items: state.items,
        itemCount,
        subtotal,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        isInCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────────────────────

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>')
  return ctx
}
