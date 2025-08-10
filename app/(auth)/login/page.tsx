'use client'
import { useState } from 'react'
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from 'firebase/auth'
import { auth } from '@/firebase/clientApp'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  async function signUp() {
    try { setLoading(true); await createUserWithEmailAndPassword(auth, email, password); router.push('/dashboard/records') }
    catch(e:any){ setError(e.message) } finally { setLoading(false) }
  }

  async function signIn() {
    try { setLoading(true); await signInWithEmailAndPassword(auth, email, password); router.push('/dashboard/records') }
    catch(e:any){ setError(e.message) } finally { setLoading(false) }
  }

  async function googleSignIn() {
    try { setLoading(true); const provider = new GoogleAuthProvider(); await signInWithPopup(auth, provider); router.push('/dashboard/records') }
    catch(e:any){ setError(e.message) } finally { setLoading(false) }
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6">

        <h2 className="text-2xl font-semibold mb-2">Sign in to FitTrack</h2>
        <p className="text-sm text-slate-500 mb-4">Use your email or continue with Google</p>

        {error && <div className="text-sm text-red-600 mb-2">{error}</div>}

        <input value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="Email" className="w-full p-3 border rounded-lg mb-3" />
        <input value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="Password" type="password" className="w-full p-3 border rounded-lg mb-3" />

        <div className="flex gap-2 mb-3">
          <button onClick={signIn} disabled={loading} className="flex-1 py-3 rounded-lg bg-emerald-500 text-white font-medium">Sign in</button>
          <button onClick={signUp} disabled={loading} className="flex-1 py-3 rounded-lg border">Create</button>
        </div>

        <div className="mt-2">
          <button onClick={googleSignIn} disabled={loading} className="w-full py-3 rounded-lg border flex items-center justify-center gap-3">
            <img src="/google.svg" alt="Google" className="w-5 h-5" /> Continue with Google
          </button>
        </div>
      </motion.div>
    </div>
  )
}