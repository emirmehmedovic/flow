'use client'

import { useState } from 'react'
import {
  Truck,
  Plus,
  Search,
  Calendar,
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Package,
  Eye,
  FileText,
} from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

// Mock deliveries data
const deliveries = [
  {
    id: 'ISP-2024-001',
    datum: '2024-12-03',
    vrijeme: '09:30',
    dobavljac: 'INA Rafinerija',
    pumpa: 'Pumpa Sarajevo Centar',
    status: 'completed',
    stavke: [
      { proizvod: 'Euro Dizel', kolicina: 20000, jedinica: 'L' },
      { proizvod: 'BMB 95', kolicina: 15000, jedinica: 'L' },
    ],
    vozilo: 'ZG-1234-AB',
    vozac: 'Ivan Horvat',
    ukupno: 73500,
    dokumenti: ['Otpremnica', 'CMR'],
  },
  {
    id: 'ISP-2024-002',
    datum: '2024-12-03',
    vrijeme: '14:00',
    dobavljac: 'NIS Petrol',
    pumpa: 'Pumpa Zenica',
    status: 'in_transit',
    stavke: [
      { proizvod: 'BMB 98 Premium', kolicina: 10000, jedinica: 'L' },
    ],
    vozilo: 'BG-5678-CD',
    vozac: 'Marko Petrović',
    ukupno: 24500,
    dokumenti: ['Otpremnica'],
  },
  {
    id: 'ISP-2024-003',
    datum: '2024-12-04',
    vrijeme: '08:00',
    dobavljac: 'Coca-Cola HBC',
    pumpa: 'Pumpa Mostar',
    status: 'scheduled',
    stavke: [
      { proizvod: 'Coca-Cola 0.5L', kolicina: 500, jedinica: 'kom' },
      { proizvod: 'Fanta 0.5L', kolicina: 300, jedinica: 'kom' },
    ],
    vozilo: 'SA-9012-EF',
    vozac: 'Amir Hadžić',
    ukupno: 1480,
    dokumenti: [],
  },
  {
    id: 'ISP-2024-004',
    datum: '2024-12-02',
    vrijeme: '11:00',
    dobavljac: 'Adriatic Oil',
    pumpa: 'Pumpa Tuzla',
    status: 'cancelled',
    stavke: [
      { proizvod: 'AdBlue', kolicina: 5000, jedinica: 'L' },
    ],
    vozilo: '-',
    vozac: '-',
    ukupno: 4000,
    dokumenti: [],
  },
]

const statusConfig: Record<string, { label: string; color: string; icon: typeof CheckCircle }> = {
  scheduled: { label: 'Zakazano', color: 'bg-blue-100 text-blue-700', icon: Calendar },
  in_transit: { label: 'U transportu', color: 'bg-purple-100 text-purple-700', icon: Truck },
  completed: { label: 'Završeno', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  cancelled: { label: 'Otkazano', color: 'bg-red-100 text-red-700', icon: XCircle },
}

export default function DeliveriesPage() {
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('all')

  const filteredDeliveries = deliveries.filter((d) => {
    if (statusFilter !== 'all' && d.status !== statusFilter) return false
    return true
  })

  const todayCount = deliveries.filter((d) => d.datum === '2024-12-03').length
  const inTransitCount = deliveries.filter((d) => d.status === 'in_transit').length
  const completedToday = deliveries.filter((d) => d.datum === '2024-12-03' && d.status === 'completed').length
  const totalValue = deliveries.filter((d) => d.status === 'completed').reduce((sum, d) => sum + d.ukupno, 0)

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Isporuke</h1>
          <p className="text-slate-500 mt-1">Upravljanje isporukama goriva i robe</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700">
          <Plus className="w-4 h-4" />
          Nova Isporuka
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{todayCount}</p>
          <p className="text-sm text-slate-500">Danas</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
              <Truck className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-purple-600">{inTransitCount}</p>
          <p className="text-sm text-slate-500">U Transportu</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-600">{completedToday}</p>
          <p className="text-sm text-slate-500">Završeno Danas</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <Package className="w-5 h-5 text-amber-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{formatCurrency(totalValue / 1000)}K</p>
          <p className="text-sm text-slate-500">Vrijednost</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm"
        >
          <option value="all">Svi statusi</option>
          <option value="scheduled">Zakazano</option>
          <option value="in_transit">U transportu</option>
          <option value="completed">Završeno</option>
          <option value="cancelled">Otkazano</option>
        </select>

        <select
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm"
        >
          <option value="all">Svi datumi</option>
          <option value="today">Danas</option>
          <option value="tomorrow">Sutra</option>
          <option value="week">Ova sedmica</option>
        </select>

        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Pretraži isporuke..."
            className="w-full px-4 py-2 pl-10 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        </div>
      </div>

      {/* Deliveries List */}
      <div className="space-y-4">
        {filteredDeliveries.map((delivery) => {
          const status = statusConfig[delivery.status]
          const StatusIcon = status.icon

          return (
            <div
              key={delivery.id}
              className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                    <Truck className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-slate-800">{delivery.id}</h3>
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}>
                        <StatusIcon className="w-3 h-3" />
                        {status.label}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500">{delivery.dobavljac}</p>
                  </div>
                </div>
                <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                  <Eye className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-5 gap-4 mb-4">
                <div>
                  <p className="text-xs text-slate-500">Datum / Vrijeme</p>
                  <p className="text-sm font-medium text-slate-800 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(delivery.datum).toLocaleDateString('bs-BA')}
                  </p>
                  <p className="text-sm text-slate-600 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {delivery.vrijeme}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Pumpa</p>
                  <p className="text-sm font-medium text-slate-800 flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {delivery.pumpa}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Vozilo / Vozač</p>
                  <p className="text-sm font-medium text-slate-800">{delivery.vozilo}</p>
                  <p className="text-sm text-slate-600">{delivery.vozac}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Vrijednost</p>
                  <p className="text-sm font-bold text-slate-900">{formatCurrency(delivery.ukupno)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Dokumenti</p>
                  <div className="flex items-center gap-1">
                    {delivery.dokumenti.length > 0 ? (
                      delivery.dokumenti.map((doc, i) => (
                        <span key={i} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs">
                          {doc}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400">-</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <p className="text-xs text-slate-500 mb-2">Stavke ({delivery.stavke.length})</p>
                <div className="flex flex-wrap gap-2">
                  {delivery.stavke.map((stavka, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm"
                    >
                      {stavka.proizvod}: {stavka.kolicina.toLocaleString()} {stavka.jedinica}
                    </span>
                  ))}
                </div>
              </div>

              {delivery.status === 'in_transit' && (
                <div className="mt-4 pt-4 border-t border-slate-100 flex gap-3">
                  <button className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700">
                    Potvrdi Prijem
                  </button>
                  <button className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50">
                    Prijavi Problem
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
