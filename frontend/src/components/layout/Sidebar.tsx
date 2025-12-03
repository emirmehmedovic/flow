'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import {
  Fuel,
  LayoutDashboard,
  MapPin,
  Package,
  TrendingUp,
  FileText,
  AlertTriangle,
  Settings,
  LogOut,
  HelpCircle,
  Upload,
  Users,
  Truck,
  CreditCard,
  ShoppingCart,
  Warehouse,
  DollarSign,
  RefreshCw,
  History,
  Calendar,
  Clock,
  Droplets,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Pumpe', href: '/dashboard/stations', icon: MapPin },
  { name: 'Proizvodi', href: '/dashboard/products', icon: Package },
  { name: 'Rezervoari', href: '/dashboard/tanks', icon: Droplets },
  { name: 'Zalihe', href: '/dashboard/inventory', icon: Warehouse },
  { name: 'Cijene', href: '/dashboard/pricing', icon: DollarSign },
  { name: 'Isporuke', href: '/dashboard/deliveries', icon: Truck },
  { name: 'Smjene', href: '/dashboard/shifts', icon: Clock },
  { name: 'Transakcije', href: '/dashboard/transactions', icon: CreditCard },
  { name: 'Narudžbe', href: '/dashboard/orders', icon: ShoppingCart },
  { name: 'Fakture', href: '/dashboard/invoices', icon: FileText },
  { name: 'Kompenzacije', href: '/dashboard/compensations', icon: RefreshCw },
  { name: 'Kupci', href: '/dashboard/customers', icon: Users },
  { name: 'Dobavljači', href: '/dashboard/suppliers', icon: Truck },
  { name: 'Analitika', href: '/dashboard/analytics', icon: TrendingUp },
  { name: 'Alerti', href: '/dashboard/alerts', icon: AlertTriangle },
]

const bottomNavigation = [
  { name: 'Izvještaji', href: '/dashboard/reports', icon: FileText },
  { name: 'Import', href: '/dashboard/import', icon: Upload },
  { name: 'Kalendar', href: '/dashboard/calendar', icon: Calendar },
  { name: 'Audit Log', href: '/dashboard/audit', icon: History },
  { name: 'Postavke', href: '/dashboard/settings', icon: Settings },
  { name: 'Pomoć', href: '/dashboard/help', icon: HelpCircle },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-20 bg-[#1C1C1E] text-slate-100 flex flex-col items-center py-6 fixed left-2 top-2 h-[calc(100vh-1rem)] z-40 rounded-3xl">
      {/* Logo */}
      <Link
        href="/dashboard"
        className="w-11 h-11 rounded-2xl bg-transparent border-2 border-slate-600 flex items-center justify-center mb-8 hover:border-slate-400 transition-colors"
      >
        <Fuel className="w-5 h-5 text-white" />
      </Link>

      {/* Main Navigation - Scrollable */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden w-full px-4" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        <nav className="flex flex-col items-center space-y-2 py-2">
          {navigation.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'w-11 h-11 rounded-xl flex items-center justify-center transition-all group relative flex-shrink-0',
                  isActive
                    ? 'bg-white/10 text-white'
                    : 'text-slate-500 hover:bg-white/5 hover:text-white'
                )}
                title={item.name}
              >
                <item.icon className="w-5 h-5" />
                {/* Tooltip */}
                <span className="absolute left-full ml-3 px-2 py-1 bg-slate-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                  {item.name}
                </span>
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Bottom Navigation - Fixed at bottom */}
      <div className="flex flex-col items-center space-y-2 pt-4 mt-2 flex-shrink-0">
        {bottomNavigation.slice(0, 3).map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'w-11 h-11 rounded-xl flex items-center justify-center transition-all group relative',
                isActive
                  ? 'bg-white/10 text-white'
                  : 'text-slate-500 hover:bg-white/5 hover:text-white'
              )}
              title={item.name}
            >
              <item.icon className="w-5 h-5" />
              <span className="absolute left-full ml-3 px-2 py-1 bg-slate-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                {item.name}
              </span>
            </Link>
          )
        })}

        {/* Settings */}
        <Link
          href="/dashboard/settings"
          className={cn(
            'w-11 h-11 rounded-xl flex items-center justify-center transition-all group relative',
            pathname === '/dashboard/settings'
              ? 'bg-white/10 text-white'
              : 'text-slate-500 hover:bg-white/5 hover:text-white'
          )}
          title="Postavke"
        >
          <Settings className="w-5 h-5" />
          <span className="absolute left-full ml-3 px-2 py-1 bg-slate-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
            Postavke
          </span>
        </Link>

        {/* Logout */}
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-500 hover:bg-red-500/20 hover:text-red-400 transition-all group relative"
          title="Odjava"
        >
          <LogOut className="w-5 h-5" />
          <span className="absolute left-full ml-3 px-2 py-1 bg-slate-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
            Odjava
          </span>
        </button>
      </div>
    </aside>
  )
}
