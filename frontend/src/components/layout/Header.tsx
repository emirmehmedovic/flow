'use client'

import { useSession } from 'next-auth/react'
import { Search, Command } from 'lucide-react'
import { getInitials } from '@/lib/utils'
import Notifications from '@/components/Notifications'
import UserDropdown from '@/components/UserDropdown'

export default function Header() {
  const { data: session } = useSession()

  const openCommandPalette = () => {
    // Trigger Cmd+K event
    const event = new KeyboardEvent('keydown', {
      key: 'k',
      metaKey: true,
      bubbles: true,
    })
    document.dispatchEvent(event)
  }

  return (
    <header className="flex items-center justify-between mb-8">
      {/* Greeting */}
      <div className="flex items-center space-x-3">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-400 flex items-center justify-center text-white text-xl">
          👋
        </div>
        <div>
          <p className="text-lg font-semibold text-slate-800">
            Greetings! <span className="text-xl">👋</span>
          </p>
          <p className="text-sm text-slate-500">
            Start your day with {session?.user?.companyName || 'Flow'}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="flex-1 max-w-lg mx-8">
        <button
          onClick={openCommandPalette}
          className="w-full flex items-center gap-3 rounded-full bg-[#F5F5F7] py-3 px-5 text-sm text-slate-400 hover:bg-slate-200 transition-colors"
        >
          <Search className="w-4 h-4" />
          <span>Search</span>
        </button>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <Notifications />

        {/* User Dropdown */}
        <UserDropdown />
      </div>
    </header>
  )
}
