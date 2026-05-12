// ─────────────────────────────────────────────────────────────────────────────
// VoltEdge — Global TypeScript Interfaces
// ─────────────────────────────────────────────────────────────────────────────

// ── User / Auth ───────────────────────────────────────────────────────────────

export interface Profile {
  id: string                  // Matches auth.users.id (UUID)
  email: string
  full_name: string | null
  avatar_url: string | null
  phone: string | null
  role: 'customer' | 'admin'  // Set via SQL for admin access
  created_at: string
}

// ── Product ───────────────────────────────────────────────────────────────────

export type ProductCategory =
  | 'laptops'
  | 'smartphones'
  | 'tablets'
  | 'accessories'
  | 'audio'
  | 'networking'
  | 'gaming'
  | 'printers'

export interface ProductSpec {
  // Key-value pairs stored as JSONB — flexible for any product type
  // e.g. { "RAM": "8GB", "Storage": "256GB SSD", "Screen": "15.6 inch" }
  [key: string]: string
}

export interface Product {
  id: string
  name: string
  slug: string                // URL-friendly identifier, e.g. "samsung-galaxy-s24"
  description: string
  price: number               // Current price in KES
  original_price: number | null // If set, shows crossed-out original (sale item)
  images: string[]            // Array of image URLs, first one is the primary image
  category: ProductCategory
  specs: ProductSpec          // JSONB — technical specifications for spec table
  spec_subtitle: string | null // Short spec string for product card, e.g. "8GB · 256GB · 15.6""
  in_stock: boolean
  stock_count: number | null  // If low (<=5), show "Only X left" warning
  is_featured: boolean        // Shown in Featured Products section on home
  is_new: boolean             // Shows "NEW" badge on product card
  rating: number              // Average rating 1–5
  review_count: number
  created_at: string
}

// ── Cart ──────────────────────────────────────────────────────────────────────

export interface CartItem {
  product: Product
  quantity: number
  variant: string | null      // e.g. colour or storage variant selected
}

// ── Wishlist ──────────────────────────────────────────────────────────────────

export interface WishlistItem {
  product: Product
  added_at: string
}

// ── Order ─────────────────────────────────────────────────────────────────────

export type OrderStatus =
  | 'pending'       // Just placed, awaiting M-Pesa payment confirmation
  | 'paid'          // Payment confirmed by M-Pesa callback
  | 'processing'    // Admin has acknowledged and is preparing order
  | 'shipped'       // Order dispatched
  | 'delivered'     // Order delivered to customer
  | 'cancelled'     // Cancelled by customer or admin

export interface OrderItem {
  // Snapshot of product at time of order (in case product details change later)
  product_id: string
  product_name: string
  product_image: string
  price: number               // Price at time of purchase
  quantity: number
  variant: string | null
}

export interface ShippingAddress {
  full_name: string
  phone: string
  email: string
  county: string              // Kenya county
  town: string
  street_address: string
  notes: string | null        // Delivery instructions
}

export interface Order {
  id: string
  user_id: string | null      // null if guest checkout (future)
  items: OrderItem[]          // JSONB snapshot of cart at checkout
  shipping_address: ShippingAddress
  subtotal: number            // Sum of items before shipping
  shipping_cost: number       // 200 for Nairobi-area, 400 for upcountry
  discount: number            // Amount discounted by promo code
  promo_code: string | null
  total: number               // Final amount charged
  status: OrderStatus
  // M-Pesa fields
  mpesa_phone: string | null  // Phone number used for STK Push
  mpesa_checkout_request_id: string | null
  mpesa_receipt: string | null // M-Pesa transaction receipt number
  paid_at: string | null
  // Timestamps
  created_at: string
  updated_at: string
}

// ── Blog ──────────────────────────────────────────────────────────────────────

export type BlogCategory =
  | 'buying-guide'
  | 'comparison'
  | 'tips'
  | 'news'
  | 'reviews'

export interface BlogPost {
  id: string
  title: string
  slug: string
  excerpt: string             // Short summary shown on blog list cards
  content: string             // Full HTML content for the article body
  cover_image: string         // URL of the cover/hero image
  author: string
  author_avatar: string | null
  category: BlogCategory
  tags: string[]
  is_published: boolean
  is_featured: boolean        // Shown as hero post at top of blog page
  read_time: number           // Estimated read time in minutes
  created_at: string
  updated_at: string
}

// ── Review ────────────────────────────────────────────────────────────────────

export interface Review {
  id: string
  product_id: string
  user_id: string
  order_id: string            // Only verified purchasers can review
  rating: number              // 1–5 stars
  title: string | null
  body: string
  is_verified: boolean        // Always true — only order-verified reviews
  created_at: string
  // Joined
  profile?: Pick<Profile, 'full_name' | 'avatar_url'>
}

// ── Promo Code ────────────────────────────────────────────────────────────────

export type DiscountType = 'percentage' | 'fixed'

export interface PromoCode {
  id: string
  code: string                // The code customers enter, e.g. "LAUNCH20"
  discount_type: DiscountType
  discount_value: number      // Either % or KES fixed amount
  min_order_amount: number | null // Minimum cart value to use code
  max_uses: number | null     // null = unlimited
  uses_count: number
  expires_at: string | null   // null = never expires
  is_active: boolean
  created_at: string
}

// ── Newsletter ────────────────────────────────────────────────────────────────

export interface NewsletterSubscriber {
  id: string
  email: string
  subscribed_at: string
}

// ── API Response shapes ───────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T | null
  error: string | null
}

// M-Pesa STK Push initiation response
export interface MpesaStkPushResponse {
  MerchantRequestID: string
  CheckoutRequestID: string
  ResponseCode: string
  ResponseDescription: string
  CustomerMessage: string
}

// M-Pesa callback payload (received from Safaricom servers)
export interface MpesaCallbackPayload {
  Body: {
    stkCallback: {
      MerchantRequestID: string
      CheckoutRequestID: string
      ResultCode: number        // 0 = success
      ResultDesc: string
      CallbackMetadata?: {
        Item: Array<{
          Name: string
          Value?: string | number
        }>
      }
    }
  }
}

// ── Admin Dashboard ───────────────────────────────────────────────────────────

export interface DashboardStats {
  total_revenue: number
  total_orders: number
  pending_orders: number
  total_products: number
  total_customers: number
  revenue_this_month: number
  orders_this_month: number
}

// ── Kenya Counties (used in checkout) ────────────────────────────────────────

export interface KenyaCounty {
  name: string
  shipping_zone: 'nairobi' | 'upcountry'
}
