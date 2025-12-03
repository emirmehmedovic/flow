'use client'

import { useState } from 'react'
import {
  CreditCard,
  Search,
  Filter,
  Download,
  ArrowUpRight,
  ArrowDownRight,
  Fuel,
  ShoppingBag,
  Calendar,
  Clock,
} from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

// Mock transactions
const transactions = [
  {
    id: 'TRX-001',
    datum: '2024-12-03T14:32:00',
    pumpa: 'Pumpa Sarajevo Centar',
    tip: 'sale',
    kategorija: 'fuel',
    proizvod: 'Euro Dizel',
    kolicina: 45.5,
    jedinica: 'L',
    iznos: 95.55,
    nacinPlacanja: 'card',
  },
  {
    id: 'TRX-002',
    datum: '2024-12-03T14:28:00',
    pumpa: 'Pumpa Sarajevo Centar',
    tip: 'sale',
    kategorija: 'shop',
    proizvod: 'Coca-Cola 0.5L',
    kolicina: 2,
    jedinica: 'kom',
    iznos: 4.00,
    nacinPlacanja: 'cash',
  },
  {
    id: 'TRX-003',
    datum: '2024-12-03T14:15:00',
    pumpa: 'Pumpa Zenica',
    tip: 'sale',
    kategorija: 'fuel',
    proizvod: 'BMB 95',
    kolicina: 32.0,
    jedinica: 'L',
    iznos: 72.00,
    nacinPlacanja: 'card',
  },
  {
    id: 'TRX-004',
    datum: '2024-12-03T13:55:00',
    pumpa: 'Pumpa Mostar',
    tip: 'refund',
    kategorija: 'shop',
    proizvod: 'Motorni ulje 1L',
    kolicina: 1,
    jedinica: 'kom',
    iznos: -25.00,
    nacinPlacanja: 'card',
  },
  {
    id: 'TRX-005',
    datum: '2024-12-03T13:42:00',
    pumpa: 'Pumpa Tuzla',
    tip: 'sale',
    kategorija: 'fuel',
    proizvod: 'BMB 98 Premium',
    kolicina: 55.0,
    jedinica: 'L',
    iznos: 132.00,
    nacinPlacanja: 'cash',
  },
  {
    id: 'TRX-006',
    datum: '2024-12-03T13:30:00',
    pumpa: 'Pumpa Banja Luka',
    tip: 'sale',
    kategorija: 'fuel',
    proizvod: 'AdBlue',
    kolicina: 10.0,
    jedinica: 'L',
    iznos: 8.00,
    nacinPlacanja: 'card',
  },
]

const paymentMethods: Record<string, string> = {
  card: 'Kartica',
  cash: 'Gotovina',
  invoice: 'Faktura',
}

export default function TransactionsPage() {
  const [filter, setFilter] = useState<'all' | 'fuel' | 'shop'>('all')
  const [dateRange, setDateRange] = useState('today')

  const filteredTransactions = transactions.filter((t) => {
    if (filter === 'all') return true
    return t.kategorija === filter
  })

  const totalSales = transactions
    .filter((t) => t.tip === 'sale')
    .reduce((sum, t) => sum + t.iznos, 0)
  const totalRefunds = Math.abs(
    transactions.filter((t) => t.tip === 'refund').reduce((sum, t) => sum + t.iznos, 0)
  )
  const netTotal = totalSales - totalRefunds

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Transakcije</h1>
          <p className="text-slate-500 mt-1">Pregled svih prodajnih transakcija</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors">
          <Download className="w-4 h-4" />
          Export
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{transactions.length}</p>
          <p className="text-sm text-slate-500">Transakcija Danas</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <ArrowUpRight className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-600">{formatCurrency(totalSales)}</p>
          <p className="text-sm text-slate-500">Ukupna Prodaja</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
              <ArrowDownRight className="w-5 h-5 text-red-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-red-600">{formatCurrency(totalRefunds)}</p>
          <p className="text-sm text-slate-500">Povrati</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{formatCurrency(netTotal)}</p>
          <p className="text-sm text-slate-500">Neto Ukupno</p>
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
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value)}
          className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm"
        >
          <option value="today">Danas</option>
          <option value="yesterday">Jučer</option>
          <option value="week">Ova sedmica</option>
          <option value="month">Ovaj mjesec</option>
        </select>

        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Pretraži transakcije..."
            className="w-full px-4 py-2 pl-10 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                ID / Vrijeme
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Pumpa
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Proizvod
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">
                Količina
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">
                Iznos
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-slate-500 uppercase">
                Plaćanje
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredTransactions.map((trx) => {
              const isRefund = trx.tip === 'refund'
              const time = new Date(trx.datum).toLocaleTimeString('bs-BA', {
                hour: '2-digit',
                minute: '2-digit',
              })

              return (
                <tr key={trx.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        trx.kategorija === 'fuel' ? 'bg-blue-100' : 'bg-purple-100'
                      }`}>
                        {trx.kategorija === 'fuel' ? (
                          <Fuel className="w-5 h-5 text-blue-600" />
                        ) : (
                          <ShoppingBag className="w-5 h-5 text-purple-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{trx.id}</p>
                        <div className="flex items-center gap-1 text-xs text-slate-500">
                          <Clock className="w-3 h-3" />
                          {time}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-700">{trx.pumpa}</td>
                  <td className="px-6 py-4">
                    <p className="text-slate-800">{trx.proizvod}</p>
                    {isRefund && (
                      <span className="text-xs text-red-600 font-medium">POVRAT</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right text-slate-700">
                    {trx.kolicina} {trx.jedinica}
                  </td>
                  <td className={`px-6 py-4 text-right font-semibold ${
                    isRefund ? 'text-red-600' : 'text-slate-800'
                  }`}>
                    {isRefund ? '-' : ''}{formatCurrency(Math.abs(trx.iznos))}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      trx.nacinPlacanja === 'card'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {paymentMethods[trx.nacinPlacanja]}
                    </span>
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
