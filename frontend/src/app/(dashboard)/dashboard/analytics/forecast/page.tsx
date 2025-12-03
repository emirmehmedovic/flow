'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Calendar,
  Package,
  AlertTriangle,
  RefreshCw,
  ChevronDown,
  Loader2,
} from 'lucide-react'

const ForecastChart = dynamic(
  () => import('@/components/charts/ForecastChart'),
  { ssr: false, loading: () => <div className="h-[400px] bg-slate-50 animate-pulse rounded-xl" /> }
)

const SeasonalityChart = dynamic(
  () => import('@/components/charts/SeasonalityChart'),
  { ssr: false, loading: () => <div className="h-[300px] bg-slate-50 animate-pulse rounded-xl" /> }
)

// Mock data
const mockForecast = {
  forecast: Array.from({ length: 30 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() + i + 1)
    const base = 1000 + Math.sin(i / 7 * Math.PI) * 200
    const variation = Math.random() * 100 - 50
    const predicted = base + variation
    return {
      date: date.toISOString().split('T')[0],
      predicted: Math.round(predicted),
      lower: Math.round(predicted * 0.85),
      upper: Math.round(predicted * 1.15),
    }
  }),
  summary: {
    total_predicted: 32500,
    avg_daily: 1083,
    peak_day: { date: '2024-12-14', value: 1350 },
    low_day: { date: '2024-12-09', value: 850 },
    trend_change_percent: 5.2,
    trend_direction: 'up',
  },
}

const mockSeasonality = {
  weekly_pattern: [
    { day: 'Pon', avg_sales: 920 },
    { day: 'Uto', avg_sales: 950 },
    { day: 'Sri', avg_sales: 980 },
    { day: 'Čet', avg_sales: 1020 },
    { day: 'Pet', avg_sales: 1150 },
    { day: 'Sub', avg_sales: 1280 },
    { day: 'Ned', avg_sales: 1180 },
  ],
  monthly_pattern: [
    { month: 'Jan', avg_sales: 820 },
    { month: 'Feb', avg_sales: 780 },
    { month: 'Mar', avg_sales: 850 },
    { month: 'Apr', avg_sales: 920 },
    { month: 'Maj', avg_sales: 1000 },
    { month: 'Jun', avg_sales: 1150 },
    { month: 'Jul', avg_sales: 1220 },
    { month: 'Aug', avg_sales: 1200 },
    { month: 'Sep', avg_sales: 1050 },
    { month: 'Okt', avg_sales: 950 },
    { month: 'Nov', avg_sales: 880 },
    { month: 'Dec', avg_sales: 850 },
  ],
  insights: {
    peak_day: { day: 'Sub', avg_sales: 1280 },
    low_day: { day: 'Pon', avg_sales: 920 },
    peak_month: { month: 'Jul', avg_sales: 1220 },
    low_month: { month: 'Feb', avg_sales: 780 },
    weekend_vs_weekday: {
      weekday_avg: 1004,
      weekend_avg: 1230,
    },
  },
}

const mockInventoryForecast = {
  lead_time_demand: 7581,
  safety_stock: 3249,
  total_need: 10830,
  current_stock: 12500,
  reorder_needed: false,
  recommended_order_qty: 0,
  days_until_stockout: 11.5,
}

