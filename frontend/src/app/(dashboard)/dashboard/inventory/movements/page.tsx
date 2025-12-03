'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowDownRight,
  Package,
  Search,
  Calendar,
  Truck,
  ShoppingCart,
  RefreshCw,
  Filter,
} from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

// Mock movements data
const movements = [
  {
    id: 'MOV-001',
    datum: '2024-12-03T10:30:00',
    tip: 'in',
    razlog: 'delivery',
    pumpa: 'Pumpa Sarajevo Centar',
    proizvod: 'Euro Dizel',
    kolicina: 20000,
    jedinica: 'L',
    referenca: 'NAR-2024-001',
    korisnik: 'Marko Marković',
  },
  {
    id: 'MOV-002',
    datum: '2024-12-03T09:15:00',
    tip: 'out',
    razlog: 'sale',
    pumpa: 'Pumpa Sarajevo Centar',
    proizvod: 'Euro Dizel',
    kolicina: 1250,
    jedinica: 'L',
    referenca: 'Dnevna prodaja',
    korisnik: 'Sistem',
  },
  {
    id: 'MOV-003',
    datum: '2024-12-02T16:45:00',
    tip: 'out',
    razlog: 'sale',
    pumpa: 'Pumpa Zenica',
    proizvod: 'BMB 95',
    kolicina: 980,
    jedinica: 'L',
    referenca: 'Dnevna prodaja',
    korisnik: 'Sistem',
  },
  {
    id: 'MOV-004',
    datum: '2024-12-02T14:20:00',
    tip: 'in',
    razlog: 'delivery',
    pumpa: 'Pumpa Mostar',
    proizvod: 'BMB 98 Premium',
    kolicina: 10000,
    jedinica: 'L',
    referenca: 'NAR-2024-002',
    korisnik: 'Ana Anić',
  },
  {
    id: 'MOV-005',
    datum: '2024-12-02T11:00:00',
    tip: 'out',
    razlog: 'adjustment',
    pumpa: 'Pumpa Tuzla',
    proizvod: 'AdBlue',
    kolicina: 150,
    jedinica: 'L',
    referenca: 'Korekcija inventure',
    korisnik: 'Admin',
  },
  {
    id: 'MOV-006',
    datum: '2024-12-01T08:30:00',
    tip: 'in',
    razlog: 'transfer',
    pumpa: 'Pumpa Banja Luka',
    proizvod: 'Euro Dizel',
    kolicina: 5000,
    jedinica: 'L',
    referenca: 'Transfer iz PS-001',
    korisnik: 'Marko Marković',
  },
]

const reasonLabels: Record<string, { label: string; icon: typeof Truck }> = {
  delivery: { label: 'Isporuka', icon: Truck },
  sale: { label: 'Prodaja', icon: ShoppingCart },
  adjustment: { label: 'Korekcija', icon: RefreshCw },
  transfer: { label: 'Transfer', icon: Package },
}

export default function MovementsPage() {
  const [typeFilter, setTypeFilter] = useState<'all' | 'in' | 'out'>('all')
  const [dateRange, setDateRange] = useState('week')

  const filteredMovements = movements.filter((m) => {
    if (typeFilter !== 'all' && m.tip !== typeFilter) return false
    return true
  })

  const totalIn = movements.filter((m) => m.tip === 'in').reduce((sum, m) => sum + m.kolicina, 0)
  const totalOut = movements.filter((m) => m.tip === 'out').reduce((sum, m) => sum + m.kolicina, 0)

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link
        href="/dashboard/inventory"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700"
      >
        <ArrowLeft className="w-4 h-4" />
        Nazad na zalihe
      </Link>

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kretanja Zaliha</h1>
          <p className="text-slate-500 mt-1">Pregled svih ulaza i izlaza</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700">
          <Package className="w-4 h-4" />
          Novo Kretanje
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <RefreshCw className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{movements.length}</p>
          <p className="text-sm text-slate-500">Ukupno Kretanja</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <ArrowDownRight className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-600">{totalIn.toLocaleString()} L</p>
          <p className="text-sm text-slate-500">Ukupni Ulaz</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
              <ArrowUpRight className="w-5 h-5 text-red-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-red-600">{totalOut.toLocaleString()} L</p>
          <p className="text-sm text-slate-500">Ukupni Izlaz</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="flex bg-slate-100 rounded-xl p-1">
          {[
            { value: 'all', label: 'Sve' },
            { value: 'in', label: 'Ulazi' },
            { value: 'out', label: 'Izlazi' },
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => setTypeFilter(option.value as typeof typeFilter)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                typeFilter === option.value
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <select
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value)}
          className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm"
        >
          <option value="today">Danas</option>
          <option value="week">Ova sedmica</option>
          <option value="month">Ovaj mjesec</option>
          <option value="all">Sve</option>
        </select>

        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Pretraži kretanja..."
            className="w-full px-4 py-2 pl-10 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        </div>
      </div>

      {/* Movements List */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Kretanje</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Pumpa / Proizvod</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Razlog</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Količina</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Referenca</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Korisnik</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredMovements.map((movement) => {
              const reason = reasonLabels[movement.razlog]
              const ReasonIcon = reason.icon
              const isIn = movement.tip === 'in'
              const date = new Date(movement.datum)

              return (
                <tr key={movement.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        isIn ? 'bg-emerald-100' : 'bg-red-100'
                      }`}>
                        {isIn ? (
                          <ArrowDownRight className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <ArrowUpRight className="w-5 h-5 text-red-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{movement.id}</p>
                        <p className="text-xs text-slate-500">
                          {date.toLocaleDateString('bs-BA')} {date.toLocaleTimeString('bs-BA', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-slate-800">{movement.pumpa}</p>
                    <p className="text-sm text-slate-500">{movement.proizvod}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <ReasonIcon className="w-4 h-4 text-slate-400" />
                      <span className="text-slate-700">{reason.label}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={`font-semibold ${isIn ? 'text-emerald-600' : 'text-red-600'}`}>
                      {isIn ? '+' : '-'}{movement.kolicina.toLocaleString()} {movement.jedinica}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{movement.referenca}</td>
                  <td className="px-6 py-4 text-slate-600">{movement.korisnik}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
