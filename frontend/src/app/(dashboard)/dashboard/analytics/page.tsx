import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import {
  TrendingUp,
  TrendingDown,
  Clock,
  DollarSign,
  Package,
  RotateCcw,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react'

async function getAnalyticsData(companyId: string) {
  const [
    stationsCount,
    productsCount,
    salesCount,
    inventoryCount,
  ] = await Promise.all([
    prisma.station.count({ where: { companyId, aktivna: true } }),
    prisma.product.count({ where: { aktivanProizvod: true } }),
    prisma.sale.count({
      where: { station: { companyId } },
    }),
    prisma.inventorySnapshot.count({
      where: { station: { companyId } },
    }),
  ])

  return {
    stationsCount,
    productsCount,
    salesCount,
    inventoryCount,
  }
}

// Mock KPI data - u produkciji će doći iz Python API-ja
const mockKPIs = {
  dio: { value: 32, trend: 'down', change: -5, benchmark: 'Dobro (<45 dana)' },
  dso: { value: 28, trend: 'down', change: -3, benchmark: 'Odlično (<30 dana)' },
  dpo: { value: 45, trend: 'up', change: 5, benchmark: 'Dobro (>30 dana)' },
  ccc: { value: 15, trend: 'down', change: -8, benchmark: 'Odlično (<30 dana)' },
  inventoryTurnover: { value: 11.4, trend: 'up', change: 2.1, benchmark: 'Dobro (>10x)' },
  grossMargin: { value: 18.5, trend: 'stable', change: 0.2, benchmark: 'Prosječno (15-25%)' },
}

export default async function AnalyticsPage() {
  const session = await getServerSession(authOptions)
  const data = await getAnalyticsData(session!.user.companyId)

  const kpiCards = [
    {
      name: 'DIO',
      fullName: 'Dani Vezanih Zaliha',
      value: mockKPIs.dio.value,
      unit: 'dana',
      trend: mockKPIs.dio.trend,
      change: mockKPIs.dio.change,
      benchmark: mockKPIs.dio.benchmark,
      icon: Package,
      color: 'blue',
      href: '/dashboard/analytics/inventory',
    },
    {
      name: 'DSO',
      fullName: 'Dani Naplate Potraživanja',
      value: mockKPIs.dso.value,
      unit: 'dana',
      trend: mockKPIs.dso.trend,
      change: mockKPIs.dso.change,
      benchmark: mockKPIs.dso.benchmark,
      icon: DollarSign,
      color: 'green',
      href: '/dashboard/analytics/receivables',
    },
    {
      name: 'DPO',
      fullName: 'Dani Odgode Plaćanja',
      value: mockKPIs.dpo.value,
      unit: 'dana',
      trend: mockKPIs.dpo.trend,
      change: mockKPIs.dpo.change,
      benchmark: mockKPIs.dpo.benchmark,
      icon: Clock,
      color: 'orange',
      href: '/dashboard/analytics/payables',
    },
    {
      name: 'CCC',
      fullName: 'Ciklus Konverzije Gotovine',
      value: mockKPIs.ccc.value,
      unit: 'dana',
      trend: mockKPIs.ccc.trend,
      change: mockKPIs.ccc.change,
      benchmark: mockKPIs.ccc.benchmark,
      icon: RotateCcw,
      color: 'purple',
      href: '/dashboard/analytics/liquidity',
    },
  ]

  const colorClasses: Record<string, { bg: string; icon: string; border: string }> = {
    blue: { bg: 'bg-blue-50', icon: 'text-blue-600', border: 'border-blue-200' },
    green: { bg: 'bg-emerald-50', icon: 'text-emerald-600', border: 'border-emerald-200' },
    orange: { bg: 'bg-amber-50', icon: 'text-amber-600', border: 'border-amber-200' },
    purple: { bg: 'bg-purple-50', icon: 'text-purple-600', border: 'border-purple-200' },
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Analitika</h1>
        <p className="text-slate-500 mt-1">
          Ključni pokazatelji performansi (KPI) i likvidnosti
        </p>
      </div>

      {/* CCC Hero Card */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-blue-100 text-sm font-medium">
              Ciklus Konverzije Gotovine (CCC)
            </p>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-5xl font-bold">{mockKPIs.ccc.value}</span>
              <span className="text-2xl text-blue-200">dana</span>
            </div>
            <p className="text-blue-100 text-sm mt-2">
              Formula: CCC = DIO + DSO - DPO = {mockKPIs.dio.value} + {mockKPIs.dso.value} - {mockKPIs.dpo.value}
            </p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 justify-end">
              {mockKPIs.ccc.trend === 'down' ? (
                <TrendingDown className="w-5 h-5 text-emerald-300" />
              ) : (
                <TrendingUp className="w-5 h-5 text-red-300" />
              )}
              <span className={`text-lg font-semibold ${mockKPIs.ccc.trend === 'down' ? 'text-emerald-300' : 'text-red-300'}`}>
                {mockKPIs.ccc.change > 0 ? '+' : ''}{mockKPIs.ccc.change} dana
              </span>
            </div>
            <p className="text-blue-200 text-sm mt-1">vs. prošli mjesec</p>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-blue-500/30">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-blue-200 text-xs">DIO</p>
              <p className="text-xl font-semibold">{mockKPIs.dio.value} dana</p>
            </div>
            <div>
              <p className="text-blue-200 text-xs">DSO</p>
              <p className="text-xl font-semibold">{mockKPIs.dso.value} dana</p>
            </div>
            <div>
              <p className="text-blue-200 text-xs">DPO</p>
              <p className="text-xl font-semibold">{mockKPIs.dpo.value} dana</p>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((kpi) => {
          const colors = colorClasses[kpi.color]
          return (
            <Link
              key={kpi.name}
              href={kpi.href}
              className={`bg-white rounded-2xl border ${colors.border} p-5 shadow-sm hover:shadow-md transition-all group`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-10 h-10 rounded-xl ${colors.bg} flex items-center justify-center`}>
                  <kpi.icon className={`w-5 h-5 ${colors.icon}`} />
                </div>
                <div className="flex items-center gap-1">
                  {kpi.trend === 'down' ? (
                    <TrendingDown className="w-4 h-4 text-emerald-500" />
                  ) : kpi.trend === 'up' ? (
                    <TrendingUp className="w-4 h-4 text-emerald-500" />
                  ) : null}
                  <span className={`text-sm font-medium ${
                    kpi.name === 'DPO' 
                      ? (kpi.trend === 'up' ? 'text-emerald-600' : 'text-red-600')
                      : (kpi.trend === 'down' ? 'text-emerald-600' : 'text-red-600')
                  }`}>
                    {kpi.change > 0 ? '+' : ''}{kpi.change}
                  </span>
                </div>
              </div>

              <div className="mb-2">
                <span className="text-3xl font-bold text-slate-900">{kpi.value}</span>
                <span className="text-slate-500 ml-1">{kpi.unit}</span>
              </div>

              <p className="text-sm font-medium text-slate-700">{kpi.name}</p>
              <p className="text-xs text-slate-400">{kpi.fullName}</p>

              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">{kpi.benchmark}</span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
              </div>
            </Link>
          )
        })}
      </div>

      {/* Additional Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inventory Turnover */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-800">Obrt Zaliha</h3>
              <p className="text-sm text-slate-500">Inventory Turnover</p>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-500" />
              <span className="text-sm font-medium text-emerald-600">
                +{mockKPIs.inventoryTurnover.change}
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-4xl font-bold text-slate-900">
              {mockKPIs.inventoryTurnover.value}x
            </span>
            <span className="text-slate-500">godišnje</span>
          </div>

          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-sm text-slate-600">
              Zalihe se obrću <strong>{mockKPIs.inventoryTurnover.value}</strong> puta godišnje.
              Veći broj znači efikasnije upravljanje zalihama.
            </p>
          </div>
        </div>

        {/* Gross Margin */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-800">Bruto Marža</h3>
              <p className="text-sm text-slate-500">Gross Margin</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-slate-500">
                {mockKPIs.grossMargin.change > 0 ? '+' : ''}{mockKPIs.grossMargin.change}%
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-4xl font-bold text-slate-900">
              {mockKPIs.grossMargin.value}%
            </span>
          </div>

          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-sm text-slate-600">
              Prosječna bruto marža na svim proizvodima.
              Gorivo ima nižu maržu (~5-8%), shop proizvodi višu (~30-50%).
            </p>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Detaljne Analize</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Link
            href="/dashboard/analytics/liquidity"
            className="flex items-center gap-3 p-4 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors"
          >
            <RotateCcw className="w-5 h-5 text-blue-600" />
            <span className="text-sm font-medium text-slate-800">Likvidnost</span>
          </Link>
          <Link
            href="/dashboard/analytics/inventory"
            className="flex items-center gap-3 p-4 rounded-xl bg-amber-50 hover:bg-amber-100 transition-colors"
          >
            <Package className="w-5 h-5 text-amber-600" />
            <span className="text-sm font-medium text-slate-800">Zalihe</span>
          </Link>
          <Link
            href="/dashboard/analytics/profitability"
            className="flex items-center gap-3 p-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 transition-colors"
          >
            <TrendingUp className="w-5 h-5 text-emerald-600" />
            <span className="text-sm font-medium text-slate-800">Profitabilnost</span>
          </Link>
          <Link
            href="/dashboard/analytics/forecast"
            className="flex items-center gap-3 p-4 rounded-xl bg-purple-50 hover:bg-purple-100 transition-colors"
          >
            <TrendingUp className="w-5 h-5 text-purple-600" />
            <span className="text-sm font-medium text-slate-800">Predikcija</span>
          </Link>
          <Link
            href="/dashboard/analytics/alerts"
            className="flex items-center gap-3 p-4 rounded-xl bg-red-50 hover:bg-red-100 transition-colors"
          >
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <span className="text-sm font-medium text-slate-800">Alerti</span>
          </Link>
        </div>
      </div>

      {/* Info Banner */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-amber-800">Demo podaci</p>
          <p className="text-sm text-amber-700">
            Prikazani KPI-jevi su mock podaci. Za stvarne kalkulacije potrebno je povezati Python Analytics API.
          </p>
        </div>
      </div>
    </div>
  )
}
