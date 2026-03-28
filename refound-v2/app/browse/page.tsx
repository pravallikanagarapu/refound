'use client'
import { useEffect, useState, useCallback } from 'react'
import { supabase, CATEGORIES, type Item } from '@/lib/supabase'
import ItemCard, { ItemCardSkeleton } from '@/components/ItemCard'
import clsx from 'clsx'

export default function BrowsePage() {
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [type, setType] = useState('')
  const [category, setCategory] = useState('')
  const [search, setSearch] = useState('')

  const fetch = useCallback(async () => {
    setLoading(true)
    let q = supabase.from('items').select('*').eq('status', 'active').order('created_at', { ascending: false })
    if (type) q = q.eq('type', type)
    if (category) q = q.eq('category', category)
    const { data } = await q
    setItems(data ?? [])
    setLoading(false)
  }, [type, category])

  useEffect(() => { fetch() }, [fetch])

  const filtered = search.trim()
    ? items.filter(i =>
        [i.title, i.description, i.location].some(f => f.toLowerCase().includes(search.toLowerCase()))
      )
    : items

  const TypeChip = ({ value, label }: { value: string; label: string }) => (
    <button onClick={() => setType(value)}
      className={clsx(
        'px-4 py-2 rounded-full text-xs font-medium border transition-all duration-150',
        type === value
          ? 'bg-ink text-paper border-ink'
          : 'bg-white text-ink/50 border-ink/12 hover:border-ink/25 hover:text-ink/70'
      )}>
      {label}
    </button>
  )

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-3xl text-ink mb-1">Browse Items</h1>
        <p className="text-sm text-ink/40">{filtered.length} active listing{filtered.length !== 1 ? 's' : ''}</p>
      </div>

      {/* Filters */}
      <div className="surface-sm p-4 mb-8 flex flex-wrap gap-3 items-center">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            className="field-input !pl-10"
            placeholder="Search items, locations…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Type filters */}
        <div className="flex gap-2">
          <TypeChip value="" label="All" />
          <TypeChip value="lost" label="Lost" />
          <TypeChip value="found" label="Found" />
        </div>

        {/* Category */}
        <select className="field-select !w-auto min-w-[160px]" value={category} onChange={e => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => <ItemCardSkeleton key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24">
          <div className="text-5xl mb-4">🔍</div>
          <h3 className="font-display text-xl text-ink mb-2">Nothing found</h3>
          <p className="text-sm text-ink/40">Try adjusting your filters or search term.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item, i) => <ItemCard key={item.id} item={item} delay={i * 40} />)}
        </div>
      )}
    </div>
  )
}
