'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Package,
  Search,
  Filter,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Fuel,
  ShoppingBag,
  MoreVertical,
  RefreshCw,
} from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

// Mock inventory data
const inventoryData = [
  {
    id: '1',
    pumpa: 'Pumpa Sarajevo Centar',
    pumpaSifra: 'PS-001',
    proizvod: 'Euro Dizel',
    kategorija: 'fuel',
    trenutnaKolicina: 45000,
    minimalnaKolicina: 10000,
    maksimalnaKolicina: 60000,
    jedinica: 'L',
    nabavnaCijena: 1.85,
    prodajnaCijena: 2.10,
    zadnjiPrijem: '2024-12-01',
    prosjecnaDnevnaPotrosnja: 1200,
  },
  {
    id: '2',
    pumpa: 'Pumpa Sarajevo Centar',
    pumpaSifra: 'PS-001',
    proizvod: 'BMB 95',
    kategorija: 'fuel',
    trenutnaKolicina: 32000,
    minimalnaKolicina: 8000,
    maksimalnaKolicina: 45000,
    jedinica: 'L',
    nabavnaCijena: 1.95,
    prodajnaCijena: 2.25,
    zadnjiPrijem: '2024-12-02',
    prosjecnaDnevnaPotrosnja: 950,
  },
  {
    id: '3',
    pumpa: 'Pumpa Zenica',
    pumpaSifra: 'PS-002',
    proizvod: 'Euro Dizel',
    kategorija: 'fuel',
    trenutnaKolicina: 8500,
    minimalnaKolicina: 10000,
    maksimalnaKolicina: 50000,
    jedinica: 'L',
    nabavnaCijena: 1.85,
    prodajnaCijena: 2.10,
    zadnjiPrijem: '2024-11-28',
    prosjecnaDnevnaPotrosnja: 1100,
  },
  {
    id: '4',
    pumpa: 'Pumpa Mostar',
    pumpaSifra: 'PS-003',
    proizvod: 'BMB 98 Premium',
    kategorija: 'fuel',
    trenutnaKolicina: 5200,
    minimalnaKolicina: 5000,
    maksimalnaKolicina: 25000,
    jedinica: 'L',
    nabavnaCijena: 2.15,
    prodajnaCijena: 2.45,
    zadnjiPrijem: '2024-11-30',
    prosjecnaDnevnaPotrosnja: 450,
  },
  {
    id: '5',
    pumpa: 'Pumpa Sarajevo Centar',
    pumpaSifra: 'PS-001',
    proizvod: 'Coca-Cola 0.5L',
    kategorija: 'shop',
    trenutnaKolicina: 245,
    minimalnaKolicina: 100,
    maksimalnaKolicina: 500,
    jedinica: 'kom',
    nabavnaCijena: 1.20,
    prodajnaCijena: 2.00,
    zadnjiPrijem: '2024-12-01',
    prosjecnaDnevnaPotrosnja: 35,
  },
  {
    id: '6',
    pumpa: 'Pumpa Tuzla',
    pumpaSifra: 'PS-004',
    proizvod: 'AdBlue',
    kategorija: 'fuel',
    trenutnaKolicina: 2800,
    minimalnaKolicina: 2000,
    maksimalnaKolicina: 10000,
    jedinica: 'L',
    nabavnaCijena: 0.80,
    prodajnaCijena: 0.95,
    zadnjiPrijem: '2024-11-25',
    prosjecnaDnevnaPotrosnja: 180,
  },
]

function getStockStatus(current: number, min: number, max: number) {
  const percentage = (current / max) * 100
  if (current <= min) return { status: 'critical', label: 'Kritično', color: 'text-red-600 bg-red-100' }
  if (current <= min * 1.5) return { status: 'low', label: 'Nisko', color: 'text-amber-600 bg-amber-100' }
  if (percentage >= 90) return { status: 'high', label: 'Visoko', color: 'text-blue-600 bg-blue-100' }
  return { status: 'optimal', label: 'Optimalno', color: 'text-emerald-600 bg-emerald-100' }
}

