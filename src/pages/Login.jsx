import React, { useState } from 'react'
import AuthLayout from '../components/AuthLayout'
import AuthHeader from '../components/AuthHeader'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth, db } from '../firebase'
import { doc, getDoc } from 'firebase/firestore'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const nav = useNavigate()

  async function handleLogin(e){
    e.preventDefault()
    setLoading(true)
    try {
      const res = await signInWithEmailAndPassword(auth, email, password)
      
      // Check Student
      const studentSnap = await getDoc(doc(db, 'students', res.user.uid))
      if (studentSnap.exists()) {
        nav('/student')
        return
      }

      // Check Teacher
      const teacherSnap = await getDoc(doc(db, 'teachers', res.user.uid))
      if (teacherSnap.exists()) {
        nav('/teacher')
        return
      }
      
      throw new Error("User record not found in database.")
    } catch(err){
      alert(err.message)
    } finally { setLoading(false) }
  }

  return (
    <AuthLayout>
      <AuthHeader />
      <form onSubmit={handleLogin} className="text-left">
        <input className="w-full border rounded-md px-3 py-2 mb-3" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input className="w-full border rounded-md px-3 py-3 mb-4" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button disabled={loading} type="submit" className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-2 rounded-md mb-4">{loading ? 'Please wait...' : 'Login'}</button>
      </form>

      <p className="text-sm text-gray-600 mb-2"><a href="/forgot" className="text-indigo-600">Forgot Password?</a></p>
      <p className="text-sm text-gray-600">Don't have an account? <a href="/signup" className="text-indigo-600">Sign Up</a></p>
    </AuthLayout>
  )
}

console.log(auth);
console.log(db);
