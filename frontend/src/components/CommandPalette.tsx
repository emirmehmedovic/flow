'use client'

import { useState, useEffect, useCallback, Fragment } from 'react'
import { useRouter } from 'next/navigation'
import {
  Search,
  LayoutDashboard,
  MapPin,
  Package,
  Users,
  Truck,
  FileText,
  TrendingUp,
  AlertTriangle,
  Settings,
  HelpCircle,
  Upload,
  RotateCcw,
  BarChart3,
  Zap,
  X,
} from 'lucide-react'

interface CommandItem {
  id: string
  name: string
  description: string
  icon: typeof Search
  href: string
  category: string
}

const commands: CommandItem[] = [
  // Navigation
  { id: 'dashboard', name: 'Dashboard', description: 'Početna stranica', icon: LayoutDashboard, href: '/dashboard', category: 'Navigacija' },
  { id: 'stations', name: 'Pumpe', description: 'Lista benzinskih pumpi', icon: MapPin, href: '/dashboard/stations', category: 'Navigacija' },
  { id: 'products', name: 'Proizvodi', description: 'Katalog proizvoda', icon: Package, href: '/dashboard/products', category: 'Navigacija' },
  { id: 'transactions', name: 'Transakcije', description: 'Prodajne transakcije', icon: Package, href: '/dashboard/transactions', category: 'Navigacija' },
  { id: 'orders', name: 'Narudžbe', description: 'Narudžbe od dobavljača', icon: Package, href: '/dashboard/orders', category: 'Navigacija' },
  { id: 'invoices', name: 'Fakture', description: 'Ulazne i izlazne fakture', icon: FileText, href: '/dashboard/invoices', category: 'Navigacija' },
  
  // Analytics
  { id: 'analytics', name: 'Analitika', description: 'KPI pregled', icon: TrendingUp, href: '/dashboard/analytics', category: 'Analitika' },
  { id: 'liquidity', name: 'Likvidnost', description: 'CCC, DIO, DSO, DPO', icon: RotateCcw, href: '/dashboard/analytics/liquidity', category: 'Analitika' },
  { id: 'inventory', name: 'Zalihe', description: 'Analiza zaliha', icon: Package, href: '/dashboard/analytics/inventory', category: 'Analitika' },
  { id: 'profitability', name: 'Profitabilnost', description: 'Marže i profit', icon: BarChart3, href: '/dashboard/analytics/profitability', category: 'Analitika' },
  { id: 'forecast', name: 'Predikcija', description: 'AI forecasting', icon: Zap, href: '/dashboard/analytics/forecast', category: 'Analitika' },
  
  // Tools
  { id: 'reports', name: 'Izvještaji', description: 'PDF i Excel export', icon: FileText, href: '/dashboard/reports', category: 'Alati' },
  { id: 'import', name: 'Import', description: 'CSV/Excel upload', icon: Upload, href: '/dashboard/import', category: 'Alati' },
  { id: 'alerts', name: 'Alerti', description: 'Upozorenja sistema', icon: AlertTriangle, href: '/dashboard/alerts', category: 'Alati' },
  
  // Settings
  { id: 'settings', name: 'Postavke', description: 'Konfiguracija sistema', icon: Settings, href: '/dashboard/settings', category: 'Sistem' },
  { id: 'help', name: 'Pomoć', description: 'Dokumentacija i podrška', icon: HelpCircle, href: '/dashboard/help', category: 'Sistem' },
]

export default function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const router = useRouter()

  const filteredCommands = query === ''
    ? commands
    : commands.filter((command) =>
        command.name.toLowerCase().includes(query.toLowerCase()) ||
        command.description.toLowerCase().includes(query.toLowerCase())
      )

  const groupedCommands = filteredCommands.reduce((acc, command) => {
    if (!acc[command.category]) {
      acc[command.category] = []
    }
    acc[command.category].push(command)
    return acc
  }, {} as Record<string, CommandItem[]>)

  const handleSelect = useCallback((command: CommandItem) => {
    setIsOpen(false)
    setQuery('')
    router.push(command.href)
  }, [router])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Open with Cmd+K or Ctrl+K
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setIsOpen((prev) => !prev)
      }

      // Close with Escape
      if (e.key === 'Escape') {
        setIsOpen(false)
        setQuery('')
      }

      // Navigate with arrow keys
      if (isOpen) {
        if (e.key === 'ArrowDown') {
          e.preventDefault()
          setSelectedIndex((prev) => Math.min(prev + 1, filteredCommands.length - 1))
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault()
          setSelectedIndex((prev) => Math.max(prev - 1, 0))
        }
        if (e.key === 'Enter' && filteredCommands[selectedIndex]) {
          e.preventDefault()
          handleSelect(filteredCommands[selectedIndex])
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, filteredCommands, selectedIndex, handleSelect])

  useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => {
          setIsOpen(false)
          setQuery('')
        }}
      />

      {/* Dialog */}
      <div className="fixed inset-x-0 top-[20%] mx-auto max-w-xl">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Search Input */}
          <div className="flex items-center gap-3 px-4 border-b border-slate-100">
            <Search className="w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Pretraži stranice i akcije..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 py-4 text-slate-800 placeholder-slate-400 focus:outline-none"
              autoFocus
            />
            <kbd className="px-2 py-1 bg-slate-100 text-slate-500 text-xs rounded">ESC</kbd>
          </div>

          {/* Results */}
          <div className="max-h-[400px] overflow-y-auto p-2">
            {Object.entries(groupedCommands).map(([category, items]) => (
              <div key={category} className="mb-4">
                <div className="px-3 py-2 text-xs font-medium text-slate-400 uppercase">
                  {category}
                </div>
                {items.map((command) => {
                  const globalIndex = filteredCommands.indexOf(command)
                  const isSelected = globalIndex === selectedIndex

                  return (
                    <button
                      key={command.id}
                      onClick={() => handleSelect(command)}
                      onMouseEnter={() => setSelectedIndex(globalIndex)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                        isSelected ? 'bg-blue-50 text-blue-700' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        isSelected ? 'bg-blue-100' : 'bg-slate-100'
                      }`}>
                        <command.icon className={`w-5 h-5 ${isSelected ? 'text-blue-600' : 'text-slate-500'}`} />
                      </div>
                      <div className="flex-1">
                        <p className={`font-medium ${isSelected ? 'text-blue-700' : 'text-slate-800'}`}>
                          {command.name}
                        </p>
                        <p className={`text-sm ${isSelected ? 'text-blue-500' : 'text-slate-500'}`}>
                          {command.description}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>
            ))}

            {filteredCommands.length === 0 && (
              <div className="py-8 text-center text-slate-500">
                <Search className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p>Nema rezultata za "{query}"</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded">↑</kbd>
                <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded">↓</kbd>
                navigacija
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded">↵</kbd>
                odaberi
              </span>
            </div>
            <span>Flow Analytics</span>
          </div>
        </div>
      </div>
    </div>
  )
}
