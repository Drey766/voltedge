'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { Package, ChevronDown, ChevronUp, ShoppingBag } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import type { Order } from '@/types'
import { formatPrice, formatDate, cn } from '@/lib/utils'

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth()
  const [orders,  setOrders]  = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    supabase
      .from('orders')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setOrders((data ?? []) as Order[])
        setLoading(false)
      })
  }, [user])

  if (authLoading || loading) {
    return (
      <div className="container-site section-padding">
        <div className="skeleton h-8 w-48 rounded mb-8" />
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={`order-skel-${i}`} className="card p-5">
              <div className="skeleton h-5 w-1/3 rounded mb-2" />
              <div className="skeleton h-4 w-1/4 rounded" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="container-site section-padding text-center py-24">
        <Package className="w-14 h-14 text-brand-muted mx-auto mb-5" />
        <h1 className="text-xl font-display font-bold text-brand-text mb-3">Sign In to View Orders</h1>
        <p className="text-brand-subtle mb-6 text-sm">You need to be logged in to see your order history.</p>
        <Link href="/?auth=login" className="btn-primary">Sign In</Link>
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="container-site section-padding text-center py-24">
        <ShoppingBag className="w-14 h-14 text-brand-muted mx-auto mb-5" />
        <h1 className="text-xl font-display font-bold text-brand-text mb-3">No Orders Yet</h1>
        <p className="text-brand-subtle mb-6 text-sm">Once you place an order, it will appear here.</p>
        <Link href="/shop" className="btn-primary">Start Shopping</Link>
      </div>
    )
  }

  const STATUS_COLORS: Record<string, string> = {
    pending:    'bg-brand-warning/20 text-brand-warning',
    paid:       'bg-blue-500/20 text-blue-400',
    processing: 'bg-purple-500/20 text-purple-400',
    shipped:    'bg-cyan-500/20 text-cyan-400',
    delivered:  'bg-brand-success/20 text-brand-success',
    cancelled:  'bg-brand-danger/20 text-brand-danger',
  }

  return (
    <div className="container-site section-padding">
      <div className="mb-8">
        <div className="section-tag mb-2">Account</div>
        <h1 className="text-display-md font-display font-black text-brand-text">
          My Orders
        </h1>
        <p className="text-brand-subtle text-sm mt-1">{orders.length} order{orders.length !== 1 ? 's' : ''} placed</p>
      </div>

      <div className="space-y-4 max-w-3xl">
        {orders.map((order) => (
          <div key={order.id} className="card overflow-hidden">
            {/* Order summary row */}
            <button
              onClick={() => setExpanded(expanded === order.id ? null : order.id)}
              className="w-full flex items-center justify-between p-5 hover:bg-brand-elevated/50 transition-colors text-left"
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
                <div>
                  <p className="text-xs text-brand-subtle mb-0.5">Order ID</p>
                  <p className="font-mono font-semibold text-brand-text text-sm">
                    #{order.id.slice(0, 8).toUpperCase()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-brand-subtle mb-0.5">Date</p>
                  <p className="text-sm text-brand-text">{formatDate(order.created_at)}</p>
                </div>
                <div>
                  <p className="text-xs text-brand-subtle mb-0.5">Total</p>
                  <p className="text-sm font-bold text-brand-accent">{formatPrice(order.total)}</p>
                </div>
                <div>
                  <p className="text-xs text-brand-subtle mb-0.5">Status</p>
                  <span className={cn(
                    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider',
                    STATUS_COLORS[order.status] ?? 'bg-brand-muted text-brand-subtle'
                  )}>
                    {order.status}
                  </span>
                </div>
              </div>
              {expanded === order.id
                ? <ChevronUp className="w-4 h-4 text-brand-subtle flex-shrink-0" />
                : <ChevronDown className="w-4 h-4 text-brand-subtle flex-shrink-0" />
              }
            </button>

            {/* Expanded order details */}
            {expanded === order.id && (
              <div className="border-t border-brand-border px-5 pb-5">
                {/* Items */}
                <div className="mt-4 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-subtle mb-3">Items Ordered</p>
                  {order.items?.map((item, idx) => (
                    <div key={`order-item-${order.id}-${idx}`} className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        {item.product_image && (
                          <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-brand-elevated flex-shrink-0">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={item.product_image} alt={item.product_name} className="w-full h-full object-cover" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm text-brand-text truncate">{item.product_name}</p>
                          {item.variant && <p className="text-xs text-brand-subtle">{item.variant}</p>}
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm text-brand-subtle">× {item.quantity}</p>
                        <p className="text-sm font-semibold text-brand-text">{formatPrice(item.price * item.quantity)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Delivery address */}
                {order.shipping_address && (
                  <div className="mt-5 pt-4 border-t border-brand-border">
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-subtle mb-2">Delivery Address</p>
                    <p className="text-sm text-brand-text">{order.shipping_address.full_name}</p>
                    <p className="text-sm text-brand-subtle">
                      {order.shipping_address.street_address}, {order.shipping_address.town}, {order.shipping_address.county}
                    </p>
                    <p className="text-sm text-brand-subtle">{order.shipping_address.phone}</p>
                  </div>
                )}

                {/* Order totals */}
                <div className="mt-5 pt-4 border-t border-brand-border space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="text-brand-subtle">Subtotal</span>
                    <span className="text-brand-text">{formatPrice(order.subtotal)}</span>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-brand-success">Discount</span>
                      <span className="text-brand-success">-{formatPrice(order.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-brand-subtle">Shipping</span>
                    <span className="text-brand-text">{formatPrice(order.shipping_cost)}</span>
                  </div>
                  <div className="flex justify-between font-bold pt-1">
                    <span className="text-brand-text">Total</span>
                    <span className="text-brand-accent">{formatPrice(order.total)}</span>
                  </div>
                </div>

                {/* M-Pesa receipt */}
                {order.mpesa_receipt && (
                  <div className="mt-4 pt-4 border-t border-brand-border">
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-subtle mb-1">M-Pesa Receipt</p>
                    <p className="font-mono text-sm text-brand-success">{order.mpesa_receipt}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
