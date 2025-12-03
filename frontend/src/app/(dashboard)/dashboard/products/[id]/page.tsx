'use client'

import { useState, use } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  Package,
  Edit,
  Fuel,
  ShoppingBag,
  TrendingUp,
  TrendingDown,
  MapPin,
  DollarSign,
  BarChart3,
  AlertTriangle,
  History,
} from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

// Mock product data
const mockProduct = {
  id: 'PROD-001',
  sifra: 'ED-001',
  naziv: 'Euro Dizel',
  kategorija: 'fuel',
  jedinicaMjere: 'L',
  opis: 'Visokokvalitetni euro dizel gorivo prema EN 590 standardu',
  nabavnaCijena: 1.85,
  prodajnaCijena: 2.10,
  marza: 13.5,
  pdv: 17,
  aktivanProizvod: true,
  createdAt: '2024-01-01',
  // Stats
  ukupnaProdaja: 1250000,
  prodajaOvogMjeseca: 85000,
  promjenaProdaje: 5.2,
  prosjecnaDnevnaProdaja: 2800,
  // Stations
  pumpe: [
    { id: '1', naziv: 'Pumpa Sarajevo Centar', sifra: 'PS-001', zaliha: 45000, minZaliha: 10000 },
    { id: '2', naziv: 'Pumpa Zenica', sifra: 'PS-002', zaliha: 8500, minZaliha: 10000 },
    { id: '3', naziv: 'Pumpa Mostar', sifra: 'PS-003', zaliha: 32000, minZaliha: 8000 },
    { id: '4', naziv: 'Pumpa Tuzla', sifra: 'PS-004', zaliha: 28000, minZaliha: 10000 },
  ],
  // Price history
  historijacijena: [
    { datum: '2024-12-01', cijena: 2.10 },
    { datum: '2024-11-15', cijena: 2.05 },
    { datum: '2024-11-01', cijena: 2.00 },
    { datum: '2024-10-15', cijena: 1.95 },
  ],
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const [activeTab, setActiveTab] = useState<'overview' | 'stations' | 'history'>('overview')
  const product = mockProduct

  const totalStock = product.pumpe.reduce((sum, p) => sum + p.zaliha, 0)
  const lowStockCount = product.pumpe.filter((p) => p.zaliha < p.minZaliha).length

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link
        href="/dashboard/products"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700"
      >
        <ArrowLeft className="w-4 h-4" />
        Nazad na proizvode
      </Link>

      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
              product.kategorija === 'fuel' ? 'bg-blue-50' : 'bg-purple-50'
            }`}>
              {product.kategorija === 'fuel' ? (
                <Fuel className="w-8 h-8 text-blue-600" />
              ) : (
                <ShoppingBag className="w-8 h-8 text-purple-600" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-slate-900">{product.naziv}</h1>
                <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${
                  product.aktivanProizvod
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-slate-500'
                }`}>
                  {product.aktivanProizvod ? 'Aktivan' : 'Neaktivan'}
                </span>
              </div>
              <p className="text-slate-500 mt-1">{product.sifra} • {product.jedinicaMjere}</p>
              <p className="text-sm text-slate-400 mt-1">{product.opis}</p>
            </div>
          </div>

          <button className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-medium hover:bg-slate-200">
            <Edit className="w-4 h-4" />
            Uredi
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-5 gap-4 mt-6 pt-6 border-t border-slate-100">
          <div>
            <p className="text-sm text-slate-500">Nabavna Cijena</p>
            <p className="text-xl font-bold text-slate-900 mt-1">{formatCurrency(product.nabavnaCijena)}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Prodajna Cijena</p>
            <p className="text-xl font-bold text-slate-900 mt-1">{formatCurrency(product.prodajnaCijena)}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Marža</p>
            <p className="text-xl font-bold text-emerald-600 mt-1">{product.marza}%</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Ukupna Zaliha</p>
            <p className="text-xl font-bold text-slate-900 mt-1">{(totalStock / 1000).toFixed(0)}K {product.jedinicaMjere}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Pumpe</p>
            <p className="text-xl font-bold text-slate-900 mt-1">{product.pumpe.length}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {[
          { id: 'overview', label: 'Pregled', icon: BarChart3 },
          { id: 'stations', label: 'Pumpe', icon: MapPin },
          { id: 'history', label: 'Historija Cijena', icon: History },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-2 gap-6">
          {/* Sales Stats */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-4">Prodaja</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Ukupna prodaja</span>
                <span className="font-semibold text-slate-800">{formatCurrency(product.ukupnaProdaja)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Ovaj mjesec</span>
                <span className="font-semibold text-slate-800">{formatCurrency(product.prodajaOvogMjeseca)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Promjena</span>
                <span className={`font-semibold flex items-center gap-1 ${
                  product.promjenaProdaje >= 0 ? 'text-emerald-600' : 'text-red-600'
                }`}>
                  {product.promjenaProdaje >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  {product.promjenaProdaje >= 0 ? '+' : ''}{product.promjenaProdaje}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Prosječna dnevna</span>
                <span className="font-semibold text-slate-800">{product.prosjecnaDnevnaProdaja} {product.jedinicaMjere}</span>
              </div>
            </div>
          </div>

          {/* Alerts */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-4">Upozorenja</h3>
            {lowStockCount > 0 ? (
              <div className="p-4 bg-red-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                  <div>
                    <p className="font-medium text-red-800">Niske zalihe</p>
                    <p className="text-sm text-red-600">{lowStockCount} pumpa ima zalihe ispod minimuma</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-emerald-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <Package className="w-5 h-5 text-emerald-600" />
                  <div>
                    <p className="font-medium text-emerald-800">Sve u redu</p>
                    <p className="text-sm text-emerald-600">Sve pumpe imaju dovoljno zaliha</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'stations' && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Pumpa</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Zaliha</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Min. Zaliha</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-slate-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {product.pumpe.map((pumpa) => {
                const isLow = pumpa.zaliha < pumpa.minZaliha
                return (
                  <tr key={pumpa.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <MapPin className="w-5 h-5 text-slate-400" />
                        <div>
                          <p className="font-medium text-slate-800">{pumpa.naziv}</p>
                          <p className="text-xs text-slate-500">{pumpa.sifra}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right font-semibold text-slate-800">
                      {pumpa.zaliha.toLocaleString()} {product.jedinicaMjere}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-600">
                      {pumpa.minZaliha.toLocaleString()} {product.jedinicaMjere}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        isLow ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {isLow ? 'Nisko' : 'OK'}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Datum</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Cijena</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Promjena</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {product.historijacijena.map((item, idx) => {
                const prevPrice = product.historijacijena[idx + 1]?.cijena
                const change = prevPrice ? ((item.cijena - prevPrice) / prevPrice) * 100 : 0
                return (
                  <tr key={item.datum} className="hover:bg-slate-50">
                    <td className="px-6 py-4 text-slate-800">
                      {item.datum.split('-').reverse().join('.')}
                    </td>
                    <td className="px-6 py-4 text-right font-semibold text-slate-800">
                      {formatCurrency(item.cijena)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {change !== 0 ? (
                        <span className={`font-medium ${change > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                          {change > 0 ? '+' : ''}{change.toFixed(1)}%
                        </span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
