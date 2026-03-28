import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createServerSupabase, CATEGORY_ICONS } from '@/lib/supabase'

export async function generateMetadata({ params }: { params: { id: string } }) {
  const supabase = createServerSupabase()
  const { data } = await supabase.from('items').select('title, description').eq('id', params.id).single()
  return data ? { title: data.title, description: data.description?.slice(0, 120) } : {}
}

export default async function ItemDetailPage({ params }: { params: { id: string } }) {
  const supabase = createServerSupabase()
  const [{ data: item }, { data: { user } }] = await Promise.all([
    supabase.from('items').select('*').eq('id', params.id).single(),
    supabase.auth.getUser(),
  ])
  if (!item) notFound()

  const icon = CATEGORY_ICONS[item.category] ?? '📦'
  const date = new Date(item.date || item.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
  const isOwner = user?.id === item.user_id

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <Link href="/browse" className="inline-flex items-center gap-2 text-sm text-ink/40 hover:text-ink transition-colors mb-8">
        ← Back to browse
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Image */}
        <div>
          <div className="relative h-80 sm:h-96 rounded-3xl overflow-hidden bg-mist shadow-card">
            {item.image_url ? (
              <Image src={item.image_url} alt={item.title} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-7xl">{icon}</div>
            )}
          </div>

          {/* Map */}
          <div className="mt-5">
            <p className="field-label mb-2">Location</p>
            <div className="rounded-2xl overflow-hidden border border-ink/8 shadow-soft">
              <iframe
                src={`https://maps.google.com/maps?q=${encodeURIComponent(item.location)}&output=embed`}
                className="w-full h-52" loading="lazy" />
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col">
          {/* Badges */}
          <div className="flex items-center gap-2 mb-4">
            <span className={item.type === 'lost' ? 'badge-lost' : 'badge-found'}>{item.type}</span>
            {item.status === 'resolved' && <span className="badge-resolved">Resolved</span>}
            <span className="badge bg-mist text-ink/50 border border-ink/8">{item.category}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl text-ink leading-tight mb-5">{item.title}</h1>

          {/* Meta grid */}
          <div className="surface-sm p-4 mb-6 grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="field-label">Date</p>
              <p className="text-ink/70">{date}</p>
            </div>
            <div>
              <p className="field-label">Location</p>
              <p className="text-ink/70">{item.location}</p>
            </div>
          </div>

          <div className="mb-6">
            <p className="field-label mb-2">Description</p>
            <p className="text-sm text-ink/65 leading-relaxed whitespace-pre-line">{item.description}</p>
          </div>

          {/* Contact */}
          <div className="surface p-5 mt-auto">
            <p className="font-medium text-ink text-sm mb-4">Get in touch</p>
            <div className="space-y-3">
              {item.contact_email && (
                <a href={`mailto:${item.contact_email}`}
                  className="flex items-center gap-3 text-sm text-moss hover:text-moss-dark transition-colors">
                  <span className="w-8 h-8 rounded-lg bg-moss-light flex items-center justify-center text-base">✉️</span>
                  {item.contact_email}
                </a>
              )}
              {item.contact_phone && (
                <a href={`tel:${item.contact_phone}`}
                  className="flex items-center gap-3 text-sm text-moss hover:text-moss-dark transition-colors">
                  <span className="w-8 h-8 rounded-lg bg-moss-light flex items-center justify-center text-base">📞</span>
                  {item.contact_phone}
                </a>
              )}
            </div>
            <div className="divider !my-4" />
            <Link href={`/ai?q=${encodeURIComponent(item.title + ' ' + item.location)}`}
              className="btn-ghost w-full !text-xs !py-2">
              🤖 Find more similar items with AI
            </Link>
          </div>

          {/* Owner actions */}
          {isOwner && item.status === 'active' && (
            <ResolveButton id={item.id} />
          )}
        </div>
      </div>
    </div>
  )
}

function ResolveButton({ id }: { id: string }) {
  async function resolve() {
    'use server'
    const supabase = createServerSupabase()
    await supabase.from('items').update({ status: 'resolved' }).eq('id', id)
  }
  return (
    <form action={resolve} className="mt-4">
      <button type="submit" className="btn-ghost w-full !text-xs !py-2 !text-ink/40">
        ✓ Mark as resolved
      </button>
    </form>
  )
}
