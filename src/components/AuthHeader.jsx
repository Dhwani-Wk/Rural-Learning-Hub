import React from 'react'

export default function AuthHeader() {
  return (
    <div className="flex flex-col items-center mb-6">
      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
        <span className="text-white text-3xl">🎓</span>
      </div>
      <h1 className="text-2xl font-bold text-gray-700 mt-3">Rural Learning Hub</h1>
      <p className="text-gray-500 text-sm">Learn. Grow. Excel.</p>
    </div>
  )
}
