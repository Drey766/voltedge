'use client'

import React, { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Clock, ArrowLeft, Share2, ArrowRight, Tag } from 'lucide-react'
import { supabase }   from '@/lib/supabase'
import type { BlogPost } from '@/types'
import { formatDate, blogUrl } from '@/lib/utils'
import toast from 'react-hot-toast'

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>()
  const [post,    setPost]    = useState<BlogPost | null>(null)
  const [related, setRelated] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!slug) return
    const fetch = async () => {
      setLoading(true)
      const { data } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('slug', slug)
        .eq('is_published', true)
        .single()

      if (data) {
        setPost(data as BlogPost)
        const { data: rel } = await supabase
          .from('blog_posts')
          .select('*')
          .eq('category', data.category)
          .eq('is_published', true)
          .neq('id', data.id)
          .limit(3)
        setRelated((rel ?? []) as BlogPost[])
      }
      setLoading(false)
    }
    fetch()
  }, [slug])

  const handleShare = async () => {
    try {
      await navigator.share({ title: post?.title, url: window.location.href })
    } catch {
      navigator.clipboard.writeText(window.location.href)
      toast.success('Link copied to clipboard!')
    }
  }

  if (loading) return (
    <div className="container-site section-padding max-w-4xl">
      <div className="skeleton h-8 w-3/4 rounded mb-4" />
      <div className="skeleton aspect-video rounded-2xl mb-8" />
      <div className="space-y-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={`skeleton-line-${i}`} className={`skeleton h-4 rounded ${i % 4 === 3 ? 'w-2/3' : 'w-full'}`} />
        ))}
      </div>
    </div>
  )

  if (!post) return (
    <div className="container-site section-padding text-center py-24">
      <p className="text-brand-subtle text-lg mb-4">Article not found.</p>
      <Link href="/blog" className="btn-primary">Back to Blog</Link>
    </div>
  )

  return (
    <div className="container-site section-padding">
      <div className="max-w-3xl mx-auto">

        {/* Back link */}
        <Link href="/blog" className="flex items-center gap-2 text-sm text-brand-subtle hover:text-brand-accent transition-colors mb-8">
          <ArrowLeft className="w-4 h-4" /> Back to Blog
        </Link>

        {/* Category + meta */}
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <span className="flex items-center gap-1 text-xs bg-brand-accent/10 text-brand-accent px-3 py-1 rounded-full font-medium capitalize">
            <Tag className="w-3 h-3" /> {post.category.replace('-', ' ')}
          </span>
          <span className="flex items-center gap-1 text-xs text-brand-subtle">
            <Clock className="w-3 h-3" /> {post.read_time} min read
          </span>
          <span className="text-xs text-brand-subtle">{formatDate(post.created_at)}</span>
        </div>

        {/* Title */}
        <h1 className="text-display-md font-display font-black text-brand-text mb-6 leading-tight">
          {post.title}
        </h1>

        {/* Author row */}
        <div className="flex items-center justify-between mb-8 pb-6 border-b border-brand-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-brand-accent/20 border border-brand-accent/40 flex items-center justify-center text-brand-accent font-bold text-sm">
              {post.author.charAt(0)}
            </div>
            <div>
              <p className="text-sm font-semibold text-brand-text">{post.author}</p>
              <p className="text-xs text-brand-subtle">VoltEdge Writer</p>
            </div>
          </div>
          <button onClick={handleShare} className="btn-ghost text-sm flex items-center gap-2 border border-brand-border rounded-xl px-4 py-2">
            <Share2 className="w-4 h-4" /> Share
          </button>
        </div>

        {/* Cover image */}
        <div className="relative aspect-video rounded-2xl overflow-hidden mb-10">
          <Image
            src={post.cover_image}
            alt={post.title}
            fill
            className="object-cover"
            priority
            sizes="(max-width: 768px) 100vw, 800px"
          />
        </div>

        {/* Article body */}
        <div
          className="prose-article"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-10 pt-8 border-t border-brand-border">
            <span className="text-xs text-brand-subtle font-medium">Tags:</span>
            {post.tags.map((tag) => (
              <span key={tag} className="text-xs bg-brand-elevated border border-brand-border text-brand-subtle px-3 py-1 rounded-full">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Shop CTA banner */}
        <div className="mt-12 rounded-2xl bg-gradient-to-r from-brand-accent/10 to-brand-blue/10 border border-brand-border p-8 text-center">
          <p className="text-xs text-brand-accent font-semibold uppercase tracking-wider mb-2">Ready to Buy?</p>
          <h3 className="text-xl font-display font-black text-brand-text mb-3">
            Shop the Products Mentioned in This Article
          </h3>
          <p className="text-brand-subtle text-sm mb-5">
            Fast delivery across Kenya · M-Pesa payments · Warranty included
          </p>
          <Link href="/shop" className="btn-primary">
            Browse Shop <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Related posts */}
      {related.length > 0 && (
        <div className="mt-20 max-w-5xl mx-auto">
          <h2 className="text-xl font-display font-bold text-brand-text mb-6">Related Articles</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {related.map((p) => (
              <Link key={p.id} href={blogUrl(p.slug)} className="group block">
                <div className="card-hover h-full">
                  <div className="relative aspect-video overflow-hidden rounded-t-2xl">
                    <Image src={p.cover_image} alt={p.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-brand-accent mb-2 capitalize">{p.category.replace('-', ' ')}</p>
                    <h3 className="text-sm font-semibold text-brand-text group-hover:text-brand-accent transition-colors line-clamp-2">
                      {p.title}
                    </h3>
                    <p className="text-xs text-brand-subtle mt-1">{p.read_time} min read</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
