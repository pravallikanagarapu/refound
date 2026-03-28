import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center text-center px-4">
      <div className="font-display text-8xl text-ink/8 mb-2 select-none">404</div>
      <div className="text-4xl mb-4">🔍</div>
      <h1 className="font-display text-2xl text-ink mb-2">Page not found</h1>
      <p className="text-ink/40 text-sm mb-8 max-w-xs">The page you're looking for doesn't exist or has been moved.</p>
      <div className="flex gap-3">
        <Link href="/" className="btn-primary">Go home</Link>
        <Link href="/browse" className="btn-ghost">Browse items</Link>
      </div>
    </div>
  )
}
