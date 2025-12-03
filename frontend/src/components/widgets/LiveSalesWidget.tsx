'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, Fuel, ShoppingBag, CreditCard, Banknote } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

interface Sale {
  id: string
  time: string
  pumpa: string
  tip: 'fuel' | 'shop'
  proizvod: string
  iznos: number
  placanje: 'card' | 'cash'
}

// Simulated live sales
const generateSale = (): Sale => {
  const pumpe = ['Sarajevo Centar', 'Zenica', 'Mostar', 'Tuzla', 'Banja Luka']
  const goriva = ['Euro Dizel', 'BMB 95', 'BMB 98', 'AdBlue']
  const shop = ['Coca-Cola', 'Voda', 'Čips', 'Kafa']
  const isFuel = Math.random() > 0.3
  
  return {
    id: Math.random().toString(36).substr(2, 9),
    time: new Date().toLocaleTimeString('bs-BA', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    pumpa: pumpe[Math.floor(Math.random() * pumpe.length)],
    tip: isFuel ? 'fuel' : 'shop',
    proizvod: isFuel 
      ? goriva[Math.floor(Math.random() * goriva.length)]
      : shop[Math.floor(Math.random() * shop.length)],
    iznos: isFuel 
      ? Math.floor(Math.random() * 150) + 20
      : Math.floor(Math.random() * 10) + 2,
    placanje: Math.random() > 0.4 ? 'card' : 'cash',
  }
}

export default function LiveSalesWidget() {
  const [sales, setSales] = useState<Sale[]>([])
  const [todayTotal, setTodayTotal] = useState(45230)
  const [transactionCount, setTransactionCount] = useState(312)

  useEffect(() => {
    // Initial sales
    const initialSales = Array.from({ length: 5 }, generateSale)
    setSales(initialSales)

    // Simulate new sales every 3-8 seconds
    const interval = setInterval(() => {
      const newSale = generateSale()
      setSales((prev) => [newSale, ...prev.slice(0, 4)])
      setTodayTotal((prev) => prev + newSale.iznos)
      setTransactionCount((prev) => prev + 1)
    }, Math.random() * 5000 + 3000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">Live Prodaja</h3>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-xs text-slate-500">Real-time</span>
            </div>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold text-slate-900">{formatCurrency(todayTotal)}</p>
          <p className="text-xs text-slate-500">{transactionCount} transakcija</p>
        </div>
      </div>

      {/* Sales List */}
      <div className="divide-y divide-slate-50">
        {sales.map((sale, idx) => (
          <div
            key={sale.id}
            className={`px-5 py-3 flex items-center gap-3 transition-all ${
              idx === 0 ? 'bg-emerald-50/50' : ''
            }`}
          >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              sale.tip === 'fuel' ? 'bg-blue-100' : 'bg-purple-100'
            }`}>
              {sale.tip === 'fuel' ? (
                <Fuel className="w-4 h-4 text-blue-600" />
              ) : (
                <ShoppingBag className="w-4 h-4 text-purple-600" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-800 truncate">{sale.proizvod}</p>
              <p className="text-xs text-slate-500">{sale.pumpa}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-slate-800">{formatCurrency(sale.iznos)}</p>
              <div className="flex items-center justify-end gap-1 text-xs text-slate-400">
                {sale.placanje === 'card' ? (
                  <CreditCard className="w-3 h-3" />
                ) : (
                  <Banknote className="w-3 h-3" />
                )}
                {sale.time}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
