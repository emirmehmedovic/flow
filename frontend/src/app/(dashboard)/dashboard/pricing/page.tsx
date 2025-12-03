'use client'

import { useState } from 'react'
import {
  DollarSign,
  Search,
  TrendingUp,
  TrendingDown,
  Edit,
  History,
  Fuel,
  ShoppingBag,
  AlertTriangle,
  Check,
  X,
} from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

// Mock pricing data
const pricingData = [
  {
    id: '1',
    proizvod: 'Euro Dizel',
    kategorija: 'fuel',
    jedinica: 'L',
    nabavnaCijena: 1.85,
    prodajnaCijena: 2.10,
    marza: 13.5,
    zadnjaPromjena: '2024-12-01',
    promjenaPostotak: 2.5,
  },
  {
    id: '2',
    proizvod: 'BMB 95',
    kategorija: 'fuel',
    jedinica: 'L',
    nabavnaCijena: 1.95,
    prodajnaCijena: 2.25,
    marza: 15.4,
    zadnjaPromjena: '2024-12-01',
    promjenaPostotak: 2.3,
  },
  {
    id: '3',
    proizvod: 'BMB 98 Premium',
    kategorija: 'fuel',
    jedinica: 'L',
    nabavnaCijena: 2.15,
    prodajnaCijena: 2.45,
    marza: 14.0,
    zadnjaPromjena: '2024-11-28',
    promjenaPostotak: 1.8,
  },
  {
    id: '4',
    proizvod: 'AdBlue',
    kategorija: 'fuel',
    jedinica: 'L',
    nabavnaCijena: 0.80,
    prodajnaCijena: 0.95,
    marza: 18.8,
    zadnjaPromjena: '2024-11-15',
    promjenaPostotak: 0,
  },
  {
    id: '5',
    proizvod: 'Coca-Cola 0.5L',
    kategorija: 'shop',
    jedinica: 'kom',
    nabavnaCijena: 1.20,
    prodajnaCijena: 2.00,
    marza: 66.7,
    zadnjaPromjena: '2024-11-01',
    promjenaPostotak: 0,
  },
  {
    id: '6',
    proizvod: 'Motorni ulje 1L',
    kategorija: 'shop',
    jedinica: 'kom',
    nabavnaCijena: 15.00,
    prodajnaCijena: 25.00,
    marza: 66.7,
    zadnjaPromjena: '2024-10-15',
    promjenaPostotak: -5.0,
  },
]

export default function PricingPage() {
  const [filter, setFilter] = useState<'all' | 'fuel' | 'shop'>('all')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editPrice, setEditPrice] = useState<number>(0)

  const filteredPricing = pricingData.filter((item) => {
    if (filter === 'all') return true
    return item.kategorija === filter
  })

  const avgFuelMargin = pricingData
    .filter((p) => p.kategorija === 'fuel')
    .reduce((sum, p) => sum + p.marza, 0) / pricingData.filter((p) => p.kategorija === 'fuel').length

  const avgShopMargin = pricingData
    .filter((p) => p.kategorija === 'shop')
    .reduce((sum, p) => sum + p.marza, 0) / pricingData.filter((p) => p.kategorija === 'shop').length

  const handleEdit = (id: string, currentPrice: number) => {
    setEditingId(id)
    setEditPrice(currentPrice)
  }

  const handleSave = (id: string) => {
    // Save logic here
    setEditingId(null)
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Cijene</h1>
          <p className="text-slate-500 mt-1">Upravljanje cijenama proizvoda</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700">
          <History className="w-4 h-4" />
          Historija Cijena
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{pricingData.length}</p>
          <p className="text-sm text-slate-500">Proizvoda</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <Fuel className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{avgFuelMargin.toFixed(1)}%</p>
          <p className="text-sm text-slate-500">Prosj. Marža Gorivo</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{avgShopMargin.toFixed(1)}%</p>
          <p className="text-sm text-slate-500">Prosj. Marža Shop</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-600">+2.1%</p>
          <p className="text-sm text-slate-500">Prosj. Promjena (7d)</p>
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

        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Pretraži proizvode..."
            className="w-full px-4 py-2 pl-10 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        </div>
      </div>

      {/* Pricing Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Proizvod</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Nabavna</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Prodajna</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Marža</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-slate-500 uppercase">Promjena</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Zadnja Izmjena</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Akcije</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredPricing.map((item) => (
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
                      <p className="text-xs text-slate-500">po {item.jedinica}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-right text-slate-700">
                  {formatCurrency(item.nabavnaCijena)}
                </td>
                <td className="px-6 py-4 text-right">
                  {editingId === item.id ? (
                    <input
                      type="number"
                      step="0.01"
                      value={editPrice}
                      onChange={(e) => setEditPrice(parseFloat(e.target.value))}
                      className="w-24 px-2 py-1 border border-blue-300 rounded-lg text-right focus:ring-2 focus:ring-blue-500"
                      autoFocus
                    />
                  ) : (
                    <span className="font-semibold text-slate-800">{formatCurrency(item.prodajnaCijena)}</span>
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                  <span className={`font-medium ${item.marza >= 20 ? 'text-emerald-600' : item.marza >= 10 ? 'text-blue-600' : 'text-amber-600'}`}>
                    {item.marza.toFixed(1)}%
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  {item.promjenaPostotak !== 0 ? (
                    <span className={`inline-flex items-center gap-1 ${item.promjenaPostotak > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {item.promjenaPostotak > 0 ? (
                        <TrendingUp className="w-4 h-4" />
                      ) : (
                        <TrendingDown className="w-4 h-4" />
                      )}
                      {item.promjenaPostotak > 0 ? '+' : ''}{item.promjenaPostotak}%
                    </span>
                  ) : (
                    <span className="text-slate-400">-</span>
                  )}
                </td>
                <td className="px-6 py-4 text-slate-600">
                  {new Date(item.zadnjaPromjena).toLocaleDateString('bs-BA')}
                </td>
                <td className="px-6 py-4 text-right">
                  {editingId === item.id ? (
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => handleSave(item.id)}
                        className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleEdit(item.id, item.prodajnaCijena)}
                      className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Info */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-amber-800">Napomena o cijenama</p>
          <p className="text-sm text-amber-700">
            Promjene cijena se automatski sinhronizuju sa svim pumpama. 
            Za različite cijene po lokaciji, koristite Pricing Rules.
          </p>
        </div>
      </div>
    </div>
  )
}
