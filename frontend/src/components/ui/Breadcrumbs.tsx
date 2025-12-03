'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronRight, Home } from 'lucide-react'
import { cn } from '@/lib/utils'

interface BreadcrumbItem {
  label: string
  href?: string
}

interface BreadcrumbsProps {
  items?: BreadcrumbItem[]
  showHome?: boolean
  className?: string
}

// Route label mappings
const routeLabels: Record<string, string> = {
  dashboard: 'Dashboard',
  stations: 'Pumpe',
  products: 'Proizvodi',
  tanks: 'Rezervoari',
  inventory: 'Zalihe',
  pricing: 'Cijene',
  deliveries: 'Isporuke',
  shifts: 'Smjene',
  transactions: 'Transakcije',
  orders: 'Narudžbe',
  invoices: 'Fakture',
  compensations: 'Kompenzacije',
  customers: 'Kupci',
  suppliers: 'Dobavljači',
  analytics: 'Analitika',
  alerts: 'Alerti',
  reports: 'Izvještaji',
  import: 'Import',
  calendar: 'Kalendar',
  audit: 'Audit Log',
  settings: 'Postavke',
  help: 'Pomoć',
  profile: 'Profil',
  users: 'Korisnici',
  liquidity: 'Likvidnost',
  profitability: 'Profitabilnost',
  forecast: 'Predikcija',
  movements: 'Kretanja',
}

export default function Breadcrumbs({ items, showHome = true, className }: BreadcrumbsProps) {
  const pathname = usePathname()

  // Auto-generate breadcrumbs from pathname if items not provided
  const breadcrumbs: BreadcrumbItem[] = items || (() => {
    const segments = pathname.split('/').filter(Boolean)
    return segments.map((segment, index) => {
      const href = '/' + segments.slice(0, index + 1).join('/')
      const label = routeLabels[segment] || segment.charAt(0).toUpperCase() + segment.slice(1)
      return { label, href: index < segments.length - 1 ? href : undefined }
    })
  })()

  if (breadcrumbs.length === 0) return null

  return (
    <nav className={cn('flex items-center text-sm', className)} aria-label="Breadcrumb">
      {showHome && (
        <>
          <Link
            href="/dashboard"
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
            <Home className="w-4 h-4" />
          </Link>
          <ChevronRight className="w-4 h-4 text-slate-300 mx-2" />
        </>
      )}
      {breadcrumbs.map((item, index) => (
        <div key={index} className="flex items-center">
          {index > 0 && <ChevronRight className="w-4 h-4 text-slate-300 mx-2" />}
          {item.href ? (
            <Link
              href={item.href}
              className="text-slate-500 hover:text-slate-700 transition-colors"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-slate-800 font-medium">{item.label}</span>
          )}
        </div>
      ))}
    </nav>
  )
}
