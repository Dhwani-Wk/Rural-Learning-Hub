import React, { useState } from 'react'
import AuthLayout from '../components/AuthLayout'
import AuthHeader from '../components/AuthHeader'
import { sendPasswordResetEmail } from 'firebase/auth'
import { auth } from '../firebase'
import { useNavigate } from 'react-router-dom'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const nav = useNavigate()

  async function handleReset(e){
    e.preventDefault()
    setLoading(true)
    try {
      await sendPasswordResetEmail(auth, email)
      alert(`Password reset email sent to ${email}. Please check your Inbox and Spam folder.`)
      nav('/login')
    } catch(err){
      alert(err.message)
    } finally { setLoading(false) }
  }

  return (
    <AuthLayout>
      <AuthHeader />

      <form onSubmit={handleReset}>
        <input className="w-full border rounded-md px-3 py-2 mb-3" placeholder="Email Address" value={email} onChange={e=>setEmail(e.target.value)} />
        <button disabled={loading} type="submit" className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-2 rounded-md mb-4">{loading ? 'Please wait...' : 'Reset Password'}</button>
      </form>

      <p className="text-sm">Back to Login <a href="/login" className="text-indigo-600">Login</a></p>
    </AuthLayout>
  )
}