export default function ForecastPage() {
  const [loading, setLoading] = useState(true)
  const [selectedStation, setSelectedStation] = useState('all')
  const [selectedProduct, setSelectedProduct] = useState('all')
  const [forecastDays, setForecastDays] = useState(30)

  useEffect(() => {
    // Simulate API call
    const timer = setTimeout(() => setLoading(false), 1000)
    return () => clearTimeout(timer)
  }, [])

  const handleRefresh = () => {
    setLoading(true)
    setTimeout(() => setLoading(false), 1500)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Učitavanje predikcija...</p>
        </div>
      </div>
    )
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Predikcija Potražnje</h1>
          <p className="text-slate-500 mt-1">
            AI-powered forecasting koristeći Prophet
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={forecastDays}
            onChange={(e) => setForecastDays(Number(e.target.value))}
            className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm"
          >
            <option value={7}>7 dana</option>
            <option value={14}>14 dana</option>
            <option value={30}>30 dana</option>
            <option value={60}>60 dana</option>
            <option value={90}>90 dana</option>
          </select>
          <button
            onClick={handleRefresh}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700"
          >
            <RefreshCw className="w-4 h-4" />
            Osvježi
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex items-center gap-1 text-emerald-600">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm font-medium">+{mockForecast.summary.trend_change_percent}%</span>
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {(mockForecast.summary.total_predicted / 1000).toFixed(1)}K L
          </p>
          <p className="text-sm text-slate-500">Ukupna Predikcija ({forecastDays} dana)</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {mockForecast.summary.avg_daily.toLocaleString()} L
          </p>
          <p className="text-sm text-slate-500">Prosječna Dnevna</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {mockForecast.summary.peak_day.value.toLocaleString()} L
          </p>
          <p className="text-sm text-slate-500">Peak Dan ({mockForecast.summary.peak_day.date.split('-').slice(1).join('.')})</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <Package className="w-5 h-5 text-amber-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {mockInventoryForecast.days_until_stockout.toFixed(1)} dana
          </p>
          <p className="text-sm text-slate-500">Do Stockout-a</p>
        </div>
      </div>

      {/* Forecast Chart */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <ForecastChart data={mockForecast.forecast} title={`Predikcija Potražnje (${forecastDays} dana)`} />
      </div>

      {/* Seasonality Analysis */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Analiza Sezonalnosti</h3>
        <SeasonalityChart
          weeklyData={mockSeasonality.weekly_pattern}
          monthlyData={mockSeasonality.monthly_pattern}
        />
      </div>

      {/* Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Weekly Insights */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Sedmični Uvidi</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-xl">
              <div>
                <p className="font-medium text-emerald-800">Najjači Dan</p>
                <p className="text-sm text-emerald-600">{mockSeasonality.insights.peak_day.day}</p>
              </div>
              <p className="text-xl font-bold text-emerald-700">
                {mockSeasonality.insights.peak_day.avg_sales.toLocaleString()} L
              </p>
            </div>
            <div className="flex items-center justify-between p-3 bg-amber-50 rounded-xl">
              <div>
                <p className="font-medium text-amber-800">Najslabiji Dan</p>
                <p className="text-sm text-amber-600">{mockSeasonality.insights.low_day.day}</p>
              </div>
              <p className="text-xl font-bold text-amber-700">
                {mockSeasonality.insights.low_day.avg_sales.toLocaleString()} L
              </p>
            </div>
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-xl">
              <div>
                <p className="font-medium text-blue-800">Vikend vs Radni Dani</p>
                <p className="text-sm text-blue-600">Vikend je {((mockSeasonality.insights.weekend_vs_weekday.weekend_avg / mockSeasonality.insights.weekend_vs_weekday.weekday_avg - 1) * 100).toFixed(0)}% jači</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-blue-700">Vikend: {mockSeasonality.insights.weekend_vs_weekday.weekend_avg} L</p>
                <p className="text-sm text-blue-600">Radni: {mockSeasonality.insights.weekend_vs_weekday.weekday_avg} L</p>
              </div>
            </div>
          </div>
        </div>

        {/* Inventory Forecast */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Predikcija Zaliha</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Trenutne Zalihe</span>
              <span className="font-semibold text-slate-800">
                {mockInventoryForecast.current_stock.toLocaleString()} L
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Potražnja (Lead Time)</span>
              <span className="font-semibold text-slate-800">
                {mockInventoryForecast.lead_time_demand.toLocaleString()} L
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Sigurnosne Zalihe</span>
              <span className="font-semibold text-slate-800">
                {mockInventoryForecast.safety_stock.toLocaleString()} L
              </span>
            </div>
            <div className="h-px bg-slate-200" />
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Ukupna Potreba</span>
              <span className="font-bold text-slate-900">
                {mockInventoryForecast.total_need.toLocaleString()} L
              </span>
            </div>

            <div className={`p-4 rounded-xl ${mockInventoryForecast.reorder_needed ? 'bg-red-50 border border-red-200' : 'bg-emerald-50 border border-emerald-200'}`}>
              <div className="flex items-center gap-3">
                {mockInventoryForecast.reorder_needed ? (
                  <AlertTriangle className="w-6 h-6 text-red-600" />
                ) : (
                  <Package className="w-6 h-6 text-emerald-600" />
                )}
                <div>
                  <p className={`font-medium ${mockInventoryForecast.reorder_needed ? 'text-red-800' : 'text-emerald-800'}`}>
                    {mockInventoryForecast.reorder_needed ? 'Potrebna Narudžba!' : 'Zalihe OK'}
                  </p>
                  <p className={`text-sm ${mockInventoryForecast.reorder_needed ? 'text-red-600' : 'text-emerald-600'}`}>
                    {mockInventoryForecast.reorder_needed
                      ? `Naručite ${mockInventoryForecast.recommended_order_qty.toLocaleString()} L`
                      : `Dovoljno za ${mockInventoryForecast.days_until_stockout.toFixed(1)} dana`}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-blue-800">O Predikcijama</p>
          <p className="text-sm text-blue-700">
            Predikcije koriste Prophet algoritam sa sezonalnim komponentama. 
            Interval pouzdanosti prikazuje 85% vjerojatnosti. Za preciznije rezultate 
            potrebno je više historijskih podataka.
          </p>
        </div>
      </div>
    </div>
  )
}
