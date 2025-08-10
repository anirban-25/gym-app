import './globals.css'
import Link from 'next/link'
import { ReactNode } from 'react'

export const metadata = { title: 'FitTrack - Gym App' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="backdrop-blur bg-white/60 border-b">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
            <Link href="/" className="font-extrabold text-xl text-slate-800">FitTrack</Link>
            <nav className="ml-auto flex items-center gap-3">
              <Link href="/" className="text-sm text-slate-600 hover:text-slate-900">Home</Link>
              <Link href="/login" className="text-sm text-slate-600 hover:text-slate-900">Login</Link>
            </nav>
          </div>
        </header>
        <main className="max-w-6xl mx-auto p-6">{children}</main>
      </body>
    </html>
  )
}