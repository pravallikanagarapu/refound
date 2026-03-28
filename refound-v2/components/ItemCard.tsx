import Link from 'next/link'
import Image from 'next/image'
import { CATEGORY_ICONS, type Item } from '@/lib/supabase'
import clsx from 'clsx'

export default function ItemCard({ item, delay = 0 }: { item: Item; delay?: number }) {
  const icon = CATEGORY_ICONS[item.category] ?? '📦'
  const date = new Date(item.date || item.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })

  return (
    <Link
      href={`/items/${item.id}`}
      className="surface block group overflow-hidden hover:shadow-lifted transition-all duration-300 hover:-translate-y-0.5 animate-fade-up"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
    >
      {/* Image / Icon */}
      <div className="relative h-48 bg-mist overflow-hidden">
        {item.image_url ? (
          <Image
            src={item.image_url}
            alt={item.title}
            fill
            className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl select-none">
            {icon}
          </div>
        )}
        {/* Type badge */}
        <div className="absolute top-3 left-3">
          <span className={item.type === 'lost' ? 'badge-lost' : 'badge-found'}>
            {item.type}
          </span>
        </div>
        {/* Category chip */}
        <div className="absolute top-3 right-3">
          <span className="badge bg-white/90 backdrop-blur-sm text-ink/60 border border-ink/8">
            {item.category}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-display text-base text-ink leading-snug line-clamp-1 group-hover:text-moss-dark transition-colors">
            {item.title}
          </h3>
          <span className="text-[11px] text-ink/30 shrink-0 pt-0.5">{date}</span>
        </div>
        <p className="text-[13px] text-ink/55 line-clamp-2 leading-relaxed mb-3">{item.description}</p>
        <div className="flex items-center gap-1.5 text-[12px] text-ink/40">
          <svg width="11" height="13" viewBox="0 0 11 13" fill="none"><path d="M5.5 0C2.46 0 0 2.35 0 5.25c0 3.94 5.5 7.75 5.5 7.75S11 9.19 11 5.25C11 2.35 8.54 0 5.5 0zm0 7.15a1.9 1.9 0 1 1 0-3.8 1.9 1.9 0 0 1 0 3.8z" fill="currentColor"/></svg>
          <span className="truncate">{item.location}</span>
        </div>
      </div>
    </Link>
  )
}

export function ItemCardSkeleton() {
  return (
    <div className="surface overflow-hidden animate-fade-in">
      <div className="skeleton h-48 rounded-none" />
      <div className="p-4 space-y-3">
        <div className="skeleton h-4 w-3/4 rounded-lg" />
        <div className="skeleton h-3 w-full rounded-lg" />
        <div className="skeleton h-3 w-2/3 rounded-lg" />
        <div className="skeleton h-3 w-1/3 rounded-lg" />
      </div>
    </div>
  )
}
