import React from 'react'
import { Navigate } from 'react-router-dom'
import { auth } from '../firebase'
import { onAuthStateChanged } from 'firebase/auth'
import { useEffect, useState } from 'react'

export default function ProtectedRoute({ children, role }) {
  const [ok, setOk] = useState(null)

  useEffect(()=>{
    const unsub = onAuthStateChanged(auth, async user => {
      if(!user) { setOk(false); return }
      // in this simple starter we don't re-check role — production: read user claims/Firestore
      setOk(true)
    })
    return unsub
  }, [])

  if(ok === null) return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  if(!ok) return <Navigate to="/login" replace />
  return children
}
