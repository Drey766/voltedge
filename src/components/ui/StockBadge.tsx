'use client'

import React from 'react'
import { AlertTriangle, CheckCircle, XCircle } from 'lucide-react'
import { isLowStock } from '@/lib/utils'

interface StockBadgeProps {
  inStock: boolean
  stockCount: number | null
  className?: string
}

export default function StockBadge({ inStock, stockCount, className = '' }: StockBadgeProps) {
  if (!inStock) {
    return (
      <span className={`flex items-center gap-1.5 text-sm text-brand-danger ${className}`}>
        <XCircle className="w-4 h-4" />
        Out of Stock
      </span>
    )
  }

  if (isLowStock(stockCount)) {
    return (
      <span className={`flex items-center gap-1.5 text-sm text-brand-warning ${className}`}>
        <AlertTriangle className="w-4 h-4" />
        Only {stockCount} left in stock — order soon!
      </span>
    )
  }

  return (
    <span className={`flex items-center gap-1.5 text-sm text-brand-success ${className}`}>
      <CheckCircle className="w-4 h-4" />
      In Stock
    </span>
  )
}
