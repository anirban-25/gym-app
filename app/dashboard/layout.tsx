'use client'
import { useEffect, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from '@/firebase/clientApp'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const router = useRouter()

  useEffect(()=>{
    const unsub = onAuthStateChanged(auth, (u)=>{
      if (!u) { router.push('/login') }
      else { setUser(u); setLoading(false) }
    })
    return ()=>unsub()
  },[router])

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <nav className="flex gap-2 bg-white p-2 rounded-full shadow">
          <Link href="/dashboard/records" className="px-3 py-2 rounded-full text-sm">Records</Link>
          <Link href="/dashboard/routines" className="px-3 py-2 rounded-full text-sm">Routines</Link>
          <Link href="/dashboard/logs" className="px-3 py-2 rounded-full text-sm">Logs</Link>
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <div className="text-sm text-slate-600">{user?.email}</div>
          <button onClick={()=>signOut(auth)} className="px-3 py-2 border rounded">Sign out</button>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y:0 }} transition={{ duration: 0.25 }}>
        {children}
      </motion.div>
    </div>
  )
}