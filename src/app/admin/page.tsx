'use client'

import React, { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import {
  LayoutDashboard, Package, ShoppingBag, FileText, Users,
  Plus, Edit2, Trash2, Upload, X, Star, TrendingUp,
  Loader2, Check, Eye, GripVertical,
} from 'lucide-react'
import { supabase }  from '@/lib/supabase'
import { useAuth }   from '@/context/AuthContext'
import type { Product, Order, BlogPost, DashboardStats } from '@/types'
import { formatPrice, formatDate, slugify, cn } from '@/lib/utils'
import toast from 'react-hot-toast'

type AdminTab = 'overview' | 'products' | 'orders' | 'blog' | 'customers'

// ── Empty product form ────────────────────────────────────────────────────────
const EMPTY_PRODUCT = {
  name: '', slug: '', description: '', price: '', original_price: '',
  category: 'laptops', spec_subtitle: '', in_stock: true, stock_count: '',
  is_featured: false, is_new: false,
  specs: '{}',
  images: [] as string[],
}

export default function AdminPage() {
  const router    = useRouter()
  const { user, profile, isAdmin, loading: authLoading } = useAuth()

  const [tab,       setTab]       = useState<AdminTab>('overview')
  const [stats,     setStats]     = useState<DashboardStats | null>(null)
  const [products,  setProducts]  = useState<Product[]>([])
  const [orders,    setOrders]    = useState<Order[]>([])
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([])
  const [dataLoading, setDataLoading] = useState(false)

  // Product form state
  const [showProductForm, setShowProductForm] = useState(false)
  const [editingProduct,  setEditingProduct]  = useState<Product | null>(null)
  const [productForm,     setProductForm]     = useState({ ...EMPTY_PRODUCT })
  const [imageUrls,       setImageUrls]       = useState<string[]>([])
  const [imageUrlInput,   setImageUrlInput]   = useState('')
  const [uploading,       setUploading]       = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Blog form state
  const [showBlogForm, setShowBlogForm] = useState(false)
  const [editingBlog,  setEditingBlog]  = useState<BlogPost | null>(null)
  const [blogForm,     setBlogForm]     = useState({
    title: '', slug: '', excerpt: '', content: '', cover_image: '',
    author: '', category: 'buying-guide', tags: '', read_time: '5',
    is_published: false, is_featured: false,
  })

  // Redirect non-admins
  useEffect(() => {
    if (!authLoading && (!user || !isAdmin)) {
      toast.error('Admin access required')
      router.push('/')
    }
  }, [authLoading, user, isAdmin, router])

  // Fetch data when tab changes
  useEffect(() => {
    if (!isAdmin) return
    const load = async () => {
      setDataLoading(true)
      if (tab === 'overview') await fetchStats()
      if (tab === 'products') await fetchProducts()
      if (tab === 'orders')   await fetchOrders()
      if (tab === 'blog')     await fetchBlogPosts()
      setDataLoading(false)
    }
    load()
  }, [tab, isAdmin])

  // ── Data fetchers ─────────────────────────────────────────────────────────
  const fetchStats = async () => {
    const [ordersRes, productsRes, customersRes] = await Promise.all([
      supabase.from('orders').select('total, status, created_at'),
      supabase.from('products').select('id', { count: 'exact', head: true }),
      supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'customer'),
    ])
    const allOrders  = ordersRes.data ?? []
    const now        = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
    const paidOrders = allOrders.filter((o) => o.status !== 'cancelled')
    setStats({
      total_revenue:       paidOrders.reduce((s, o) => s + (o.total ?? 0), 0),
      total_orders:        allOrders.length,
      pending_orders:      allOrders.filter((o) => o.status === 'pending').length,
      total_products:      productsRes.count ?? 0,
      total_customers:     customersRes.count ?? 0,
      revenue_this_month:  paidOrders.filter((o) => o.created_at >= monthStart).reduce((s, o) => s + (o.total ?? 0), 0),
      orders_this_month:   allOrders.filter((o) => o.created_at >= monthStart).length,
    })
  }

  const fetchProducts = async () => {
    const { data } = await supabase.from('products').select('*').order('created_at', { ascending: false })
    setProducts((data ?? []) as Product[])
  }

  const fetchOrders = async () => {
    const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(50)
    setOrders((data ?? []) as Order[])
  }

  const fetchBlogPosts = async () => {
    const { data } = await supabase.from('blog_posts').select('*').order('created_at', { ascending: false })
    setBlogPosts((data ?? []) as BlogPost[])
  }

  // ── Image upload ──────────────────────────────────────────────────────────
  const handleImageUpload = async (files: FileList) => {
    setUploading(true)
    const uploaded: string[] = []
    for (const file of Array.from(files)) {
      const ext      = file.name.split('.').pop()
      const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
      const { error } = await supabase.storage.from('products').upload(filename, file)
      if (!error) {
        const { data: urlData } = supabase.storage.from('products').getPublicUrl(filename)
        uploaded.push(urlData.publicUrl)
      }
    }
    setImageUrls((prev) => [...prev, ...uploaded])
    toast.success(`${uploaded.length} image(s) uploaded`)
    setUploading(false)
  }

  const addImageByUrl = () => {
    if (imageUrlInput.trim()) {
      setImageUrls((prev) => [...prev, imageUrlInput.trim()])
      setImageUrlInput('')
    }
  }

  // ── Product CRUD ──────────────────────────────────────────────────────────
  const openNewProduct = () => {
    setEditingProduct(null)
    setProductForm({ ...EMPTY_PRODUCT })
    setImageUrls([])
    setShowProductForm(true)
  }

  const openEditProduct = (p: Product) => {
    setEditingProduct(p)
    setProductForm({
      name:          p.name,
      slug:          p.slug,
      description:   p.description,
      price:         String(p.price),
      original_price: p.original_price ? String(p.original_price) : '',
      category:      p.category,
      spec_subtitle: p.spec_subtitle ?? '',
      in_stock:      p.in_stock,
      stock_count:   p.stock_count ? String(p.stock_count) : '',
      is_featured:   p.is_featured,
      is_new:        p.is_new,
      specs:         JSON.stringify(p.specs ?? {}, null, 2),
      images:        p.images,
    })
    setImageUrls(p.images ?? [])
    setShowProductForm(true)
  }

  const saveProduct = async () => {
    if (!productForm.name || !productForm.price || !productForm.description) {
      toast.error('Please fill in Name, Price and Description')
      return
    }
    let parsedSpecs = {}
    try { parsedSpecs = JSON.parse(productForm.specs) } catch { toast.error('Invalid JSON in specs'); return }

    const payload = {
      name:           productForm.name,
      slug:           productForm.slug || slugify(productForm.name),
      description:    productForm.description,
      price:          Number(productForm.price),
      original_price: productForm.original_price ? Number(productForm.original_price) : null,
      category:       productForm.category,
      spec_subtitle:  productForm.spec_subtitle || null,
      in_stock:       productForm.in_stock,
      stock_count:    productForm.stock_count ? Number(productForm.stock_count) : null,
      is_featured:    productForm.is_featured,
      is_new:         productForm.is_new,
      specs:          parsedSpecs,
      images:         imageUrls,
    }

    if (editingProduct) {
      const { error } = await supabase.from('products').update(payload).eq('id', editingProduct.id)
      if (error) { toast.error(error.message); return }
      toast.success('Product updated!')
    } else {
      const { error } = await supabase.from('products').insert(payload)
      if (error) { toast.error(error.message); return }
      toast.success('Product created!')
    }
    setShowProductForm(false)
    fetchProducts()
  }

  const deleteProduct = async (id: string) => {
    if (!confirm('Delete this product? This cannot be undone.')) return
    await supabase.from('products').delete().eq('id', id)
    toast.success('Product deleted')
    fetchProducts()
  }

  // ── Order status update ───────────────────────────────────────────────────
  const updateOrderStatus = async (id: string, status: string) => {
    await supabase.from('orders').update({ status, updated_at: new Date().toISOString() }).eq('id', id)
    toast.success('Order status updated')
    fetchOrders()
  }

  // ── Blog CRUD ─────────────────────────────────────────────────────────────
  const openNewBlog = () => {
    setEditingBlog(null)
    setBlogForm({
      title: '', slug: '', excerpt: '', content: '', cover_image: '',
      author: profile?.full_name ?? '', category: 'buying-guide',
      tags: '', read_time: '5', is_published: false, is_featured: false,
    })
    setShowBlogForm(true)
  }

  const openEditBlog = (p: BlogPost) => {
    setEditingBlog(p)
    setBlogForm({
      title:        p.title,
      slug:         p.slug,
      excerpt:      p.excerpt,
      content:      p.content,
      cover_image:  p.cover_image,
      author:       p.author,
      category:     p.category,
      tags:         p.tags.join(', '),
      read_time:    String(p.read_time),
      is_published: p.is_published,
      is_featured:  p.is_featured,
    })
    setShowBlogForm(true)
  }

  const saveBlog = async () => {
    if (!blogForm.title || !blogForm.content) { toast.error('Title and content required'); return }
    const payload = {
      ...blogForm,
      slug:      blogForm.slug || slugify(blogForm.title),
      tags:      blogForm.tags.split(',').map((t) => t.trim()).filter(Boolean),
      read_time: Number(blogForm.read_time),
    }
    if (editingBlog) {
      const { error } = await supabase.from('blog_posts').update(payload).eq('id', editingBlog.id)
      if (error) { toast.error(error.message); return }
      toast.success('Post updated!')
    } else {
      const { error } = await supabase.from('blog_posts').insert(payload)
      if (error) { toast.error(error.message); return }
      toast.success('Post published!')
    }
    setShowBlogForm(false)
    fetchBlogPosts()
  }

  const deleteBlog = async (id: string) => {
    if (!confirm('Delete this post?')) return
    await supabase.from('blog_posts').delete().eq('id', id)
    toast.success('Post deleted')
    fetchBlogPosts()
  }

  if (authLoading) return (
    <div className="flex items-center justify-center min-h-screen">
      <Loader2 className="w-8 h-8 text-brand-accent animate-spin" />
    </div>
  )

  if (!isAdmin) return null

  const TABS = [
    { id: 'overview',  icon: LayoutDashboard, label: 'Overview'  },
    { id: 'products',  icon: Package,          label: 'Products'  },
    { id: 'orders',    icon: ShoppingBag,       label: 'Orders'    },
    { id: 'blog',      icon: FileText,          label: 'Blog'      },
    { id: 'customers', icon: Users,             label: 'Customers' },
  ] as const

  return (
    <div className="min-h-screen bg-brand-dark">
      {/* ── Sidebar (desktop) + Top tabs (mobile) ────────────────────── */}
      <div className="flex">
        {/* Desktop sidebar */}
        <aside className="hidden lg:flex flex-col w-60 min-h-screen bg-brand-surface border-r border-brand-border fixed top-16 bottom-0">
          <div className="px-4 py-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-subtle mb-4">Admin Panel</p>
            <nav className="space-y-1">
              {TABS.map(({ id, icon: Icon, label }) => (
                <button
                  key={id}
                  onClick={() => setTab(id as AdminTab)}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all',
                    tab === id
                      ? 'bg-brand-accent/10 text-brand-accent'
                      : 'text-brand-subtle hover:text-brand-text hover:bg-brand-elevated'
                  )}
                >
                  <Icon className="w-4 h-4" /> {label}
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 lg:ml-60 p-4 sm:p-8">
          {/* Mobile tabs */}
          <div className="lg:hidden flex gap-2 overflow-x-auto scrollbar-hide mb-6 pb-2">
            {TABS.map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                onClick={() => setTab(id as AdminTab)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap flex-shrink-0 transition-all',
                  tab === id ? 'bg-brand-accent text-brand-dark' : 'bg-brand-elevated text-brand-subtle'
                )}
              >
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </div>

          {/* ── Overview tab ──────────────────────────────────────────── */}
          {tab === 'overview' && (
            <div>
              <h1 className="text-2xl font-display font-black text-brand-text mb-8">Dashboard Overview</h1>
              {stats ? (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                  {[
                    { label: 'Total Revenue',    value: formatPrice(stats.total_revenue),    icon: TrendingUp, color: 'text-brand-success' },
                    { label: 'Total Orders',     value: stats.total_orders,                  icon: ShoppingBag, color: 'text-brand-accent' },
                    { label: 'Pending Orders',   value: stats.pending_orders,                icon: Package,    color: 'text-brand-warning' },
                    { label: 'Total Products',   value: stats.total_products,                icon: Star,       color: 'text-brand-blue'    },
                  ].map(({ label, value, icon: Icon, color }) => (
                    <div key={label} className="card p-5">
                      <div className={`${color} mb-2`}><Icon className="w-5 h-5" /></div>
                      <p className="text-2xl font-black text-brand-text">{value}</p>
                      <p className="text-xs text-brand-subtle mt-1">{label}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={`stat-skeleton-${i}`} className="card p-5">
                      <div className="skeleton h-6 w-6 rounded mb-2" />
                      <div className="skeleton h-8 w-3/4 rounded mb-1" />
                      <div className="skeleton h-3 w-1/2 rounded" />
                    </div>
                  ))}
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-5">
                <div className="card p-5">
                  <h3 className="font-bold text-brand-text mb-1">This Month</h3>
                  <p className="text-2xl font-black text-brand-accent">{stats ? formatPrice(stats.revenue_this_month) : '—'}</p>
                  <p className="text-xs text-brand-subtle">{stats?.orders_this_month ?? 0} orders</p>
                </div>
                <div className="card p-5">
                  <h3 className="font-bold text-brand-text mb-1">Total Customers</h3>
                  <p className="text-2xl font-black text-brand-accent">{stats?.total_customers ?? '—'}</p>
                  <p className="text-xs text-brand-subtle">Registered accounts</p>
                </div>
              </div>
            </div>
          )}

          {/* ── Products tab ──────────────────────────────────────────── */}
          {tab === 'products' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-display font-black text-brand-text">Products</h1>
                <button onClick={openNewProduct} className="btn-primary">
                  <Plus className="w-4 h-4" /> Add Product
                </button>
              </div>

              {dataLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={`prod-skel-${i}`} className="card p-4 flex gap-4">
                      <div className="skeleton w-14 h-14 rounded-xl flex-shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="skeleton h-4 w-1/2 rounded" />
                        <div className="skeleton h-3 w-1/4 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {products.map((p) => (
                    <div key={p.id} className="card p-4 flex items-center gap-4">
                      {/* Thumbnail */}
                      <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-brand-elevated flex-shrink-0">
                        {p.images[0] && <Image src={p.images[0]} alt={p.name} fill className="object-cover" />}
                      </div>
                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-brand-text text-sm truncate">{p.name}</p>
                        <p className="text-xs text-brand-subtle capitalize">{p.category} · {formatPrice(p.price)}</p>
                      </div>
                      {/* Badges */}
                      <div className="hidden sm:flex items-center gap-2">
                        {p.is_featured && <span className="badge-new text-xs">Featured</span>}
                        {!p.in_stock   && <span className="badge-oos text-xs">OOS</span>}
                      </div>
                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        <a href={`/shop/${p.slug}`} target="_blank" rel="noopener noreferrer" className="btn-ghost p-2 rounded-lg">
                          <Eye className="w-4 h-4" />
                        </a>
                        <button onClick={() => openEditProduct(p)} className="btn-ghost p-2 rounded-lg">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => deleteProduct(p.id)} className="btn-ghost p-2 rounded-lg text-brand-danger hover:text-brand-danger">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Orders tab ────────────────────────────────────────────── */}
          {tab === 'orders' && (
            <div>
              <h1 className="text-2xl font-display font-black text-brand-text mb-6">Orders</h1>
              <div className="space-y-3">
                {orders.map((order) => (
                  <div key={order.id} className="card p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-brand-text text-sm">
                          #{order.id.slice(0, 8).toUpperCase()}
                        </p>
                        <p className="text-xs text-brand-subtle mt-0.5">
                          {order.shipping_address?.full_name} · {order.shipping_address?.county} · {formatDate(order.created_at)}
                        </p>
                        <p className="text-xs text-brand-subtle mt-0.5">
                          {order.items?.length} item(s) · {formatPrice(order.total)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`status-${order.status}`}>{order.status}</span>
                        <select
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                          className="select py-1 text-xs w-36"
                        >
                          {['pending','paid','processing','shipped','delivered','cancelled'].map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
                {orders.length === 0 && !dataLoading && (
                  <p className="text-brand-subtle text-center py-16">No orders yet.</p>
                )}
              </div>
            </div>
          )}

          {/* ── Blog tab ──────────────────────────────────────────────── */}
          {tab === 'blog' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-display font-black text-brand-text">Blog Posts</h1>
                <button onClick={openNewBlog} className="btn-primary">
                  <Plus className="w-4 h-4" /> New Post
                </button>
              </div>
              <div className="space-y-3">
                {blogPosts.map((p) => (
                  <div key={p.id} className="card p-4 flex items-center gap-4">
                    <div className="relative w-14 h-10 rounded-lg overflow-hidden bg-brand-elevated flex-shrink-0">
                      {p.cover_image && <Image src={p.cover_image} alt={p.title} fill className="object-cover" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-brand-text text-sm truncate">{p.title}</p>
                      <p className="text-xs text-brand-subtle capitalize">{p.category.replace('-', ' ')} · {formatDate(p.created_at)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {p.is_published
                        ? <span className="text-xs text-brand-success flex items-center gap-1"><Check className="w-3 h-3" />Published</span>
                        : <span className="text-xs text-brand-subtle">Draft</span>
                      }
                      <button onClick={() => openEditBlog(p)} className="btn-ghost p-2 rounded-lg"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => deleteBlog(p.id)} className="btn-ghost p-2 rounded-lg text-brand-danger"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Product Form Modal ───────────────────────────────────────── */}
      {showProductForm && (
        <>
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" onClick={() => setShowProductForm(false)} />
          <div className="fixed inset-4 z-50 bg-brand-surface border border-brand-border rounded-2xl overflow-y-auto shadow-dropdown">
            <div className="sticky top-0 bg-brand-surface border-b border-brand-border px-6 py-4 flex items-center justify-between z-10">
              <h2 className="font-display font-bold text-brand-text text-lg">
                {editingProduct ? 'Edit Product' : 'New Product'}
              </h2>
              <button onClick={() => setShowProductForm(false)} className="btn-ghost p-2 rounded-lg"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-6 grid md:grid-cols-2 gap-6">
              {/* Left column */}
              <div className="space-y-4">
                <div>
                  <label className="label">Product Name *</label>
                  <input value={productForm.name} onChange={(e) => {
                    setProductForm((f) => ({ ...f, name: e.target.value, slug: slugify(e.target.value) }))
                  }} className="input" placeholder="e.g. Samsung Galaxy S24 Ultra" required />
                </div>
                <div>
                  <label className="label">Slug (auto-generated)</label>
                  <input value={productForm.slug} onChange={(e) => setProductForm((f) => ({ ...f, slug: e.target.value }))} className="input font-mono text-xs" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Price (KSh) *</label>
                    <input type="number" value={productForm.price} onChange={(e) => setProductForm((f) => ({ ...f, price: e.target.value }))} className="input" placeholder="45000" required />
                  </div>
                  <div>
                    <label className="label">Original Price</label>
                    <input type="number" value={productForm.original_price} onChange={(e) => setProductForm((f) => ({ ...f, original_price: e.target.value }))} className="input" placeholder="Leave blank if no sale" />
                  </div>
                </div>
                <div>
                  <label className="label">Category</label>
                  <select value={productForm.category} onChange={(e) => setProductForm((f) => ({ ...f, category: e.target.value }))} className="select">
                    {['laptops','smartphones','tablets','accessories','audio','networking','gaming','printers'].map((c) => (
                      <option key={c} value={c} className="capitalize">{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Spec Subtitle</label>
                  <input value={productForm.spec_subtitle} onChange={(e) => setProductForm((f) => ({ ...f, spec_subtitle: e.target.value }))} className="input" placeholder="e.g. 8GB RAM · 256GB SSD · 15.6&quot;" />
                </div>
                <div>
                  <label className="label">Description *</label>
                  <textarea value={productForm.description} onChange={(e) => setProductForm((f) => ({ ...f, description: e.target.value }))} className="textarea" rows={4} placeholder="Product description…" required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Stock Count</label>
                    <input type="number" value={productForm.stock_count} onChange={(e) => setProductForm((f) => ({ ...f, stock_count: e.target.value }))} className="input" placeholder="e.g. 10" />
                  </div>
                </div>
                <div className="flex flex-wrap gap-4">
                  {[
                    { key: 'in_stock',   label: 'In Stock'  },
                    { key: 'is_featured',label: 'Featured'  },
                    { key: 'is_new',     label: 'Mark as New'},
                  ].map(({ key, label }) => (
                    <label key={key} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={productForm[key as keyof typeof productForm] as boolean}
                        onChange={(e) => setProductForm((f) => ({ ...f, [key]: e.target.checked }))}
                        className="w-4 h-4 accent-cyan-500"
                      />
                      <span className="text-sm text-brand-text">{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Right column */}
              <div className="space-y-4">
                {/* Image upload */}
                <div>
                  <label className="label">Product Images (up to 5)</label>

                  {/* Upload area */}
                  <div
                    className="border-2 border-dashed border-brand-border rounded-xl p-6 text-center cursor-pointer hover:border-brand-accent transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files) handleImageUpload(e.dataTransfer.files) }}
                  >
                    <Upload className="w-8 h-8 text-brand-subtle mx-auto mb-2" />
                    <p className="text-sm text-brand-subtle">
                      {uploading ? 'Uploading…' : 'Click or drag images here'}
                    </p>
                    <p className="text-xs text-brand-subtle/60 mt-1">PNG, JPG, WebP up to 5MB each</p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => e.target.files && handleImageUpload(e.target.files)}
                    />
                  </div>

                  {/* URL paste input */}
                  <div className="flex gap-2 mt-3">
                    <input
                      type="url"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      className="input flex-1 text-sm"
                      placeholder="Or paste image URL…"
                    />
                    <button type="button" onClick={addImageByUrl} className="btn-outline px-4 text-sm">Add</button>
                  </div>

                  {/* Image preview grid */}
                  {imageUrls.length > 0 && (
                    <div className="grid grid-cols-4 gap-2 mt-3">
                      {imageUrls.map((url, i) => (
                        <div key={`img-preview-${i}`} className="relative group aspect-square rounded-xl overflow-hidden bg-brand-elevated border border-brand-border">
                          <Image src={url} alt={`Image ${i + 1}`} fill className="object-cover" />
                          {i === 0 && (
                            <div className="absolute top-1 left-1 bg-brand-accent text-brand-dark text-[9px] font-bold px-1.5 py-0.5 rounded">MAIN</div>
                          )}
                          <button
                            onClick={() => setImageUrls((prev) => prev.filter((_, idx) => idx !== i))}
                            className="absolute top-1 right-1 w-5 h-5 bg-brand-danger rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-3 h-3 text-white" />
                          </button>
                          <div className="absolute bottom-1 left-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <GripVertical className="w-3 h-3 text-white" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Specs JSON */}
                <div>
                  <label className="label">Specifications (JSON)</label>
                  <textarea
                    value={productForm.specs}
                    onChange={(e) => setProductForm((f) => ({ ...f, specs: e.target.value }))}
                    className="textarea font-mono text-xs"
                    rows={8}
                    placeholder={'{\n  "RAM": "8GB",\n  "Storage": "256GB SSD"\n}'}
                  />
                  <p className="text-xs text-brand-subtle mt-1">Key-value pairs displayed in the specs table on the product page</p>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-brand-surface border-t border-brand-border px-6 py-4 flex justify-end gap-3">
              <button onClick={() => setShowProductForm(false)} className="btn-outline">Cancel</button>
              <button onClick={saveProduct} className="btn-primary">
                <Check className="w-4 h-4" /> {editingProduct ? 'Save Changes' : 'Create Product'}
              </button>
            </div>
          </div>
        </>
      )}

      {/* ── Blog Form Modal ───────────────────────────────────────────── */}
      {showBlogForm && (
        <>
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" onClick={() => setShowBlogForm(false)} />
          <div className="fixed inset-4 z-50 bg-brand-surface border border-brand-border rounded-2xl overflow-y-auto shadow-dropdown">
            <div className="sticky top-0 bg-brand-surface border-b border-brand-border px-6 py-4 flex items-center justify-between z-10">
              <h2 className="font-display font-bold text-brand-text text-lg">
                {editingBlog ? 'Edit Post' : 'New Blog Post'}
              </h2>
              <button onClick={() => setShowBlogForm(false)} className="btn-ghost p-2 rounded-lg"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="label">Title *</label>
                <input value={blogForm.title} onChange={(e) => setBlogForm((f) => ({ ...f, title: e.target.value, slug: slugify(e.target.value) }))} className="input" placeholder="Best Laptops Under KSh 60,000 in Kenya" required />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Slug</label>
                  <input value={blogForm.slug} onChange={(e) => setBlogForm((f) => ({ ...f, slug: e.target.value }))} className="input font-mono text-xs" />
                </div>
                <div>
                  <label className="label">Cover Image URL</label>
                  <input type="url" value={blogForm.cover_image} onChange={(e) => setBlogForm((f) => ({ ...f, cover_image: e.target.value }))} className="input" placeholder="https://images.unsplash.com/…" />
                </div>
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="label">Author</label>
                  <input value={blogForm.author} onChange={(e) => setBlogForm((f) => ({ ...f, author: e.target.value }))} className="input" placeholder="Jane Doe" />
                </div>
                <div>
                  <label className="label">Category</label>
                  <select value={blogForm.category} onChange={(e) => setBlogForm((f) => ({ ...f, category: e.target.value }))} className="select">
                    {['buying-guide','comparison','tips','news','reviews'].map((c) => (
                      <option key={c} value={c}>{c.replace('-', ' ')}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Read Time (mins)</label>
                  <input type="number" value={blogForm.read_time} onChange={(e) => setBlogForm((f) => ({ ...f, read_time: e.target.value }))} className="input" placeholder="5" />
                </div>
              </div>
              <div>
                <label className="label">Excerpt</label>
                <textarea value={blogForm.excerpt} onChange={(e) => setBlogForm((f) => ({ ...f, excerpt: e.target.value }))} className="textarea" rows={2} placeholder="Short summary shown in the blog list…" />
              </div>
              <div>
                <label className="label">Tags (comma separated)</label>
                <input value={blogForm.tags} onChange={(e) => setBlogForm((f) => ({ ...f, tags: e.target.value }))} className="input" placeholder="laptops, kenya, buying guide" />
              </div>
              <div>
                <label className="label">Content (HTML) *</label>
                <textarea value={blogForm.content} onChange={(e) => setBlogForm((f) => ({ ...f, content: e.target.value }))} className="textarea font-mono text-xs" rows={14} placeholder="<h2>Introduction</h2><p>Your article content here…</p>" required />
              </div>
              <div className="flex gap-6">
                {[
                  { key: 'is_published', label: 'Published' },
                  { key: 'is_featured',  label: 'Featured'  },
                ].map(({ key, label }) => (
                  <label key={key} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={blogForm[key as keyof typeof blogForm] as boolean}
                      onChange={(e) => setBlogForm((f) => ({ ...f, [key]: e.target.checked }))}
                      className="w-4 h-4 accent-cyan-500"
                    />
                    <span className="text-sm text-brand-text">{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="sticky bottom-0 bg-brand-surface border-t border-brand-border px-6 py-4 flex justify-end gap-3">
              <button onClick={() => setShowBlogForm(false)} className="btn-outline">Cancel</button>
              <button onClick={saveBlog} className="btn-primary">
                <Check className="w-4 h-4" /> {editingBlog ? 'Save Changes' : 'Publish Post'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
