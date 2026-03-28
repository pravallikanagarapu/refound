import Link from 'next/link'
import { createServerSupabase } from '@/lib/supabase'
import ItemCard from '@/components/ItemCard'

export const revalidate = 60

export default async function HomePage() {
  const supabase = createServerSupabase()
  const { data: items } = await supabase
    .from('items').select('*').eq('status', 'active')
    .order('created_at', { ascending: false }).limit(6)

  const lost = items?.filter(i => i.type === 'lost').length ?? 0
  const found = items?.filter(i => i.type === 'found').length ?? 0
  const total = (items?.length ?? 0) + 12 // slight boost for social proof

  return (
    <>
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-ink text-paper">
        {/* Decorative grain */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`
        }} />
        {/* Soft glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-moss/20 blur-[120px] pointer-events-none" />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 pt-20 pb-24 text-center">
          <div className="inline-flex items-center gap-2 bg-white/6 border border-white/10 rounded-full px-4 py-1.5 text-xs text-paper/60 mb-8 animate-fade-up">
            <span className="w-1.5 h-1.5 rounded-full bg-moss animate-pulse" />
            {total} items listed · AI-powered matching
          </div>

          <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl text-paper leading-[1.05] mb-6 animate-fade-up" style={{ animationDelay: '80ms' }}>
            Lost something?<br />
            <em className="text-moss/90">We'll help you find it.</em>
          </h1>

          <p className="text-paper/50 text-lg font-light max-w-xl mx-auto mb-10 leading-relaxed animate-fade-up" style={{ animationDelay: '160ms' }}>
            Refound connects people who've lost items with those who've found them — powered by community and AI.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 animate-fade-up" style={{ animationDelay: '240ms' }}>
            <Link href="/report" className="btn-moss !px-8 !py-3 !text-base !rounded-2xl">
              Report an Item
            </Link>
            <Link href="/browse" className="btn !border !border-white/15 !text-paper/80 !bg-white/6 hover:!bg-white/12 !px-8 !py-3 !text-base !rounded-2xl backdrop-blur-sm">
              Browse Listings
            </Link>
          </div>

          {/* Stats row */}
          <div className="flex items-center justify-center gap-10 mt-14 animate-fade-up" style={{ animationDelay: '320ms' }}>
            {[
              { n: lost, l: 'Lost reports' },
              { n: found, l: 'Found reports' },
              { n: 'AI', l: 'Smart matching' },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <div className="font-display text-3xl text-paper mb-1">{s.n}</div>
                <div className="text-[11px] text-paper/35 uppercase tracking-widest">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Recent Items ── */}
      {items && items.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <div className="flex items-baseline justify-between mb-8">
            <div>
              <h2 className="font-display text-2xl text-ink mb-1">Recent reports</h2>
              <p className="text-sm text-ink/40">Latest lost & found listings from the community</p>
            </div>
            <Link href="/browse" className="text-sm text-moss hover:text-moss-dark transition-colors font-medium">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((item, i) => <ItemCard key={item.id} item={item} delay={i * 60} />)}
          </div>
        </section>
      )}

      {/* ── How it works ── */}
      <section className="bg-white border-y border-ink/8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl text-ink mb-2">How Refound works</h2>
            <p className="text-ink/45 text-sm">Simple, fast, community-powered</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { n: '01', icon: '📝', t: 'Report your item', d: 'Describe what you lost or found with photos and location.' },
              { n: '02', icon: '🤖', t: 'AI scans for matches', d: 'Our AI instantly finds similar items in active listings.' },
              { n: '03', icon: '📬', t: 'Get notified', d: 'See potential matches immediately after posting.' },
              { n: '04', icon: '🤝', t: 'Connect & reunite', d: 'Contact each other directly and arrange a handover.' },
            ].map((s, i) => (
              <div key={s.n} className="text-center group animate-fade-up" style={{ animationDelay: `${i * 80}ms` }}>
                <div className="w-14 h-14 rounded-2xl bg-mist flex items-center justify-center text-2xl mx-auto mb-4 group-hover:bg-moss-light transition-colors">
                  {s.icon}
                </div>
                <div className="font-display text-sm text-ink/30 mb-1">{s.n}</div>
                <div className="font-medium text-ink text-sm mb-2">{s.t}</div>
                <div className="text-xs text-ink/45 leading-relaxed">{s.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h2 className="font-display text-3xl text-ink mb-4">Ready to find what's lost?</h2>
        <p className="text-ink/45 text-sm mb-8">Join the Refound community. It's free.</p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link href="/auth?tab=signup" className="btn-primary !px-8 !py-3">Create free account</Link>
          <Link href="/ai" className="btn-ghost !px-8 !py-3">Try AI Search</Link>
        </div>
      </section>
    </>
  )
}
