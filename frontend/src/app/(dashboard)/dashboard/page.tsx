import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import {
  Fuel,
  TrendingUp,
  Package,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  Users,
  FileText,
  Clock,
  RotateCcw,
  Zap,
  Calendar,
  Bell,
} from 'lucide-react'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'
import DashboardWidgets from '@/components/dashboard/DashboardWidgets'

async function getDashboardData(companyId: string) {
  const [stationsCount, productsCount, activeStations, usersCount] = await Promise.all([
    prisma.station.count({
      where: { companyId, aktivna: true },
    }),
    prisma.product.count({
      where: { aktivanProizvod: true },
    }),
    prisma.station.findMany({
      where: { companyId, aktivna: true },
      select: {
        id: true,
        naziv: true,
        sifra: true,
        grad: true,
        _count: {
          select: {
            products: true,
          },
        },
      },
      take: 5,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.user.count({
      where: { companyId, aktivanKorisnik: true },
    }),
  ])

  return {
    stationsCount,
    productsCount,
    activeStations,
    usersCount,
  }
}

// Mock KPI data
const mockKPIs = {
  ccc: 15,
  dio: 32,
  dso: 28,
  dpo: 45,
  dailySales: 310000,
  monthlyRevenue: 4950000,
  grossMargin: 18.2,
  alerts: 3,
}

// Mock activity
const recentActivity = [
  { id: 1, type: 'sale', message: 'Nova prodaja na Pumpa Sarajevo', time: '5 min', icon: DollarSign, color: 'emerald' },
  { id: 2, type: 'alert', message: 'Niske zalihe: BMB 98 Premium', time: '15 min', icon: AlertTriangle, color: 'amber' },
  { id: 3, type: 'invoice', message: 'Faktura FAK-2024-005 kreirana', time: '1h', icon: FileText, color: 'blue' },
  { id: 4, type: 'user', message: 'Novi korisnik: Ana Anić', time: '2h', icon: Users, color: 'purple' },
  { id: 5, type: 'delivery', message: 'Isporuka goriva primljena', time: '3h', icon: Package, color: 'blue' },
]

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  const data = await getDashboardData(session!.user.companyId)

  const stats = [
    {
      name: 'Aktivne Pumpe',
      value: data.stationsCount,
      icon: Fuel,
      change: '+2',
      changeType: 'positive' as const,
      href: '/dashboard/stations',
    },
    {
      name: 'Proizvodi',
      value: data.productsCount,
      icon: Package,
      change: '+5',
      changeType: 'positive' as const,
      href: '/dashboard/products',
    },
    {
      name: 'Dnevna Prodaja',
      value: '0 KM',
      icon: TrendingUp,
      change: 'N/A',
      changeType: 'neutral' as const,
      href: '/dashboard/analytics',
    },
    {
      name: 'Aktivni Alerti',
      value: 0,
      icon: AlertTriangle,
      change: '0',
      changeType: 'neutral' as const,
      href: '/dashboard/alerts',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1">
          Pregled ključnih metrika i stanja sistema
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.name}
            href={stat.href}
            className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-blue-600" />
              </div>
              {stat.changeType !== 'neutral' && (
                <span
                  className={`inline-flex items-center text-xs font-medium ${
                    stat.changeType === 'positive'
                      ? 'text-emerald-600'
                      : 'text-red-600'
                  }`}
                >
                  {stat.changeType === 'positive' ? (
                    <ArrowUpRight className="w-3 h-3 mr-0.5" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3 mr-0.5" />
                  )}
                  {stat.change}
                </span>
              )}
            </div>
            <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            <p className="text-sm text-slate-500 mt-1">{stat.name}</p>
          </Link>
        ))}
      </div>

      {/* KPI Summary Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link
          href="/dashboard/analytics/liquidity"
          className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-5 text-white hover:from-blue-600 hover:to-blue-700 transition-all"
        >
          <div className="flex items-center gap-2 mb-2">
            <RotateCcw className="w-5 h-5" />
            <span className="text-sm font-medium text-blue-100">CCC</span>
          </div>
          <p className="text-3xl font-bold">{mockKPIs.ccc}</p>
          <p className="text-sm text-blue-100">dana</p>
        </Link>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-5 h-5 text-emerald-600" />
            <span className="text-sm font-medium text-slate-500">Dnevna Prodaja</span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{formatCurrency(mockKPIs.dailySales / 1000)}K</p>
          <div className="flex items-center gap-1 text-emerald-600 text-sm">
            <ArrowUpRight className="w-4 h-4" />
            +12.5%
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 text-purple-600" />
            <span className="text-sm font-medium text-slate-500">Bruto Marža</span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{mockKPIs.grossMargin}%</p>
          <div className="flex items-center gap-1 text-emerald-600 text-sm">
            <ArrowUpRight className="w-4 h-4" />
            +1.2%
          </div>
        </div>

        <Link
          href="/dashboard/alerts"
          className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-all"
        >
          <div className="flex items-center gap-2 mb-2">
            <Bell className="w-5 h-5 text-amber-600" />
            <span className="text-sm font-medium text-slate-500">Alerti</span>
          </div>
          <p className="text-2xl font-bold text-amber-600">{mockKPIs.alerts}</p>
          <p className="text-sm text-slate-500">aktivna</p>
        </Link>
      </div>

      {/* Three Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Stations */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-slate-100">
            <h2 className="text-lg font-semibold text-slate-800">Pumpe</h2>
            <Link href="/dashboard/stations" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
              Vidi sve
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {data.activeStations.slice(0, 4).map((station) => (
              <Link
                key={station.id}
                href={`/dashboard/stations/${station.id}`}
                className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                    <Fuel className="w-5 h-5 text-slate-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">{station.naziv}</p>
                    <p className="text-xs text-slate-400">{station.sifra}</p>
                  </div>
                </div>
                <span className="text-sm font-medium text-slate-600">{station._count.products}</span>
              </Link>
            ))}
            {data.activeStations.length === 0 && (
              <div className="p-8 text-center text-slate-500">
                Nema aktivnih pumpi.
              </div>
            )}
          </div>
        </div>

        {/* Activity Feed */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-slate-100">
            <h2 className="text-lg font-semibold text-slate-800">Aktivnost</h2>
            <Clock className="w-5 h-5 text-slate-400" />
          </div>
          <div className="divide-y divide-slate-100">
            {recentActivity.map((activity) => {
              const colorClasses: Record<string, string> = {
                emerald: 'bg-emerald-100 text-emerald-600',
                amber: 'bg-amber-100 text-amber-600',
                blue: 'bg-blue-100 text-blue-600',
                purple: 'bg-purple-100 text-purple-600',
              }
              return (
                <div key={activity.id} className="flex items-start gap-3 p-4">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colorClasses[activity.color]}`}>
                    <activity.icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-700 truncate">{activity.message}</p>
                    <p className="text-xs text-slate-400">{activity.time}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Brze Akcije</h2>
          <div className="space-y-3">
            <Link
              href="/dashboard/analytics"
              className="flex items-center gap-3 p-3 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-800">Analitika</p>
                <p className="text-xs text-slate-500">KPI i izvještaji</p>
              </div>
            </Link>

            <Link
              href="/dashboard/reports"
              className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-200 flex items-center justify-center">
                <FileText className="w-5 h-5 text-slate-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-800">Izvještaji</p>
                <p className="text-xs text-slate-500">PDF i Excel export</p>
              </div>
            </Link>

            <Link
              href="/dashboard/invoices"
              className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-200 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-slate-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-800">Fakture</p>
                <p className="text-xs text-slate-500">Ulazne i izlazne</p>
              </div>
            </Link>

            <Link
              href="/dashboard/import"
              className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-200 flex items-center justify-center">
                <Zap className="w-5 h-5 text-slate-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-800">Import</p>
                <p className="text-xs text-slate-500">CSV/Excel upload</p>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Row - KPI Mini Cards */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
        <div className="bg-white rounded-xl border border-slate-100 p-4 text-center">
          <p className="text-2xl font-bold text-slate-800">{mockKPIs.dio}</p>
          <p className="text-xs text-slate-500">DIO (dana)</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 p-4 text-center">
          <p className="text-2xl font-bold text-slate-800">{mockKPIs.dso}</p>
          <p className="text-xs text-slate-500">DSO (dana)</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 p-4 text-center">
          <p className="text-2xl font-bold text-slate-800">{mockKPIs.dpo}</p>
          <p className="text-xs text-slate-500">DPO (dana)</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 p-4 text-center">
          <p className="text-2xl font-bold text-slate-800">{data.stationsCount}</p>
          <p className="text-xs text-slate-500">Pumpe</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 p-4 text-center">
          <p className="text-2xl font-bold text-slate-800">{data.productsCount}</p>
          <p className="text-xs text-slate-500">Proizvodi</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 p-4 text-center">
          <p className="text-2xl font-bold text-slate-800">{data.usersCount}</p>
          <p className="text-xs text-slate-500">Korisnici</p>
        </div>
      </div>

      {/* Dashboard Widgets */}
      <DashboardWidgets />

      {/* Info Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold mb-1">Flow Analytics</h3>
            <p className="text-blue-100 text-sm">
              Sistem za upravljanje likvidnošću i zalihama benzinskih pumpi
            </p>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <p className="text-sm text-blue-100">Mjesečni Prihod</p>
              <p className="text-xl font-bold">{formatCurrency(mockKPIs.monthlyRevenue / 1000000)}M KM</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-blue-100">Verzija</p>
              <p className="text-xl font-bold">1.0.0</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
