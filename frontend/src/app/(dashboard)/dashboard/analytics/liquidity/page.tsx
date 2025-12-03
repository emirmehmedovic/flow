'use client'

import { useState } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Clock,
  DollarSign,
  Package,
  RotateCcw,
  Info,
  ChevronDown,
} from 'lucide-react'

// Dynamic imports for charts (client-side only)
const LiquidityTrendChart = dynamic(
  () => import('@/components/charts/LiquidityTrendChart'),
  { ssr: false, loading: () => <div className="h-[350px] bg-slate-50 animate-pulse rounded-xl" /> }
)

const KPIGaugeChart = dynamic(
  () => import('@/components/charts/KPIGaugeChart'),
  { ssr: false, loading: () => <div className="h-[200px] bg-slate-50 animate-pulse rounded-xl" /> }
)

// Mock data - u produkciji će doći iz Python API-ja
const mockData = {
  ccc: {
    current: 15,
    previous: 23,
    change: -8,
    trend: 'down',
  },
  dio: {
    current: 32,
    previous: 37,
    change: -5,
    trend: 'down',
    avgInventory: 450000,
    cogs: 5130000,
  },
  dso: {
    current: 28,
    previous: 31,
    change: -3,
    trend: 'down',
    receivables: 380000,
    revenue: 4950000,
  },
  dpo: {
    current: 45,
    previous: 40,
    change: 5,
    trend: 'up',
    payables: 620000,
    cogs: 5130000,
  },
  history: [
    { month: 'Jul', dio: 38, dso: 35, dpo: 42, ccc: 31 },
    { month: 'Aug', dio: 36, dso: 33, dpo: 41, ccc: 28 },
    { month: 'Sep', dio: 35, dso: 32, dpo: 43, ccc: 24 },
    { month: 'Okt', dio: 34, dso: 30, dpo: 44, ccc: 20 },
    { month: 'Nov', dio: 33, dso: 29, dpo: 45, ccc: 17 },
    { month: 'Dec', dio: 32, dso: 28, dpo: 45, ccc: 15 },
  ],
}

function getBenchmarkColor(value: number, type: 'dio' | 'dso' | 'dpo' | 'ccc') {
  if (type === 'dpo') {
    // Higher is better for DPO
    if (value >= 60) return { bg: 'bg-emerald-50', text: 'text-emerald-700', label: 'Odlično' }
    if (value >= 45) return { bg: 'bg-emerald-50', text: 'text-emerald-600', label: 'Dobro' }
    if (value >= 30) return { bg: 'bg-amber-50', text: 'text-amber-600', label: 'Prosječno' }
    return { bg: 'bg-red-50', text: 'text-red-600', label: 'Loše' }
  } else {
    // Lower is better for DIO, DSO, CCC
    if (value <= 30) return { bg: 'bg-emerald-50', text: 'text-emerald-700', label: 'Odlično' }
    if (value <= 45) return { bg: 'bg-emerald-50', text: 'text-emerald-600', label: 'Dobro' }
    if (value <= 60) return { bg: 'bg-amber-50', text: 'text-amber-600', label: 'Prosječno' }
    return { bg: 'bg-red-50', text: 'text-red-600', label: 'Loše' }
  }
}

