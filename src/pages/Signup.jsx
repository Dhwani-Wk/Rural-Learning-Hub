import React, { useState } from 'react'
import AuthLayout from '../components/AuthLayout'
import AuthHeader from '../components/AuthHeader'
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth'
import { auth, db } from '../firebase'
import { doc, setDoc } from 'firebase/firestore'
import { useNavigate } from 'react-router-dom'

export default function Signup() {
  const [role, setRole] = useState('student')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pincode, setPincode] = useState('')
  const [school, setSchool] = useState('')
  const [loading, setLoading] = useState(false)
  const nav = useNavigate()

  const ALLOWED_PINCODE = "147201";
  const NABHA_SCHOOLS = [
    "Select School...",
    "Govt High School, Nabha",
    "Ripudaman College, Nabha",
    "Punjab Public School, Nabha",
    "Modi Public School",
    "High School for Girls, Nabha"
  ];

  async function handleSignup(e){
    e.preventDefault()
    
    // Location Validation
    if(pincode !== ALLOWED_PINCODE) {
      alert("Sorry! This platform is currently available only for students in Nabha (Pincode: 147201).")
      return;
    }

    if(!school || school === "Select School...") {
      alert("Please select a valid school.")
      return;
    }

    setLoading(true)
    try {
      const res = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(res.user, { displayName: name })
      // store profile in Firestore
      const collectionName = role === 'teacher' ? 'teachers' : 'students';
      await setDoc(doc(db, collectionName, res.user.uid), {
        name, email, role, pincode, school, createdAt: new Date().toISOString(), points: 0
      })
      if(role === 'teacher') nav('/teacher')
      else nav('/student')
    } catch(err){
      alert(err.message)
    } finally { setLoading(false) }
  }

  return (
    <AuthLayout>
      <AuthHeader />

      <form onSubmit={handleSignup} className="text-left">
        <input className="w-full border rounded-md px-3 py-2 mb-3" placeholder="Full Name" value={name} onChange={e=>setName(e.target.value)} required />
        <input className="w-full border rounded-md px-3 py-2 mb-3" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required />
        <input className="w-full border rounded-md px-3 py-2 mb-3" placeholder="Pincode (e.g. 147201)" value={pincode} onChange={e=>setPincode(e.target.value)} required />
        
        <select 
          className="w-full border rounded-md px-3 py-2 mb-3 bg-white" 
          value={school} 
          onChange={e=>setSchool(e.target.value)}
          required
        >
          {NABHA_SCHOOLS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>

        <input className="w-full border rounded-md px-3 py-2 mb-4" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} required />

        <div className="flex gap-3 mb-5">
          <button type="button" onClick={() => setRole('student')} className={`flex-1 py-2 rounded-md border ${role==='student' ? 'bg-black text-white' : 'bg-white'}`}>Student</button>
          <button type="button" onClick={() => setRole('teacher')} className={`flex-1 py-2 rounded-md border ${role==='teacher' ? 'bg-black text-white' : 'bg-white'}`}>Teacher</button>
        </div>

        <button disabled={loading} type="submit" className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-2 rounded-md mb-3">{loading ? 'Please wait...' : 'Sign Up'}</button>
      </form>

      <p className="text-sm text-gray-600">Already have an account? <a href="/login" className="text-indigo-600">Login</a></p>
    </AuthLayout>
  )
}
