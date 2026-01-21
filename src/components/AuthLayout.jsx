import React from 'react'

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-auth-gradient p-6 relative">
      {/* <div className="absolute top-6 right-6 flex gap-2">
        <button className="px-3 py-1 bg-white/80 backdrop-blur-sm rounded-md text-sm">EN</button>
        <button className="px-3 py-1 bg-white/70 backdrop-blur-sm rounded-md text-sm">GJ</button>
      </div> */}

      <div className="bg-white rounded-2xl p-8 w-full max-w-md card-shadow">
        {children}
      </div>
    </div>
  )
}