export default function LiquidityDashboardPage() {
  const [period, setPeriod] = useState('month')

  const cccBenchmark = getBenchmarkColor(mockData.ccc.current, 'ccc')
  const dioBenchmark = getBenchmarkColor(mockData.dio.current, 'dio')
  const dsoBenchmark = getBenchmarkColor(mockData.dso.current, 'dso')
  const dpoBenchmark = getBenchmarkColor(mockData.dpo.current, 'dpo')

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
          <h1 className="text-2xl font-bold text-slate-900">Likvidnost</h1>
          <p className="text-slate-500 mt-1">
            Ciklus konverzije gotovine i komponente
          </p>
        </div>
        <div className="relative">
          <button className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50">
            Ovaj mjesec
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* CCC Hero Card */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-8 text-white shadow-lg">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <RotateCcw className="w-8 h-8 text-blue-200" />
              <div>
                <p className="text-blue-100 text-sm font-medium">
                  Ciklus Konverzije Gotovine
                </p>
                <p className="text-blue-200 text-xs">Cash Conversion Cycle (CCC)</p>
              </div>
            </div>

            <div className="flex items-baseline gap-3 mt-4">
              <span className="text-6xl font-bold">{mockData.ccc.current}</span>
              <span className="text-3xl text-blue-200">dana</span>
            </div>

            <div className="flex items-center gap-2 mt-3">
              <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-sm font-medium ${cccBenchmark.bg} ${cccBenchmark.text}`}>
                {cccBenchmark.label}
              </span>
              <span className="text-blue-200 text-sm">
                (benchmark: &lt;30 dana)
              </span>
            </div>
          </div>

          <div className="text-right">
            <div className="flex items-center gap-2 justify-end">
              {mockData.ccc.trend === 'down' ? (
                <TrendingDown className="w-6 h-6 text-emerald-300" />
              ) : (
                <TrendingUp className="w-6 h-6 text-red-300" />
              )}
              <span className={`text-2xl font-bold ${mockData.ccc.trend === 'down' ? 'text-emerald-300' : 'text-red-300'}`}>
                {mockData.ccc.change > 0 ? '+' : ''}{mockData.ccc.change}
              </span>
            </div>
            <p className="text-blue-200 text-sm mt-1">vs. prošli mjesec</p>
            <p className="text-blue-300 text-xs mt-1">
              Prethodno: {mockData.ccc.previous} dana
            </p>
          </div>
        </div>

        {/* Formula */}
        <div className="mt-8 pt-6 border-t border-blue-500/30">
          <p className="text-blue-200 text-sm mb-3">Formula:</p>
          <div className="bg-blue-900/30 rounded-xl p-4">
            <p className="text-lg font-mono">
              CCC = DIO + DSO - DPO = {mockData.dio.current} + {mockData.dso.current} - {mockData.dpo.current} = <strong>{mockData.ccc.current} dana</strong>
            </p>
          </div>
        </div>
      </div>

      {/* Component Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* DIO Card */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center">
                <Package className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">DIO</p>
                <p className="text-xs text-slate-400">Days Inventory Outstanding</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <TrendingDown className="w-4 h-4 text-emerald-500" />
              <span className="text-sm font-medium text-emerald-600">
                {mockData.dio.change}
              </span>
            </div>
          </div>

          <div className="mb-4">
            <span className="text-4xl font-bold text-slate-900">{mockData.dio.current}</span>
            <span className="text-slate-500 ml-2">dana</span>
          </div>

          <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${dioBenchmark.bg} ${dioBenchmark.text}`}>
            {dioBenchmark.label}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Prosječne zalihe:</span>
              <span className="font-medium">{(mockData.dio.avgInventory / 1000).toFixed(0)}K KM</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">COGS (godišnje):</span>
              <span className="font-medium">{(mockData.dio.cogs / 1000000).toFixed(1)}M KM</span>
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Zalihe se obrću svakih {mockData.dio.current} dana. Manji broj je bolji.
          </p>
        </div>

        {/* DSO Card */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">DSO</p>
                <p className="text-xs text-slate-400">Days Sales Outstanding</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <TrendingDown className="w-4 h-4 text-emerald-500" />
              <span className="text-sm font-medium text-emerald-600">
                {mockData.dso.change}
              </span>
            </div>
          </div>

          <div className="mb-4">
            <span className="text-4xl font-bold text-slate-900">{mockData.dso.current}</span>
            <span className="text-slate-500 ml-2">dana</span>
          </div>

          <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${dsoBenchmark.bg} ${dsoBenchmark.text}`}>
            {dsoBenchmark.label}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Potraživanja:</span>
              <span className="font-medium">{(mockData.dso.receivables / 1000).toFixed(0)}K KM</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Prihod (godišnje):</span>
              <span className="font-medium">{(mockData.dso.revenue / 1000000).toFixed(1)}M KM</span>
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Kupci plaćaju u prosjeku za {mockData.dso.current} dana. Brža naplata je bolja.
          </p>
        </div>

        {/* DPO Card */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center">
                <Clock className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">DPO</p>
                <p className="text-xs text-slate-400">Days Payables Outstanding</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              <span className="text-sm font-medium text-emerald-600">
                +{mockData.dpo.change}
              </span>
            </div>
          </div>

          <div className="mb-4">
            <span className="text-4xl font-bold text-slate-900">{mockData.dpo.current}</span>
            <span className="text-slate-500 ml-2">dana</span>
          </div>

          <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${dpoBenchmark.bg} ${dpoBenchmark.text}`}>
            {dpoBenchmark.label}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Obaveze:</span>
              <span className="font-medium">{(mockData.dpo.payables / 1000).toFixed(0)}K KM</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">COGS (godišnje):</span>
              <span className="font-medium">{(mockData.dpo.cogs / 1000000).toFixed(1)}M KM</span>
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Plaćate dobavljače nakon {mockData.dpo.current} dana. Duža odgoda je bolja za gotovinu.
          </p>
        </div>
      </div>

      {/* Trend Chart */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">
          Trend Likvidnosti (6 mjeseci)
        </h3>
        <LiquidityTrendChart data={mockData.history} />
      </div>

      {/* Gauge Charts */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <KPIGaugeChart
            value={mockData.ccc.current}
            title="CCC"
            max={60}
            thresholds={{ good: 20, warning: 40 }}
          />
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <KPIGaugeChart
            value={mockData.dio.current}
            title="DIO"
            max={60}
            thresholds={{ good: 30, warning: 45 }}
          />
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <KPIGaugeChart
            value={mockData.dso.current}
            title="DSO"
            max={60}
            thresholds={{ good: 25, warning: 40 }}
          />
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <KPIGaugeChart
            value={mockData.dpo.current}
            title="DPO"
            max={90}
            thresholds={{ good: 30, warning: 50 }}
            invertColors={true}
          />
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">
          Preporuke za Poboljšanje
        </h3>
        <div className="space-y-3">
          {mockData.dio.current > 35 && (
            <div className="flex items-start gap-3 p-4 bg-purple-50 rounded-xl">
              <Package className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-purple-900">Optimizujte DIO</p>
                <p className="text-sm text-purple-700">
                  Smanjite zalihe sporih artikala i poboljšajte predikciju potražnje.
                </p>
              </div>
            </div>
          )}

          {mockData.dso.current > 30 && (
            <div className="flex items-start gap-3 p-4 bg-emerald-50 rounded-xl">
              <DollarSign className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-emerald-900">Ubrzajte naplatu (DSO)</p>
                <p className="text-sm text-emerald-700">
                  Razmotriti popuste za rano plaćanje ili striktnije praćenje faktura.
                </p>
              </div>
            </div>
          )}

          {mockData.dpo.current < 50 && (
            <div className="flex items-start gap-3 p-4 bg-amber-50 rounded-xl">
              <Clock className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-amber-900">Produžite DPO</p>
                <p className="text-sm text-amber-700">
                  Pregovarajte duže rokove plaćanja sa dobavljačima (60-90 dana).
                </p>
              </div>
            </div>
          )}

          {mockData.ccc.current <= 20 && (
            <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-xl">
              <RotateCcw className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-900">Odlična likvidnost!</p>
                <p className="text-sm text-blue-700">
                  CCC od {mockData.ccc.current} dana je ispod prosjeka industrije. Nastavite sa dobrim praksama.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-slate-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-slate-700">O CCC metrici</p>
          <p className="text-sm text-slate-600">
            Ciklus konverzije gotovine (CCC) mjeri koliko dana traje da se novac uložen u zalihe 
            vrati kroz prodaju i naplatu. Manji CCC znači bolju likvidnost i manje potrebe za 
            vanjskim finansiranjem.
          </p>
        </div>
      </div>
    </div>
  )
}