export default function InventoryPage() {
  const [filter, setFilter] = useState<'all' | 'fuel' | 'shop'>('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredInventory = inventoryData.filter((item) => {
    if (filter !== 'all' && item.kategorija !== filter) return false
    if (statusFilter !== 'all') {
      const status = getStockStatus(item.trenutnaKolicina, item.minimalnaKolicina, item.maksimalnaKolicina)
      if (statusFilter !== status.status) return false
    }
    if (searchQuery && !item.proizvod.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !item.pumpa.toLowerCase().includes(searchQuery.toLowerCase())) return false
    return true
  })

  const totalValue = inventoryData.reduce((sum, item) => sum + item.trenutnaKolicina * item.nabavnaCijena, 0)
  const criticalCount = inventoryData.filter((item) => 
    getStockStatus(item.trenutnaKolicina, item.minimalnaKolicina, item.maksimalnaKolicina).status === 'critical'
  ).length
  const lowCount = inventoryData.filter((item) => 
    getStockStatus(item.trenutnaKolicina, item.minimalnaKolicina, item.maksimalnaKolicina).status === 'low'
  ).length

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Upravljanje Zalihama</h1>
          <p className="text-slate-500 mt-1">Pregled stanja zaliha po pumpama</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/inventory/movements"
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50"
          >
            <RefreshCw className="w-4 h-4" />
            Kretanja
          </Link>
          <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700">
            <Package className="w-4 h-4" />
            Novi Prijem
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <Package className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{inventoryData.length}</p>
          <p className="text-sm text-slate-500">Stavki na Zalihama</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{formatCurrency(totalValue / 1000)}K</p>
          <p className="text-sm text-slate-500">Ukupna Vrijednost</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-red-600">{criticalCount}</p>
          <p className="text-sm text-slate-500">Kritične Zalihe</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-amber-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-amber-600">{lowCount}</p>
          <p className="text-sm text-slate-500">Niske Zalihe</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="flex bg-slate-100 rounded-xl p-1">
          {[
            { value: 'all', label: 'Sve' },
            { value: 'fuel', label: 'Gorivo' },
            { value: 'shop', label: 'Shop' },
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => setFilter(option.value as typeof filter)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === option.value
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm"
        >
          <option value="all">Svi statusi</option>
          <option value="critical">Kritično</option>
          <option value="low">Nisko</option>
          <option value="optimal">Optimalno</option>
          <option value="high">Visoko</option>
        </select>

        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Pretraži proizvode ili pumpe..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 pl-10 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Proizvod</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Pumpa</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Količina</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-slate-500 uppercase">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Vrijednost</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Dana do 0</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Akcije</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredInventory.map((item) => {
              const status = getStockStatus(item.trenutnaKolicina, item.minimalnaKolicina, item.maksimalnaKolicina)
              const daysToEmpty = Math.round(item.trenutnaKolicina / item.prosjecnaDnevnaPotrosnja)
              const fillPercentage = (item.trenutnaKolicina / item.maksimalnaKolicina) * 100
              const value = item.trenutnaKolicina * item.nabavnaCijena

              return (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        item.kategorija === 'fuel' ? 'bg-blue-100' : 'bg-purple-100'
                      }`}>
                        {item.kategorija === 'fuel' ? (
                          <Fuel className="w-5 h-5 text-blue-600" />
                        ) : (
                          <ShoppingBag className="w-5 h-5 text-purple-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{item.proizvod}</p>
                        <p className="text-xs text-slate-500">{item.prodajnaCijena} KM/{item.jedinica}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-slate-700">{item.pumpa}</p>
                    <p className="text-xs text-slate-500">{item.pumpaSifra}</p>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <p className="font-semibold text-slate-800">
                      {item.trenutnaKolicina.toLocaleString()} {item.jedinica}
                    </p>
                    <div className="w-24 h-2 bg-slate-200 rounded-full mt-1 ml-auto">
                      <div
                        className={`h-full rounded-full ${
                          status.status === 'critical' ? 'bg-red-500' :
                          status.status === 'low' ? 'bg-amber-500' :
                          status.status === 'high' ? 'bg-blue-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(fillPercentage, 100)}%` }}
                      />
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}>
                      {status.label}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-medium text-slate-800">
                    {formatCurrency(value)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={`font-medium ${daysToEmpty <= 7 ? 'text-red-600' : daysToEmpty <= 14 ? 'text-amber-600' : 'text-slate-700'}`}>
                      {daysToEmpty} dana
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
