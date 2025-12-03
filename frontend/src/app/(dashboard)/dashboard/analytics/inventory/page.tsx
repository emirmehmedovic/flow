import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import {
  ArrowLeft,
  Package,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  XCircle,
  BarChart3,
} from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

async function getInventoryData(companyId: string) {
  const stations = await prisma.station.findMany({
    where: { companyId, aktivna: true },
    include: {
      products: {
        include: {
          product: true,
        },
        where: {
          aktivanNaPumpi: true,
        },
      },
    },
  })

  return stations
}

// Mock inventory metrics
const mockMetrics = {
  totalValue: 2450000,
  turnover: 11.4,
  daysOnHand: 32,
  stockouts: 3,
  overstocked: 8,
  optimal: 189,
  categories: [
    { name: 'Gorivo', value: 1850000, percent: 75.5, turnover: 15.2 },
    { name: 'Shop', value: 480000, percent: 19.6, turnover: 8.5 },
    { name: 'Usluge', value: 120000, percent: 4.9, turnover: 24.0 },
  ],
  topProducts: [
    { name: 'Euro Dizel', stock: 45000, value: 94500, status: 'optimal', daysSupply: 12 },
    { name: 'BMB 95', stock: 32000, value: 67200, status: 'optimal', daysSupply: 15 },
    { name: 'BMB 98 Premium', stock: 18000, value: 40500, status: 'low', daysSupply: 5 },
    { name: 'LPG', stock: 25000, value: 23750, status: 'optimal', daysSupply: 20 },
    { name: 'AdBlue', stock: 8000, value: 6400, status: 'high', daysSupply: 45 },
  ],
  alerts: [
    { product: 'BMB 98 Premium', station: 'Pumpa Sarajevo Centar', type: 'low', message: 'Zalihe ispod minimuma' },
    { product: 'Coca-Cola 0.5L', station: 'Pumpa Zenica', type: 'stockout', message: 'Nema na stanju' },
    { product: 'AdBlue', station: 'Pumpa Mostar', type: 'high', message: 'Prekomjerne zalihe' },
  ],
}

export default async function InventoryAnalyticsPage() {
  const session = await getServerSession(authOptions)
  const stations = await getInventoryData(session!.user.companyId)

  const statusColors = {
    optimal: { bg: 'bg-emerald-50', text: 'text-emerald-700', icon: CheckCircle },
    low: { bg: 'bg-amber-50', text: 'text-amber-700', icon: AlertTriangle },
    high: { bg: 'bg-blue-50', text: 'text-blue-700', icon: TrendingUp },
    stockout: { bg: 'bg-red-50', text: 'text-red-700', icon: XCircle },
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link
        href="/dashboard/analytics"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700"
      >
        <ArrowLeft className="w-4 h-4" />
        Nazad na analitiku
      </Link>

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Analiza Zaliha</h1>
        <p className="text-slate-500 mt-1">
          Pregled stanja zaliha, obrta i optimizacije
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <Package className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {formatCurrency(mockMetrics.totalValue / 1000000)}M
          </p>
          <p className="text-sm text-slate-500">Ukupna Vrijednost</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{mockMetrics.turnover}x</p>
          <p className="text-sm text-slate-500">Obrt Godišnje</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{mockMetrics.daysOnHand}</p>
          <p className="text-sm text-slate-500">Dana Zaliha (DIO)</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-red-600">{mockMetrics.stockouts}</p>
          <p className="text-sm text-slate-500">Stockout Alerti</p>
        </div>
      </div>

      {/* Stock Status Overview */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Status Zaliha</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 bg-emerald-50 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
              <span className="font-medium text-emerald-800">Optimalno</span>
            </div>
            <p className="text-3xl font-bold text-emerald-700">{mockMetrics.optimal}</p>
            <p className="text-sm text-emerald-600">proizvoda</p>
          </div>

          <div className="p-4 bg-amber-50 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="w-5 h-5 text-amber-600" />
              <span className="font-medium text-amber-800">Niske Zalihe</span>
            </div>
            <p className="text-3xl font-bold text-amber-700">{mockMetrics.stockouts}</p>
            <p className="text-sm text-amber-600">proizvoda</p>
          </div>

          <div className="p-4 bg-blue-50 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              <span className="font-medium text-blue-800">Prekomjerne</span>
            </div>
            <p className="text-3xl font-bold text-blue-700">{mockMetrics.overstocked}</p>
            <p className="text-sm text-blue-600">proizvoda</p>
          </div>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Categories Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Po Kategorijama</h3>
          <div className="space-y-4">
            {mockMetrics.categories.map((cat) => (
              <div key={cat.name}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-slate-700">{cat.name}</span>
                  <span className="text-sm text-slate-500">{cat.percent}%</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{ width: `${cat.percent}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium text-slate-700 w-24 text-right">
                    {formatCurrency(cat.value / 1000)}K
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Obrt: {cat.turnover}x godišnje
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Top Proizvodi</h3>
          <div className="space-y-3">
            {mockMetrics.topProducts.map((product) => {
              const status = statusColors[product.status as keyof typeof statusColors]
              const StatusIcon = status.icon
              return (
                <div
                  key={product.name}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg ${status.bg} flex items-center justify-center`}>
                      <StatusIcon className={`w-4 h-4 ${status.text}`} />
                    </div>
                    <div>
                      <p className="font-medium text-slate-800">{product.name}</p>
                      <p className="text-xs text-slate-500">
                        {product.stock.toLocaleString()} L • {product.daysSupply} dana
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-slate-800">
                      {formatCurrency(product.value / 1000)}K
                    </p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${status.bg} ${status.text}`}>
                      {product.status === 'optimal' ? 'OK' : product.status === 'low' ? 'Nisko' : 'Visoko'}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Alerts */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">
          Aktivni Alerti ({mockMetrics.alerts.length})
        </h3>
        <div className="space-y-3">
          {mockMetrics.alerts.map((alert, idx) => {
            const alertColors = {
              low: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800', icon: AlertTriangle, iconColor: 'text-amber-600' },
              stockout: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-800', icon: XCircle, iconColor: 'text-red-600' },
              high: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-800', icon: TrendingUp, iconColor: 'text-blue-600' },
            }
            const colors = alertColors[alert.type as keyof typeof alertColors]
            const AlertIcon = colors.icon

            return (
              <div
                key={idx}
                className={`flex items-center gap-4 p-4 ${colors.bg} border ${colors.border} rounded-xl`}
              >
                <AlertIcon className={`w-5 h-5 ${colors.iconColor} flex-shrink-0`} />
                <div className="flex-1">
                  <p className={`font-medium ${colors.text}`}>{alert.product}</p>
                  <p className="text-sm text-slate-600">
                    {alert.station} • {alert.message}
                  </p>
                </div>
                <button className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50">
                  Riješi
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* Stations Overview */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800">Zalihe po Pumpama</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                  Pumpa
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">
                  Proizvoda
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">
                  Gorivo
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">
                  Shop
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-slate-500 uppercase">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stations.slice(0, 5).map((station) => {
                const fuelCount = station.products.filter(
                  (p) => p.product.kategorija === 'fuel'
                ).length
                const shopCount = station.products.filter(
                  (p) => p.product.kategorija === 'shop'
                ).length

                return (
                  <tr key={station.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-slate-800">{station.naziv}</p>
                        <p className="text-xs text-slate-500">{station.sifra}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right text-slate-700">
                      {station.products.length}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-700">{fuelCount}</td>
                    <td className="px-6 py-4 text-right text-slate-700">{shopCount}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                        OK
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
