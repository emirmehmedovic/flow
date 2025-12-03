'use client'

import { useState, useRef, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import {
  User,
  Settings,
  LogOut,
  ChevronDown,
  Building,
  Shield,
  HelpCircle,
} from 'lucide-react'
import { getInitials } from '@/lib/utils'

export default function UserDropdown() {
  const { data: session } = useSession()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-2 rounded-full bg-slate-900 text-slate-50 px-4 py-2 text-sm font-medium hover:bg-slate-800 transition-colors"
      >
        <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold">
          {session?.user?.name ? getInitials(session.user.name) : 'U'}
        </div>
        <span className="hidden sm:inline">{session?.user?.companyName || 'Kompanija'}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50">
          {/* User Info */}
          <div className="px-4 py-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold">
                {session?.user?.name ? getInitials(session.user.name) : 'U'}
              </div>
              <div>
                <p className="font-medium text-slate-800">{session?.user?.name || 'Korisnik'}</p>
                <p className="text-xs text-slate-500">{session?.user?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <Shield className="w-3 h-3 text-blue-600" />
              <span className="text-xs text-blue-600 font-medium capitalize">
                {session?.user?.role || 'admin'}
              </span>
              <span className="text-xs text-slate-400">•</span>
              <Building className="w-3 h-3 text-slate-400" />
              <span className="text-xs text-slate-500">
                {session?.user?.companyName || 'Flow Petrol'}
              </span>
            </div>
          </div>

          {/* Menu Items */}
          <div className="py-2">
            <Link
              href="/dashboard/profile"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <User className="w-4 h-4 text-slate-400" />
              Moj Profil
            </Link>
            <Link
              href="/dashboard/settings"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Settings className="w-4 h-4 text-slate-400" />
              Postavke
            </Link>
            <Link
              href="/dashboard/help"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <HelpCircle className="w-4 h-4 text-slate-400" />
              Pomoć
            </Link>
          </div>

          {/* Logout */}
          <div className="border-t border-slate-100 py-2">
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors w-full"
            >
              <LogOut className="w-4 h-4" />
              Odjava
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
