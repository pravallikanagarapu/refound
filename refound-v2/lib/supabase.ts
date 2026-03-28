import { createClient } from '@supabase/supabase-js'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export function createServerSupabase() {
  const cookieStore = cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get: (n) => cookieStore.get(n)?.value,
        set: (n, v, o) => { try { cookieStore.set({ name: n, value: v, ...o }) } catch {} },
        remove: (n, o) => { try { cookieStore.set({ name: n, value: '', ...o }) } catch {} },
      },
    }
  )
}

export type Item = {
  id: string
  user_id: string
  type: 'lost' | 'found'
  title: string
  description: string
  category: string
  location: string
  date: string
  image_url: string | null
  contact_email: string | null
  contact_phone: string | null
  status: 'active' | 'resolved'
  created_at: string
}

export const CATEGORIES = [
  'Wallet / Purse', 'Phone', 'Keys', 'Bag / Backpack',
  'Jewellery', 'ID / Documents', 'Electronics', 'Clothing', 'Pet', 'Other'
]

export const CATEGORY_ICONS: Record<string, string> = {
  'Wallet / Purse': '👛', Phone: '📱', Keys: '🔑', 'Bag / Backpack': '🎒',
  Jewellery: '💍', 'ID / Documents': '📄', Electronics: '💻', Clothing: '👕', Pet: '🐾', Other: '📦'
}
