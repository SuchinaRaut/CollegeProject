import React from 'react'

export default function Footer() {
  return (
    <footer className="bg-blue-900 text-white py-8">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between">
        <div className="text-lg font-semibold">Evently</div>
        <div className="text-sm text-gray-200 mt-2 md:mt-0">© {new Date().getFullYear()} Evently. All rights reserved.</div>
        <div className="flex space-x-4 mt-2 md:mt-0">
          <a href="#" className="hover:text-amber-400">Twitter</a>
          <a href="#" className="hover:text-amber-400">Facebook</a>
          <a href="#" className="hover:text-amber-400">Instagram</a>
        </div>
      </div>
    </footer>
  )
}
