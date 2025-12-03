'use client'

import { Fuel, ShoppingBag, TrendingUp } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

interface Product {
  id: string
  naziv: string
  kategorija: 'fuel' | 'shop'
  prodaja: number
  kolicina: number
  jedinica: string
  trend: number
}

const topProducts: Product[] = [
  { id: '1', naziv: 'Euro Dizel', kategorija: 'fuel', prodaja: 125000, kolicina: 59500, jedinica: 'L', trend: 8.5 },
  { id: '2', naziv: 'BMB 95', kategorija: 'fuel', prodaja: 98000, kolicina: 43500, jedinica: 'L', trend: 5.2 },
  { id: '3', naziv: 'BMB 98 Premium', kategorija: 'fuel', prodaja: 45000, kolicina: 18300, jedinica: 'L', trend: 12.1 },
  { id: '4', naziv: 'Coca-Cola 0.5L', kategorija: 'shop', prodaja: 8500, kolicina: 4250, jedinica: 'kom', trend: -2.3 },
  { id: '5', naziv: 'AdBlue', kategorija: 'fuel', prodaja: 6200, kolicina: 6500, jedinica: 'L', trend: 15.8 },
]

export default function TopProductsWidget() {
  const maxSales = Math.max(...topProducts.map((p) => p.prodaja))

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-100">
        <h3 className="font-semibold text-slate-800">Top Proizvodi</h3>
        <p className="text-xs text-slate-500">Po prodaji ovog mjeseca</p>
      </div>

      {/* Products List */}
      <div className="p-5 space-y-4">
        {topProducts.map((product, idx) => {
          const percentage = (product.prodaja / maxSales) * 100

          return (
            <div key={product.id}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                    {idx + 1}
                  </span>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    product.kategorija === 'fuel' ? 'bg-blue-100' : 'bg-purple-100'
                  }`}>
                    {product.kategorija === 'fuel' ? (
                      <Fuel className="w-4 h-4 text-blue-600" />
                    ) : (
                      <ShoppingBag className="w-4 h-4 text-purple-600" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">{product.naziv}</p>
                    <p className="text-xs text-slate-500">
                      {product.kolicina.toLocaleString()} {product.jedinica}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-800">{formatCurrency(product.prodaja)}</p>
                  <p className={`text-xs flex items-center justify-end gap-0.5 ${
                    product.trend >= 0 ? 'text-emerald-600' : 'text-red-600'
                  }`}>
                    <TrendingUp className={`w-3 h-3 ${product.trend < 0 ? 'rotate-180' : ''}`} />
                    {product.trend >= 0 ? '+' : ''}{product.trend}%
                  </p>
                </div>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    product.kategorija === 'fuel' ? 'bg-blue-500' : 'bg-purple-500'
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
