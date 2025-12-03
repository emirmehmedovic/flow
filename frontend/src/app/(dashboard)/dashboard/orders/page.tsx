'use client'

import { useState } from 'react'
import {
  ShoppingCart,
  Plus,
  Search,
  Truck,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Eye,
  MoreVertical,
} from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

// Mock orders
const orders = [
  {
    id: 'NAR-2024-001',
    dobavljac: 'INA Rafinerija',
    datum: '2024-12-01',
    ocekivanaIsporuka: '2024-12-04',
    status: 'delivered',
    stavke: [
      { proizvod: 'Euro Dizel', kolicina: 20000, jedinica: 'L' },
      { proizvod: 'BMB 95', kolicina: 15000, jedinica: 'L' },
    ],
    ukupno: 73500,
  },
  {
    id: 'NAR-2024-002',
    dobavljac: 'NIS Petrol',
    datum: '2024-12-02',
    ocekivanaIsporuka: '2024-12-07',
    status: 'in_transit',
    stavke: [
      { proizvod: 'BMB 98 Premium', kolicina: 10000, jedinica: 'L' },
    ],
    ukupno: 24500,
  },
  {
    id: 'NAR-2024-003',
    dobavljac: 'Coca-Cola HBC',
    datum: '2024-12-03',
    ocekivanaIsporuka: '2024-12-05',
    status: 'pending',
    stavke: [
      { proizvod: 'Coca-Cola 0.5L', kolicina: 500, jedinica: 'kom' },
      { proizvod: 'Fanta 0.5L', kolicina: 300, jedinica: 'kom' },
      { proizvod: 'Sprite 0.5L', kolicina: 200, jedinica: 'kom' },
    ],
    ukupno: 1850,
  },
  {
    id: 'NAR-2024-004',
    dobavljac: 'Adriatic Oil',
    datum: '2024-11-28',
    ocekivanaIsporuka: '2024-12-02',
    status: 'cancelled',
    stavke: [
      { proizvod: 'AdBlue', kolicina: 5000, jedinica: 'L' },
    ],
    ukupno: 4000,
  },
]

const statusConfig: Record<string, { label: string; color: string; icon: typeof CheckCircle }> = {
  pending: { label: 'Na čekanju', color: 'bg-amber-100 text-amber-700', icon: Clock },
  confirmed: { label: 'Potvrđeno', color: 'bg-blue-100 text-blue-700', icon: CheckCircle },
  in_transit: { label: 'U transportu', color: 'bg-purple-100 text-purple-700', icon: Truck },
  delivered: { label: 'Isporučeno', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  cancelled: { label: 'Otkazano', color: 'bg-red-100 text-red-700', icon: XCircle },
}

export default function OrdersPage() {
  const [statusFilter, setStatusFilter] = useState('all')

  const filteredOrders = orders.filter((o) => {
    if (statusFilter === 'all') return true
    return o.status === statusFilter
  })

  const pendingCount = orders.filter((o) => o.status === 'pending').length
  const inTransitCount = orders.filter((o) => o.status === 'in_transit').length
  const totalValue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.ukupno, 0)

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Narudžbe</h1>
          <p className="text-slate-500 mt-1">Upravljanje narudžbama od dobavljača</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors">
          <Plus className="w-4 h-4" />
          Nova Narudžba
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{orders.length}</p>
          <p className="text-sm text-slate-500">Ukupno Narudžbi</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-amber-600">{pendingCount}</p>
          <p className="text-sm text-slate-500">Na Čekanju</p>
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
              <Package className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{formatCurrency(totalValue / 1000)}K</p>
          <p className="text-sm text-slate-500">Ukupna Vrijednost</p>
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
          <option value="pending">Na čekanju</option>
          <option value="confirmed">Potvrđeno</option>
          <option value="in_transit">U transportu</option>
          <option value="delivered">Isporučeno</option>
          <option value="cancelled">Otkazano</option>
        </select>

        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Pretraži narudžbe..."
            className="w-full px-4 py-2 pl-10 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.map((order) => {
          const status = statusConfig[order.status]
          const StatusIcon = status.icon

          return (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                    <ShoppingCart className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-slate-800">{order.id}</h3>
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}>
                        <StatusIcon className="w-3 h-3" />
                        {status.label}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500">{order.dobavljac}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                    <Eye className="w-5 h-5" />
                  </button>
                  <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg">
                    <MoreVertical className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4">
                <div>
                  <p className="text-xs text-slate-500">Datum Narudžbe</p>
                  <p className="text-sm font-medium text-slate-800">
                    {new Date(order.datum).toLocaleDateString('bs-BA')}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Očekivana Isporuka</p>
                  <p className="text-sm font-medium text-slate-800">
                    {new Date(order.ocekivanaIsporuka).toLocaleDateString('bs-BA')}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Ukupna Vrijednost</p>
                  <p className="text-sm font-bold text-slate-900">{formatCurrency(order.ukupno)}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <p className="text-xs text-slate-500 mb-2">Stavke ({order.stavke.length})</p>
                <div className="flex flex-wrap gap-2">
                  {order.stavke.map((stavka, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm"
                    >
                      {stavka.proizvod} ({stavka.kolicina} {stavka.jedinica})
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
