'use client'

import { TrendingUp, TrendingDown, Fuel, Users, Package, CreditCard } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

interface Stat {
  label: string
  value: string
  change: number
  icon: typeof Fuel
  color: string
}

const stats: Stat[] = [
  { label: 'Prodaja Danas', value: formatCurrency(45230), change: 12.5, icon: CreditCard, color: 'blue' },
  { label: 'Gorivo (L)', value: '12,450', change: 8.2, icon: Fuel, color: 'amber' },
  { label: 'Kupci', value: '312', change: -2.1, icon: Users, color: 'purple' },
  { label: 'Proizvodi', value: '156', change: 0, icon: Package, color: 'emerald' },
]

const colorClasses: Record<string, { bg: string; text: string }> = {
  blue: { bg: 'bg-blue-100', text: 'text-blue-600' },
  amber: { bg: 'bg-amber-100', text: 'text-amber-600' },
  purple: { bg: 'bg-purple-100', text: 'text-purple-600' },
  emerald: { bg: 'bg-emerald-100', text: 'text-emerald-600' },
}

export default function QuickStatsWidget() {
  return (
    <div className="grid grid-cols-2 gap-4">
      {stats.map((stat) => {
        const colors = colorClasses[stat.color]
        return (
          <div
            key={stat.label}
            className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl ${colors.bg} flex items-center justify-center`}>
                <stat.icon className={`w-5 h-5 ${colors.text}`} />
              </div>
              {stat.change !== 0 && (
                <div className={`flex items-center gap-1 text-xs font-medium ${
                  stat.change > 0 ? 'text-emerald-600' : 'text-red-600'
                }`}>
                  {stat.change > 0 ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  {Math.abs(stat.change)}%
                </div>
              )}
            </div>
            <p className="text-xl font-bold text-slate-900">{stat.value}</p>
            <p className="text-xs text-slate-500 mt-1">{stat.label}</p>
          </div>
        )
      })}
    </div>
  )
}
