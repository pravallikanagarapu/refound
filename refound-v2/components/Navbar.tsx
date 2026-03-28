'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { supabase } from '@/lib/supabase'
import clsx from 'clsx'

export default function Navbar() {
  const [user, setUser] = useState<any>(null)
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, s) => setUser(s?.user ?? null))
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', onScroll)
    const onClick = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', onClick)
    return () => { subscription.unsubscribe(); window.removeEventListener('scroll', onScroll); document.removeEventListener('mousedown', onClick) }
  }, [])

  const logout = async () => {
    await supabase.auth.signOut()
    router.push('/')
    setOpen(false)
  }

  const link = (href: string, label: string) => (
    <Link href={href} className={clsx(
      'text-sm transition-colors duration-150 relative',
      pathname === href ? 'text-ink font-medium' : 'text-ink/50 hover:text-ink/80',
      pathname === href && 'after:absolute after:-bottom-0.5 after:left-0 after:right-0 after:h-px after:bg-ink/30 after:rounded-full'
    )}>
      {label}
    </Link>
  )

  return (
    <header className={clsx(
      'sticky top-0 z-50 transition-all duration-300',
      scrolled ? 'bg-paper/95 backdrop-blur-md border-b border-ink/8 shadow-soft' : 'bg-paper border-b border-ink/8'
    )}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-[60px] flex items-center gap-8">
        <Link href="/" className="font-display text-xl text-ink shrink-0">
          re<em className="text-moss not-italic">found</em>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          {link('/browse', 'Browse')}
          {link('/ai', 'AI Search')}
          {user && link('/report', 'Report Item')}
        </nav>

        <div ref={ref} className="ml-auto flex items-center gap-3">
          {user ? (
            <>
              <Link href="/report" className="hidden sm:flex btn-moss btn-sm">
                + Report
              </Link>
              <div className="relative">
                <button
                  onClick={() => setOpen(!open)}
                  className="w-9 h-9 rounded-full bg-moss-light text-moss-dark font-semibold text-sm flex items-center justify-center hover:bg-moss/20 transition-colors"
                >
                  {user.email?.[0].toUpperCase()}
                </button>
                {open && (
                  <div className="absolute right-0 top-11 surface-sm min-w-[180px] py-1.5 z-50 animate-fade-in">
                    <div className="px-4 py-2 border-b border-ink/8">
                      <p className="text-xs text-ink/40 truncate">{user.email}</p>
                    </div>
                    <Link href="/my-items" onClick={() => setOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink/70 hover:bg-mist hover:text-ink transition-colors">
                      📋 My Reports
                    </Link>
                    <Link href="/report" onClick={() => setOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink/70 hover:bg-mist hover:text-ink transition-colors">
                      ➕ New Report
                    </Link>
                    <div className="border-t border-ink/8 mt-1 pt-1">
                      <button onClick={logout} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-clay hover:bg-clay-light transition-colors">
                        ↩ Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/auth" className="text-sm text-ink/50 hover:text-ink transition-colors hidden sm:block">Sign in</Link>
              <Link href="/auth?tab=signup" className="btn-primary btn-sm">Join free</Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
