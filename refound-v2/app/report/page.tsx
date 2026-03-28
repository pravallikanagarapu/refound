'use client'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { supabase, CATEGORIES, type Item } from '@/lib/supabase'
import { toast } from '@/components/Toast'

export default function ReportPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [type, setType] = useState<'lost' | 'found'>('lost')
  const [form, setForm] = useState({
    title: '', description: '', category: '', location: '',
    date: new Date().toISOString().slice(0, 10),
    contact_email: '', contact_phone: ''
  })
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [matches, setMatches] = useState<any[]>([])
  const [aiMessage, setAiMessage] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.push('/auth')
      else { setUser(data.user); setForm(f => ({ ...f, contact_email: data.user!.email ?? '' })) }
    })
  }, [])

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    if (f.size > 5 * 1024 * 1024) { toast('Image must be under 5MB', 'error'); return }
    setFile(f); setPreview(URL.createObjectURL(f))
  }

  const submit = async () => {
    if (!form.title || !form.category || !form.location || !form.description) {
      toast('Please fill in all required fields.', 'error'); return
    }
    setLoading(true)
    try {
      let image_url: string | null = null
      if (file && user) {
        const ext = file.name.split('.').pop()
        const path = `${user.id}/${Date.now()}.${ext}`
        const { error: upErr } = await supabase.storage.from('item-photos').upload(path, file, { upsert: true })
        if (upErr) throw upErr
        image_url = supabase.storage.from('item-photos').getPublicUrl(path).data.publicUrl
      }

      const { data: item, error } = await supabase.from('items').insert({
        user_id: user.id, type, ...form, image_url, status: 'active'
      }).select().single()
      if (error) throw error

      toast('Item reported successfully!', 'success')

      // AI match scan
      try {
        const res = await fetch('/api/ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: `${form.title} ${form.category} ${form.description} ${form.location}`, excludeId: item.id })
        })
        const ai = await res.json()
        if (ai.matches?.length) { setMatches(ai.matches); setAiMessage(ai.message) }
        else router.push(`/items/${item.id}`)
      } catch { router.push(`/items/${item.id}`) }
    } catch (e: any) {
      toast(e.message, 'error')
    }
    setLoading(false)
  }

  // ── Match Results Screen ──
  if (matches.length > 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 animate-fade-up">
        <div className="surface p-6 mb-5 border-l-4 border-moss">
          <div className="flex items-start gap-3">
            <span className="text-2xl">✨</span>
            <div>
              <h3 className="font-medium text-ink mb-1">Potential matches found!</h3>
              <p className="text-sm text-ink/55 leading-relaxed">{aiMessage}</p>
            </div>
          </div>
        </div>
        <div className="space-y-3 mb-6">
          {matches.map((m: any) => (
            <Link key={m.id} href={`/items/${m.id}`}
              className="surface-sm block p-4 hover:shadow-lifted transition-all hover:-translate-y-0.5">
              <div className="flex items-center gap-2 mb-2">
                <span className={m.type === 'lost' ? 'badge-lost' : 'badge-found'}>{m.type}</span>
                <span className="font-medium text-sm text-ink">{m.title}</span>
              </div>
              <p className="text-xs text-ink/45 mb-2">📍 {m.location}</p>
              {m.reason && <p className="text-xs text-moss italic bg-moss-light px-3 py-1.5 rounded-lg">{m.reason}</p>}
            </Link>
          ))}
        </div>
        <button onClick={() => router.push('/browse')} className="btn-ghost w-full">
          Continue to Browse
        </button>
      </div>
    )
  }

  // ── Report Form ──
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl text-ink mb-1">Report an item</h1>
        <p className="text-ink/45 text-sm">The more detail you provide, the easier it is to find a match.</p>
      </div>

      {/* Type Selector */}
      <div className="grid grid-cols-2 gap-3 mb-8 max-w-xs">
        {(['lost', 'found'] as const).map(t => (
          <button key={t} onClick={() => setType(t)}
            className={`py-3 rounded-2xl text-sm font-medium border-2 transition-all ${
              type === t
                ? t === 'lost'
                  ? 'bg-clay-light text-clay border-clay/30'
                  : 'bg-moss-light text-moss-dark border-moss/30'
                : 'bg-white text-ink/40 border-ink/8 hover:border-ink/20'
            }`}>
            {t === 'lost' ? '😔 I lost something' : '🙌 I found something'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        {/* Left column (3/5) */}
        <div className="md:col-span-3 space-y-5">
          <div>
            <label className="field-label">Item title *</label>
            <input className="field-input" value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Black leather wallet" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="field-label">Category *</label>
              <select className="field-select" value={form.category} onChange={e => set('category', e.target.value)}>
                <option value="">Select…</option>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">Date *</label>
              <input className="field-input" type="date" value={form.date} onChange={e => set('date', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="field-label">Location *</label>
            <input className="field-input" value={form.location} onChange={e => set('location', e.target.value)} placeholder="e.g. Central Park, New York" />
          </div>
          {form.location && (
            <div className="rounded-2xl overflow-hidden border border-ink/8">
              <iframe
                src={`https://maps.google.com/maps?q=${encodeURIComponent(form.location)}&output=embed`}
                className="w-full h-40" loading="lazy" />
            </div>
          )}
          <div>
            <label className="field-label">Description *</label>
            <textarea className="field-textarea h-28" value={form.description}
              onChange={e => set('description', e.target.value)}
              placeholder="Colour, brand, unique marks, contents — the more detail the better." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="field-label">Contact email</label>
              <input className="field-input" type="email" value={form.contact_email} onChange={e => set('contact_email', e.target.value)} />
            </div>
            <div>
              <label className="field-label">Contact phone</label>
              <input className="field-input" value={form.contact_phone} onChange={e => set('contact_phone', e.target.value)} placeholder="+1 555 000 0000" />
            </div>
          </div>
        </div>

        {/* Right column (2/5) */}
        <div className="md:col-span-2">
          <label className="field-label">Photo (optional)</label>
          <div
            onClick={() => fileRef.current?.click()}
            className={`relative rounded-2xl border-2 border-dashed cursor-pointer transition-all overflow-hidden
              ${preview ? 'border-transparent' : 'border-ink/15 hover:border-moss/50 bg-mist/50 hover:bg-moss-light/30'}`}
            style={{ minHeight: 220 }}>
            {preview ? (
              <>
                <Image src={preview} alt="preview" fill className="object-cover" />
                <div className="absolute inset-0 bg-black/20 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-white text-sm font-medium bg-black/50 px-3 py-1.5 rounded-full">Change photo</span>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full py-12 text-center px-4">
                <div className="text-4xl mb-3">📷</div>
                <p className="text-sm text-ink/50 font-medium">Click to upload</p>
                <p className="text-xs text-ink/30 mt-1">PNG, JPG up to 5MB</p>
              </div>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
          {preview && (
            <button onClick={() => { setFile(null); setPreview(null) }} className="text-xs text-clay hover:underline mt-2">
              Remove photo
            </button>
          )}
        </div>
      </div>

      <div className="divider" />
      <button className="btn-moss !px-10 !py-3 !text-base" onClick={submit} disabled={loading}>
        {loading ? (
          <span className="flex items-center gap-2">
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Submitting…
          </span>
        ) : 'Submit Report'}
      </button>
    </div>
  )
}
