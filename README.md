# VoltEdge — Electronics E-Commerce

**Power Your World** — A full-stack e-commerce platform built for  electronics retail.


---

## Project Structure

```
src/
├── app/                    # Next.js App Router pages & API routes
│   ├── page.tsx            # Home page (client component)
│   ├── shop/               # Shop + product detail
│   ├── blog/               # Blog list + post detail
│   ├── cart/               # Cart page
│   ├── wishlist/           # Wishlist page
│   ├── checkout/           # Checkout with M-Pesa
│   ├── contact/            # Contact page
│   ├── admin/              # Admin dashboard (protected)
│   └── api/                # Server-side API routes
│       ├── orders/         # Create order + M-Pesa + WhatsApp
│       ├── products/       # Products API
│       ├── promo/          # Promo code validation
│       └── mpesa/callback/ # M-Pesa payment callback
├── components/             # Reusable React components
├── context/                # Auth, Cart, Wishlist contexts
├── lib/                    # Supabase client, utilities
├── types/                  # TypeScript interfaces
└── middleware.ts           # Auth session refresh
```

---
## Features

- **10 pages** — Home, Shop, Product Detail, Cart, Wishlist, Checkout, Blog, Blog Post, Contact, Admin
- **M-Pesa STK Push** — Instant payment prompts to customer's phone
- **WhatsApp Notifications** — Automatic order alerts to shop owner
- **Admin Dashboard** — Full product, order and blog management
- **Supabase Auth** — Email/password registration and login
- **Kenya Counties** — Full dropdown with Nairobi metro vs upcountry shipping
- **Responsive** — Fully mobile-first design
- **Dark theme** — Premium tech aesthetic with cyan accent

---

## 📱 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS with custom design tokens |
| State | React Context API (Cart, Wishlist, Auth) |
| Database | Supabase PostgreSQL |
| Auth | Supabase Auth |
| Storage | Supabase Storage |
| Payments | M-Pesa Daraja API (STK Push) |
| Notifications | WhatsApp Business Cloud API |
| Deployment | Vercel |

---

