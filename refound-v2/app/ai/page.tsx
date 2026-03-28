'use client'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'

const EXAMPLES = [
  'Lost my iPhone 14 Pro with a cracked screen near Times Square on Friday',
  'Found a brown leather wallet with cards near Central Park',
  'Missing keys with a red keychain, lost at a coffee shop on Monday',
  'Found a blue backpack with a laptop inside at the city library',
]

export default function AISearchPage() {
  const params = useSearchParams()
  const [query, setQuery] = useState(params.get('q') ?? '')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ message: string; matches: any[] } | null>(null)
  const [error, setError] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => { if (params.get('q')) search(params.get('q')!) }, [])

  const search = async (q = query) => {
    if (!q.trim()) return
    setLoading(true); setError(''); setResult(null)
    try {
      const res = await fetch('/api/ai', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q })
      })
      if (!res.ok) throw new Error('Search failed. Please try again.')
      setResult(await res.json())
    } catch (e: any) { setError(e.message) }
    setLoading(false)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="w-14 h-14 rounded-2xl bg-ink flex items-center justify-center text-2xl mx-auto mb-4">🤖</div>
        <h1 className="font-display text-3xl text-ink mb-2">AI Search</h1>
        <p className="text-ink/45 text-sm leading-relaxed max-w-sm mx-auto">
          Describe your lost or found item in natural language. Our AI will scan all listings and find the best matches.
        </p>
      </div>

      {/* Search box */}
      <div className="surface p-1 mb-3">
        <textarea
          ref={textareaRef}
          className="w-full px-4 py-3.5 text-sm text-ink placeholder:text-ink/30 resize-none outline-none bg-transparent leading-relaxed"
          rows={4}
          placeholder="Describe what you lost or found in detail — include colour, material, location, date, and any unique features…"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) search() }}
        />
        <div className="flex items-center justify-between px-3 pb-3">
          <span className="text-[11px] text-ink/25">⌘↵ to search</span>
          <button className="btn-moss btn-sm" onClick={() => search()} disabled={loading || !query.trim()}>
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Searching…
              </span>
            ) : 'Search with AI →'}
          </button>
        </div>
      </div>

      {/* Example chips */}
      <div className="flex flex-wrap gap-2 mb-8">
        {EXAMPLES.map(e => (
          <button key={e} onClick={() => { setQuery(e); search(e) }}
            className="text-[11px] px-3 py-1.5 bg-white border border-ink/10 rounded-full text-ink/45 hover:text-ink/70 hover:border-ink/20 transition-colors text-left">
            {e.slice(0, 45)}…
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="surface-sm p-4 border-l-4 border-clay mb-6">
          <p className="text-sm text-clay">{error}</p>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="text-center py-10 animate-fade-in">
          <div className="w-10 h-10 border-3 border-ink/10 border-t-ink rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-ink/40">AI is scanning all listings…</p>
        </div>
      )}

      {/* Results */}
      {result && !loading && (
        <div className="animate-fade-up space-y-5">
          {/* AI message */}
          <div className="surface p-5 border-l-4 border-moss">
            <p className="text-[11px] font-semibold text-moss uppercase tracking-wider mb-2">AI Response</p>
            <p className="text-sm text-ink/70 leading-relaxed">{result.message}</p>
          </div>

          {/* Matches */}
          {result.matches.length > 0 ? (
            <>
              <p className="text-xs text-ink/40 uppercase tracking-wider font-medium">
                {result.matches.length} potential match{result.matches.length !== 1 ? 'es' : ''}
              </p>
              <div className="space-y-3">
                {result.matches.map((m: any) => (
                  <Link key={m.id} href={`/items/${m.id}`}
                    className="surface block p-5 hover:shadow-lifted transition-all duration-200 hover:-translate-y-0.5">
                    <div className="flex items-start gap-3">
                      <span className={`shrink-0 mt-0.5 ${m.type === 'lost' ? 'badge-lost' : 'badge-found'}`}>{m.type}</span>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-ink text-sm mb-1 truncate">{m.title}</h3>
                        <p className="text-xs text-ink/45 mb-2">📍 {m.location}</p>
                        {m.reason && (
                          <div className="bg-moss-light text-moss-dark text-xs px-3 py-2 rounded-lg inline-block">
                            💡 {m.reason}
                          </div>
                        )}
                      </div>
                      <svg className="w-4 h-4 text-ink/20 shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-8 surface">
              <div className="text-3xl mb-3">🔍</div>
              <p className="text-sm font-medium text-ink mb-1">No matches found</p>
              <p className="text-xs text-ink/40 mb-4">Try adjusting your description or <Link href="/report" className="text-moss hover:underline">report your item</Link></p>
              <Link href="/browse" className="btn-ghost btn-sm">Browse all listings</Link>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
