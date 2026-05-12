'use client'

import React, { useState } from 'react'
import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StarRatingProps {
  rating: number
  max?: number
  interactive?: boolean
  onChange?: (rating: number) => void
  size?: 'sm' | 'md' | 'lg'
  showValue?: boolean
  reviewCount?: number
}

const SIZE_MAP = {
  sm: 'w-3.5 h-3.5',
  md: 'w-5 h-5',
  lg: 'w-6 h-6',
}

export default function StarRating({
  rating,
  max = 5,
  interactive = false,
  onChange,
  size = 'md',
  showValue = false,
  reviewCount,
}: StarRatingProps) {
  const [hovered, setHovered] = useState(0)
  const iconSize = SIZE_MAP[size]

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {Array.from({ length: max }).map((_, i) => {
          const filled = interactive ? i < (hovered || rating) : i < Math.round(rating)
          return (
            <button
              key={`star-${i}`}
              type={interactive ? 'button' : undefined}
              onClick={interactive ? () => onChange?.(i + 1) : undefined}
              onMouseEnter={interactive ? () => setHovered(i + 1) : undefined}
              onMouseLeave={interactive ? () => setHovered(0) : undefined}
              className={cn(
                'transition-colors duration-100',
                interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'
              )}
              disabled={!interactive}
            >
              <Star
                className={cn(
                  iconSize,
                  filled ? 'text-yellow-400 fill-yellow-400' : 'text-brand-muted'
                )}
              />
            </button>
          )
        })}
      </div>

      {showValue && (
        <span className="text-sm font-semibold text-brand-text">{rating.toFixed(1)}</span>
      )}

      {reviewCount !== undefined && (
        <span className="text-sm text-brand-subtle">({reviewCount})</span>
      )}
    </div>
  )
}
