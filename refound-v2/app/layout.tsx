import type { Metadata } from 'next'
import './globals.css'
import Navbar from '@/components/Navbar'
import { Toaster } from '@/components/Toast'

export const metadata: Metadata = {
  title: { default: 'Refound', template: '%s · Refound' },
  description: 'Community lost & found with AI-powered matching',
  openGraph: { title: 'Refound', description: 'Community lost & found with AI-powered matching', type: 'website' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen bg-paper antialiased">
        <Navbar />
        <main className="min-h-[calc(100vh-60px)]">{children}</main>
        <Toaster />
        <footer className="border-t border-ink/8 py-8 mt-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="font-display text-lg text-ink">re<em className="text-moss">found</em></span>
            <p className="text-xs text-ink/35">© {new Date().getFullYear()} Refound. Helping reunite people with what matters.</p>
          </div>
        </footer>
      </body>
    </html>
  )
}
