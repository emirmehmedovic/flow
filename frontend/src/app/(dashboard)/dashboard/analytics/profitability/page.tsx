'use client'

import { useState } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Percent,
  BarChart3,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
  ChevronDown,
} from 'lucide-react'

const SalesBarChart = dynamic(
  () => import('@/components/charts/SalesBarChart'),
  { ssr: false, loading: () => <div className="h-[300px] bg-slate-50 animate-pulse rounded-xl" /> }
)

// Mock data
const mockData = {
  summary: {
    totalRevenue: 4950000,
    totalCOGS: 4050000,
    grossProfit: 900000,
    grossMarginPercent: 18.2,
    netProfit: 450000,
    netMarginPercent: 9.1,
  },
  trends: {
    revenue: { change: 12.5, trend: 'up' },
    grossMargin: { change: 1.2, trend: 'up' },
    netMargin: { change: 0.8, trend: 'up' },
  },
  byCategory: [
    { name: 'Gorivo', revenue: 3800000, cogs: 3420000, margin: 10.0, percent: 76.8 },
    { name: 'Shop', revenue: 950000, cogs: 570000, margin: 40.0, percent: 19.2 },
    { name: 'Usluge', revenue: 200000, cogs: 60000, margin: 70.0, percent: 4.0 },
  ],
  byStation: [
    { name: 'Pumpa Sarajevo Centar', revenue: 680000, margin: 19.2, rank: 1 },
    { name: 'Pumpa Zenica', revenue: 520000, margin: 18.5, rank: 2 },
    { name: 'Pumpa Tuzla', revenue: 490000, margin: 17.8, rank: 3 },
    { name: 'Pumpa Mostar', revenue: 470000, margin: 18.1, rank: 4 },
    { name: 'Pumpa Banja Luka', revenue: 450000, margin: 17.5, rank: 5 },
  ],
  monthlyData: [
    { label: 'Jul', sales: 780000, cogs: 640000, margin: 17.9 },
    { label: 'Aug', sales: 820000, cogs: 670000, margin: 18.3 },
    { label: 'Sep', sales: 790000, cogs: 645000, margin: 18.4 },
    { label: 'Okt', sales: 850000, cogs: 695000, margin: 18.2 },
    { label: 'Nov', sales: 870000, cogs: 710000, margin: 18.4 },
    { label: 'Dec', sales: 840000, cogs: 690000, margin: 17.9 },
  ],
  topProducts: [
    { name: 'Euro Dizel', revenue: 1850000, margin: 8.5, units: 780000 },
    { name: 'BMB 95', revenue: 1200000, margin: 9.2, units: 480000 },
    { name: 'BMB 98 Premium', revenue: 520000, margin: 11.5, units: 195000 },
    { name: 'Coca-Cola 0.5L', revenue: 125000, margin: 48.0, units: 50000 },
    { name: 'Pranje Automobila', revenue: 100000, margin: 70.0, units: 10000 },
  ],
}

function formatCurrency(value: number): string {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(2)}M KM`
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(0)}K KM`
  }
  return `${value.toFixed(2)} KM`
}

export default function ProfitabilityPage() {
  const [period, setPeriod] = useState('month')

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Profitabilnost</h1>
          <p className="text-slate-500 mt-1">
            Analiza prihoda, troškova i marži
          </p>
        </div>
        <div className="relative">
          <button className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50">
            Ovaj mjesec
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex items-center gap-1 text-emerald-600">
              <ArrowUpRight className="w-4 h-4" />
              <span className="text-sm font-medium">+{mockData.trends.revenue.change}%</span>
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {formatCurrency(mockData.summary.totalRevenue)}
          </p>
          <p className="text-sm text-slate-500">Ukupni Prihod</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="flex items-center gap-1 text-emerald-600">
              <ArrowUpRight className="w-4 h-4" />
              <span className="text-sm font-medium">+{mockData.trends.grossMargin.change}%</span>
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {formatCurrency(mockData.summary.grossProfit)}
          </p>
          <p className="text-sm text-slate-500">Bruto Profit</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
              <Percent className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {mockData.summary.grossMarginPercent}%
          </p>
          <p className="text-sm text-slate-500">Bruto Marža</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-amber-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {mockData.summary.netMarginPercent}%
          </p>
          <p className="text-sm text-slate-500">Neto Marža</p>
        </div>
      </div>

      {/* Sales Chart */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">
          Prodaja i Marža (6 mjeseci)
        </h3>
        <SalesBarChart data={mockData.monthlyData} />
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* By Category */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Po Kategorijama</h3>
          <div className="space-y-4">
            {mockData.byCategory.map((cat) => (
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
                  <span className="text-sm font-medium text-slate-700 w-20 text-right">
                    {formatCurrency(cat.revenue)}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-1 text-xs text-slate-500">
                  <span>COGS: {formatCurrency(cat.cogs)}</span>
                  <span className={`font-medium ${cat.margin > 30 ? 'text-emerald-600' : cat.margin > 15 ? 'text-amber-600' : 'text-red-600'}`}>
                    Marža: {cat.margin}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* By Station */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Top 5 Pumpi</h3>
          <div className="space-y-3">
            {mockData.byStation.map((station) => (
              <div
                key={station.name}
                className="flex items-center justify-between p-3 bg-slate-50 rounded-xl"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                    #{station.rank}
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">{station.name}</p>
                    <p className="text-xs text-slate-500">
                      Marža: {station.margin}%
                    </p>
                  </div>
                </div>
                <p className="font-semibold text-slate-800">
                  {formatCurrency(station.revenue)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Products */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800">Top Proizvodi po Prihodu</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                  Proizvod
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">
                  Prihod
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">
                  Jedinica
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">
                  Marža
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">
                  Profit
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {mockData.topProducts.map((product) => {
                const profit = product.revenue * (product.margin / 100)
                return (
                  <tr key={product.name} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-800">
                      {product.name}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-700">
                      {formatCurrency(product.revenue)}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-500">
                      {product.units.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className={`font-medium ${product.margin > 30 ? 'text-emerald-600' : product.margin > 15 ? 'text-amber-600' : 'text-slate-600'}`}>
                        {product.margin}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-emerald-600">
                      {formatCurrency(profit)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Insights */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white">
        <h3 className="text-lg font-semibold mb-3">Ključni Uvidi</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/10 rounded-xl p-4">
            <p className="text-blue-100 text-sm mb-1">Najprofitabilnija kategorija</p>
            <p className="text-xl font-bold">Usluge (70% marža)</p>
          </div>
          <div className="bg-white/10 rounded-xl p-4">
            <p className="text-blue-100 text-sm mb-1">Najveći prihod</p>
            <p className="text-xl font-bold">Gorivo (76.8%)</p>
          </div>
          <div className="bg-white/10 rounded-xl p-4">
            <p className="text-blue-100 text-sm mb-1">Trend</p>
            <p className="text-xl font-bold">+12.5% MoM</p>
          </div>
        </div>
      </div>
    </div>
  )
}
