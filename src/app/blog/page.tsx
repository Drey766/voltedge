'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Clock, Tag, ArrowRight } from 'lucide-react'
import { supabase }   from '@/lib/supabase'
import type { BlogPost, BlogCategory } from '@/types'
import { formatDate, blogUrl, cn } from '@/lib/utils'

const BLOG_CATEGORIES: { label: string; value: BlogCategory | 'all' }[] = [
  { label: 'All',           value: 'all'          },
  { label: 'Buying Guides', value: 'buying-guide' },
  { label: 'Comparisons',   value: 'comparison'   },
  { label: 'Tips & Tricks', value: 'tips'         },
  { label: 'Tech News',     value: 'news'         },
  { label: 'Reviews',       value: 'reviews'      },
]

export default function BlogPage() {
  const [posts,    setPosts]    = useState<BlogPost[]>([])
  const [loading,  setLoading]  = useState(true)
  const [category, setCategory] = useState<BlogCategory | 'all'>('all')

  useEffect(() => {
    const fetch = async () => {
      setLoading(true)
      let query = supabase
        .from('blog_posts')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false })

      if (category !== 'all') query = query.eq('category', category)

      const { data } = await query.limit(20)
      setPosts((data ?? []) as BlogPost[])
      setLoading(false)
    }
    fetch()
  }, [category])

  const featured = posts.find((p) => p.is_featured)
  const rest      = posts.filter((p) => !p.is_featured)

  return (
    <div className="container-site section-padding">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="section-tag justify-center mb-3">VoltEdge Blog</div>
        <h1 className="text-display-md font-display font-black text-brand-text mb-3">
          Tech Insights for Kenya
        </h1>
        <p className="text-brand-subtle max-w-xl mx-auto">
          Buying guides, comparisons, tips and the latest tech news — written for Kenyan consumers.
        </p>
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 flex-wrap justify-center mb-10">
        {BLOG_CATEGORIES.map(({ label, value }) => (
          <button
            key={value}
            onClick={() => setCategory(value)}
            className={cn(
              'px-4 py-2 rounded-full text-sm font-medium transition-all',
              category === value
                ? 'bg-brand-accent text-brand-dark'
                : 'bg-brand-elevated text-brand-subtle hover:text-brand-text border border-brand-border'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid md:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={`skeleton-blog-${i}`} className="card">
              <div className="skeleton aspect-video" />
              <div className="p-5 space-y-2">
                <div className="skeleton h-4 w-1/3 rounded" />
                <div className="skeleton h-5 w-full rounded" />
                <div className="skeleton h-3 w-3/4 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Featured post hero */}
          {featured && (
            <Link href={blogUrl(featured.slug)} className="block mb-10 group">
              <div className="card-hover md:flex overflow-hidden rounded-3xl">
                <div className="relative md:w-1/2 aspect-video md:aspect-auto">
                  <Image src={featured.cover_image} alt={featured.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-r from-brand-dark/50 to-transparent" />
                  <span className="absolute top-4 left-4 badge-new">Featured</span>
                </div>
                <div className="md:w-1/2 p-8 flex flex-col justify-center">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-xs bg-brand-accent/10 text-brand-accent px-3 py-1 rounded-full font-medium capitalize">
                      {featured.category.replace('-', ' ')}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-brand-subtle">
                      <Clock className="w-3 h-3" /> {featured.read_time} min read
                    </span>
                  </div>
                  <h2 className="text-2xl font-display font-black text-brand-text mb-3 group-hover:text-brand-accent transition-colors">
                    {featured.title}
                  </h2>
                  <p className="text-brand-subtle text-sm leading-relaxed mb-5 line-clamp-3">{featured.excerpt}</p>
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-brand-subtle">
                      By {featured.author} · {formatDate(featured.created_at)}
                    </div>
                    <span className="flex items-center gap-1 text-brand-accent text-sm font-medium">
                      Read More <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          )}

          {/* Regular post grid */}
          {rest.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rest.map((post) => (
                <Link key={post.id} href={blogUrl(post.slug)} className="block group">
                  <div className="card-hover h-full flex flex-col">
                    <div className="relative aspect-video overflow-hidden rounded-t-2xl">
                      <Image src={post.cover_image} alt={post.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                    <div className="p-5 flex flex-col flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <span className="text-xs bg-brand-accent/10 text-brand-accent px-2 py-0.5 rounded-full font-medium capitalize flex items-center gap-1">
                          <Tag className="w-3 h-3" /> {post.category.replace('-', ' ')}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-brand-subtle">
                          <Clock className="w-3 h-3" /> {post.read_time} min
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-brand-text mb-2 group-hover:text-brand-accent transition-colors line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-brand-subtle text-sm line-clamp-2 mb-4 flex-1">{post.excerpt}</p>
                      <p className="text-xs text-brand-subtle mt-auto">
                        {post.author} · {formatDate(post.created_at)}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            !featured && (
              <div className="text-center py-16">
                <p className="text-brand-subtle">No posts in this category yet. Check back soon!</p>
              </div>
            )
          )}
        </>
      )}
    </div>
  )
}
