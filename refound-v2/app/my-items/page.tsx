'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { supabase, CATEGORY_ICONS, type Item } from '@/lib/supabase'
import { toast } from '@/components/Toast'

export default function MyItemsPage() {
  const router = useRouter()
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'active' | 'resolved'>('all')

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { router.push('/auth'); return }
      supabase.from('items').select('*').eq('user_id', data.user.id)
        .order('created_at', { ascending: false })
        .then(({ data: items }) => { setItems(items ?? []); setLoading(false) })
    })
  }, [])

  const deleteItem = async (id: string) => {
    if (!confirm('Delete this report? This cannot be undone.')) return
    const { error } = await supabase.from('items').delete().eq('id', id)
    if (error) { toast('Failed to delete.', 'error'); return }
    setItems(i => i.filter(x => x.id !== id))
    toast('Report deleted.', 'success')
  }

  const resolve = async (id: string) => {
    const { error } = await supabase.from('items').update({ status: 'resolved' }).eq('id', id)
    if (error) { toast('Failed to update.', 'error'); return }
    setItems(i => i.map(x => x.id === id ? { ...x, status: 'resolved' } : x))
    toast('Marked as resolved! 🎉', 'success')
  }

  const filtered = filter === 'all' ? items : items.filter(i => i.status === filter)
  const active = items.filter(i => i.status === 'active').length
  const resolved = items.filter(i => i.status === 'resolved').length

  if (loading) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center text-ink/30 text-sm">Loading…</div>
  )

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl text-ink mb-1">My Reports</h1>
          <p className="text-sm text-ink/40">{active} active · {resolved} resolved</p>
        </div>
        <Link href="/report" className="btn-moss btn-sm">+ New Report</Link>
      </div>

      {/* Stats cards */}
      {items.length > 0 && (
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: 'Total', value: items.length, color: 'bg-mist text-ink' },
            { label: 'Active', value: active, color: 'bg-moss-light text-moss-dark' },
            { label: 'Resolved', value: resolved, color: 'bg-amber-light text-amber' },
          ].map(s => (
            <div key={s.label} className={`${s.color} rounded-2xl p-4 text-center`}>
              <div className="font-display text-2xl">{s.value}</div>
              <div className="text-[11px] uppercase tracking-wider opacity-60 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Filter tabs */}
      {items.length > 0 && (
        <div className="flex gap-2 mb-6">
          {(['all', 'active', 'resolved'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-all ${
                filter === f ? 'bg-ink text-paper border-ink' : 'bg-white text-ink/45 border-ink/12 hover:border-ink/25'
              }`}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      )}

      {/* Empty state */}
      {items.length === 0 ? (
        <div className="surface text-center py-16 px-8">
          <div className="text-5xl mb-4">📋</div>
          <h3 className="font-display text-xl text-ink mb-2">No reports yet</h3>
          <p className="text-sm text-ink/40 mb-6">Start by reporting a lost or found item.</p>
          <Link href="/report" className="btn-moss">Report an Item</Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-ink/30 text-sm">No {filter} reports.</div>
      ) : (
        <div className="space-y-3">
          {filtered.map(item => {
            const icon = CATEGORY_ICONS[item.category] ?? '📦'
            const date = new Date(item.date || item.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
            return (
              <div key={item.id} className="surface p-4 flex items-center gap-4">
                {/* Thumbnail */}
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-mist shrink-0 flex items-center justify-center text-2xl">
                  {item.image_url
                    ? <Image src={item.image_url} alt={item.title} width={56} height={56} className="object-cover w-full h-full" />
                    : icon
                  }
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={item.type === 'lost' ? 'badge-lost' : 'badge-found'}>{item.type}</span>
                    <span className={`badge ${item.status === 'active' ? 'bg-moss-light text-moss-dark' : 'badge-resolved'}`}>
                      {item.status}
                    </span>
                  </div>
                  <h3 className="font-medium text-ink text-sm truncate">{item.title}</h3>
                  <p className="text-xs text-ink/40 mt-0.5">📍 {item.location} · {date}</p>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-1.5 shrink-0 items-end">
                  <Link href={`/items/${item.id}`} className="text-xs text-moss hover:text-moss-dark font-medium transition-colors">
                    View →
                  </Link>
                  {item.status === 'active' && (
                    <button onClick={() => resolve(item.id)} className="text-xs text-ink/35 hover:text-ink/60 transition-colors">
                      Mark resolved
                    </button>
                  )}
                  <button onClick={() => deleteItem(item.id)} className="text-xs text-clay/60 hover:text-clay transition-colors">
                    Delete
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
