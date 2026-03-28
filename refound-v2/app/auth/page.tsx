'use client'
import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { toast } from '@/components/Toast'

export default function AuthPage() {
  const router = useRouter()
  const params = useSearchParams()
  const [tab, setTab] = useState<'login' | 'signup'>(params.get('tab') === 'signup' ? 'signup' : 'login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { if (data.user) router.push('/browse') })
  }, [])

  const submit = async () => {
    if (!form.email || !form.password) { toast('Please fill in all fields.', 'error'); return }
    setLoading(true)
    try {
      if (tab === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email: form.email, password: form.password })
        if (error) throw error
        toast('Welcome back!', 'success')
        router.push('/browse')
      } else {
        if (!form.name) { toast('Please enter your name.', 'error'); setLoading(false); return }
        const { error } = await supabase.auth.signUp({
          email: form.email, password: form.password,
          options: { data: { full_name: form.name } }
        })
        if (error) throw error
        toast('Account created! Check your email to confirm.', 'success')
        setTab('login')
      }
    } catch (e: any) {
      toast(e.message, 'error')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-[420px]">
        {/* Brand */}
        <div className="text-center mb-8">
          <span className="font-display text-3xl text-ink">re<em className="text-moss not-italic">found</em></span>
          <p className="text-ink/40 text-sm mt-2">{tab === 'login' ? 'Welcome back' : 'Create your free account'}</p>
        </div>

        {/* Card */}
        <div className="surface p-8 animate-fade-up">
          {/* Tabs */}
          <div className="flex bg-mist rounded-xl p-1 mb-7">
            {(['login', 'signup'] as const).map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`flex-1 py-2 text-sm rounded-lg font-medium transition-all ${tab === t ? 'bg-white text-ink shadow-soft' : 'text-ink/45 hover:text-ink/70'}`}>
                {t === 'login' ? 'Sign in' : 'Sign up'}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {tab === 'signup' && (
              <div>
                <label className="field-label">Full name</label>
                <input className="field-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Your name" />
              </div>
            )}
            <div>
              <label className="field-label">Email address</label>
              <input className="field-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="you@example.com" />
            </div>
            <div>
              <label className="field-label">Password</label>
              <input className="field-input" type="password" value={form.password} onChange={e => set('password', e.target.value)}
                placeholder="••••••••" onKeyDown={e => e.key === 'Enter' && submit()} />
            </div>
          </div>

          <button className="btn-primary w-full mt-6 !py-3" onClick={submit} disabled={loading}>
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Please wait…
              </span>
            ) : tab === 'login' ? 'Sign in' : 'Create account'}
          </button>

          <p className="text-center text-xs text-ink/40 mt-5">
            {tab === 'login' ? "Don't have an account?" : 'Already have an account?'}
            {' '}
            <button onClick={() => setTab(tab === 'login' ? 'signup' : 'login')} className="text-moss hover:text-moss-dark font-medium transition-colors">
              {tab === 'login' ? 'Create one →' : 'Sign in →'}
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
