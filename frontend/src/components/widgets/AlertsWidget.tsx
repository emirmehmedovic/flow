'use client'

import Link from 'next/link'
import { AlertTriangle, Package, TrendingDown, Clock, ChevronRight } from 'lucide-react'

interface Alert {
  id: string
  tip: 'stock' | 'margin' | 'overdue'
  naslov: string
  opis: string
  vrijeme: string
  prioritet: 'high' | 'medium' | 'low'
}

const alerts: Alert[] = [
  {
    id: '1',
    tip: 'stock',
    naslov: 'Niske zalihe',
    opis: 'Euro Dizel na Pumpa Zenica ispod minimuma',
    vrijeme: '5 min',
    prioritet: 'high',
  },
  {
    id: '2',
    tip: 'margin',
    naslov: 'Pad marže',
    opis: 'BMB 95 marža pala ispod 10%',
    vrijeme: '1h',
    prioritet: 'medium',
  },
  {
    id: '3',
    tip: 'overdue',
    naslov: 'Prekoračena faktura',
    opis: 'FAK-2024-003 prekoračila rok 5 dana',
    vrijeme: '2h',
    prioritet: 'high',
  },
]

const alertConfig = {
  stock: { icon: Package, color: 'text-red-600', bg: 'bg-red-100' },
  margin: { icon: TrendingDown, color: 'text-amber-600', bg: 'bg-amber-100' },
  overdue: { icon: Clock, color: 'text-red-600', bg: 'bg-red-100' },
}

const priorityColors = {
  high: 'border-l-red-500',
  medium: 'border-l-amber-500',
  low: 'border-l-blue-500',
}

export default function AlertsWidget() {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">Aktivni Alerti</h3>
            <p className="text-xs text-slate-500">{alerts.length} upozorenja</p>
          </div>
        </div>
        <Link
          href="/dashboard/alerts"
          className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
        >
          Vidi sve
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Alerts List */}
      <div className="divide-y divide-slate-50">
        {alerts.map((alert) => {
          const config = alertConfig[alert.tip]
          const Icon = config.icon
          
          return (
            <div
              key={alert.id}
              className={`px-5 py-3 flex items-center gap-3 border-l-4 ${priorityColors[alert.prioritet]}`}
            >
              <div className={`w-8 h-8 rounded-lg ${config.bg} flex items-center justify-center flex-shrink-0`}>
                <Icon className={`w-4 h-4 ${config.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800">{alert.naslov}</p>
                <p className="text-xs text-slate-500 truncate">{alert.opis}</p>
              </div>
              <span className="text-xs text-slate-400 flex-shrink-0">{alert.vrijeme}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
