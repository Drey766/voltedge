'use client'

import React, { useEffect, useState } from 'react'
import { Loader2, MessageSquare } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import type { Review } from '@/types'
import { formatDate, cn } from '@/lib/utils'
import StarRating from './StarRating'
import toast from 'react-hot-toast'

interface ReviewsSectionProps {
  productId: string
}

export default function ReviewsSection({ productId }: ReviewsSectionProps) {
  const { user } = useAuth()
  const [reviews,  setReviews]  = useState<Review[]>([])
  const [loading,  setLoading]  = useState(true)
  const [showForm, setShowForm] = useState(false)

  // Review form state
  const [formRating, setFormRating] = useState(5)
  const [formTitle,  setFormTitle]  = useState('')
  const [formBody,   setFormBody]   = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fetchReviews = async () => {
    const { data } = await supabase
      .from('reviews')
      .select('*, profile:profiles(full_name, avatar_url)')
      .eq('product_id', productId)
      .order('created_at', { ascending: false })
    setReviews((data ?? []) as Review[])
    setLoading(false)
  }

  useEffect(() => { fetchReviews() }, [productId])

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) { toast.error('Please sign in to leave a review'); return }
    if (!formBody.trim()) { toast.error('Please write your review'); return }

    setSubmitting(true)
    try {
      // Check user has ordered this product
      const { data: orderData } = await supabase
        .from('orders')
        .select('id, items')
        .eq('user_id', user.id)
        .eq('status', 'delivered')

      const hasOrdered = orderData?.some((o) =>
        o.items?.some((i: { product_id: string }) => i.product_id === productId)
      )

      if (!hasOrdered) {
        toast.error('You can only review products you\'ve purchased and received.')
        setSubmitting(false)
        return
      }

      const orderId = orderData?.find((o) =>
        o.items?.some((i: { product_id: string }) => i.product_id === productId)
      )?.id

      const { error } = await supabase.from('reviews').insert({
        product_id:  productId,
        user_id:     user.id,
        order_id:    orderId,
        rating:      formRating,
        title:       formTitle.trim() || null,
        body:        formBody.trim(),
        is_verified: true,
      })

      if (error) {
        if (error.code === '23505') {
          toast.error('You\'ve already reviewed this product.')
        } else {
          toast.error(error.message)
        }
      } else {
        toast.success('Review submitted! Thank you.')
        setShowForm(false)
        setFormRating(5); setFormTitle(''); setFormBody('')
        fetchReviews()
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return (
    <div className="space-y-3 mt-4">
      {Array.from({ length: 2 }).map((_, i) => (
        <div key={`review-skel-${i}`} className="card p-5">
          <div className="skeleton h-4 w-1/4 rounded mb-2" />
          <div className="skeleton h-3 w-full rounded mb-1" />
          <div className="skeleton h-3 w-3/4 rounded" />
        </div>
      ))}
    </div>
  )

  return (
    <div className="mt-16">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-display font-bold text-brand-text flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-brand-accent" />
          Customer Reviews
          {reviews.length > 0 && (
            <span className="text-base text-brand-subtle font-normal">({reviews.length})</span>
          )}
        </h2>
        {user && !showForm && (
          <button onClick={() => setShowForm(true)} className="btn-outline text-sm py-2">
            Write a Review
          </button>
        )}
      </div>

      {/* Review form */}
      {showForm && (
        <form onSubmit={handleSubmitReview} className="card p-6 mb-6 space-y-4">
          <h3 className="font-semibold text-brand-text">Your Review</h3>
          <div>
            <label className="label">Rating</label>
            <StarRating rating={formRating} interactive onChange={setFormRating} size="lg" />
          </div>
          <div>
            <label className="label">Title (optional)</label>
            <input
              type="text"
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              className="input"
              placeholder="Summarise your experience"
              maxLength={100}
            />
          </div>
          <div>
            <label className="label">Your Review *</label>
            <textarea
              value={formBody}
              onChange={(e) => setFormBody(e.target.value)}
              className="textarea"
              rows={4}
              placeholder="What did you like or dislike? How is it performing for you?"
              required
              minLength={20}
            />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="btn-outline flex-1">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary flex-1">
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit Review'}
            </button>
          </div>
        </form>
      )}

      {/* Reviews list */}
      {reviews.length === 0 ? (
        <div className="text-center py-12 card">
          <MessageSquare className="w-10 h-10 text-brand-muted mx-auto mb-3" />
          <p className="text-brand-subtle text-sm">No reviews yet. Be the first to review this product!</p>
          {user && !showForm && (
            <button onClick={() => setShowForm(true)} className="btn-primary mt-4 text-sm">
              Write the First Review
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="card p-5">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-brand-accent/20 border border-brand-accent/30 flex items-center justify-center text-brand-accent font-bold text-sm flex-shrink-0">
                    {(review.profile?.full_name ?? 'A').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-brand-text">
                      {review.profile?.full_name ?? 'Verified Buyer'}
                    </p>
                    <div className="flex items-center gap-2">
                      <StarRating rating={review.rating} size="sm" />
                      {review.is_verified && (
                        <span className="text-xs text-brand-success font-medium">✓ Verified Purchase</span>
                      )}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-brand-subtle flex-shrink-0">{formatDate(review.created_at)}</p>
              </div>

              {review.title && (
                <p className="font-semibold text-brand-text text-sm mb-1">{review.title}</p>
              )}
              <p className="text-brand-subtle text-sm leading-relaxed">{review.body}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
