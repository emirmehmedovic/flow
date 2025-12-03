'use client'

import { useState } from 'react'
import {
  Fuel,
  Search,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Droplets,
  Thermometer,
  Activity,
  Settings,
  RefreshCw,
} from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

// Mock tanks data
const tanks = [
  {
    id: 'TANK-001',
    pumpa: 'Pumpa Sarajevo Centar',
    pumpaSifra: 'PS-001',
    gorivo: 'Euro Dizel',
    kapacitet: 60000,
    trenutnaKolicina: 45000,
    minimalniNivo: 10000,
    temperatura: 18.5,
    gustina: 0.835,
    zadnjiPrijem: '2024-12-01',
    zadnjeMjerenje: '2024-12-03T14:30:00',
    status: 'ok',
  },
  {
    id: 'TANK-002',
    pumpa: 'Pumpa Sarajevo Centar',
    pumpaSifra: 'PS-001',
    gorivo: 'BMB 95',
    kapacitet: 45000,
    trenutnaKolicina: 32000,
    minimalniNivo: 8000,
    temperatura: 17.8,
    gustina: 0.745,
    zadnjiPrijem: '2024-12-02',
    zadnjeMjerenje: '2024-12-03T14:30:00',
    status: 'ok',
  },
  {
    id: 'TANK-003',
    pumpa: 'Pumpa Zenica',
    pumpaSifra: 'PS-002',
    gorivo: 'Euro Dizel',
    kapacitet: 50000,
    trenutnaKolicina: 8500,
    minimalniNivo: 10000,
    temperatura: 16.2,
    gustina: 0.838,
    zadnjiPrijem: '2024-11-28',
    zadnjeMjerenje: '2024-12-03T14:25:00',
    status: 'low',
  },
  {
    id: 'TANK-004',
    pumpa: 'Pumpa Mostar',
    pumpaSifra: 'PS-003',
    gorivo: 'BMB 98 Premium',
    kapacitet: 25000,
    trenutnaKolicina: 5200,
    minimalniNivo: 5000,
    temperatura: 19.1,
    gustina: 0.755,
    zadnjiPrijem: '2024-11-30',
    zadnjeMjerenje: '2024-12-03T14:20:00',
    status: 'warning',
  },
  {
    id: 'TANK-005',
    pumpa: 'Pumpa Tuzla',
    pumpaSifra: 'PS-004',
    gorivo: 'AdBlue',
    kapacitet: 10000,
    trenutnaKolicina: 2800,
    minimalniNivo: 2000,
    temperatura: 15.5,
    gustina: 1.09,
    zadnjiPrijem: '2024-11-25',
    zadnjeMjerenje: '2024-12-03T14:15:00',
    status: 'ok',
  },
]

const statusConfig: Record<string, { label: string; color: string; bgColor: string }> = {
  ok: { label: 'OK', color: 'text-emerald-600', bgColor: 'bg-emerald-500' },
  warning: { label: 'Upozorenje', color: 'text-amber-600', bgColor: 'bg-amber-500' },
  low: { label: 'Nisko', color: 'text-red-600', bgColor: 'bg-red-500' },
  error: { label: 'Greška', color: 'text-red-600', bgColor: 'bg-red-500' },
}

export default function TanksPage() {
  const [selectedPumpa, setSelectedPumpa] = useState('all')

  const filteredTanks = tanks.filter((tank) => {
    if (selectedPumpa === 'all') return true
    return tank.pumpaSifra === selectedPumpa
  })

  const totalCapacity = tanks.reduce((sum, t) => sum + t.kapacitet, 0)
  const totalCurrent = tanks.reduce((sum, t) => sum + t.trenutnaKolicina, 0)
  const lowCount = tanks.filter((t) => t.status === 'low' || t.status === 'warning').length
  const avgFillRate = (totalCurrent / totalCapacity) * 100

  // Get unique pumpe by sifra
  const pumpeMap = new Map(tanks.map((t) => [t.pumpaSifra, { sifra: t.pumpaSifra, naziv: t.pumpa }]))
  const pumpe = Array.from(pumpeMap.values())

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Rezervoari</h1>
          <p className="text-slate-500 mt-1">Monitoring nivoa goriva u rezervoarima</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700">
          <RefreshCw className="w-4 h-4" />
          Osvježi Podatke
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <Fuel className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{tanks.length}</p>
          <p className="text-sm text-slate-500">Ukupno Rezervoara</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <Droplets className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{(totalCurrent / 1000).toFixed(0)}K L</p>
          <p className="text-sm text-slate-500">Ukupno Goriva</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
              <Activity className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-purple-600">{avgFillRate.toFixed(1)}%</p>
          <p className="text-sm text-slate-500">Prosj. Popunjenost</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-red-600">{lowCount}</p>
          <p className="text-sm text-slate-500">Niske Zalihe</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <select
          value={selectedPumpa}
          onChange={(e) => setSelectedPumpa(e.target.value)}
          className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm"
        >
          <option value="all">Sve pumpe</option>
          {pumpe.map((p) => (
            <option key={p.sifra} value={p.sifra}>{p.naziv}</option>
          ))}
        </select>

        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Pretraži rezervoare..."
            className="w-full px-4 py-2 pl-10 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        </div>
      </div>

      {/* Tanks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTanks.map((tank) => {
          const status = statusConfig[tank.status]
          const fillPercentage = (tank.trenutnaKolicina / tank.kapacitet) * 100
          const daysToEmpty = Math.round(tank.trenutnaKolicina / 1200) // Assuming 1200L/day avg

          return (
            <div
              key={tank.id}
              className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-slate-800">{tank.gorivo}</h3>
                    <span className={`w-2 h-2 rounded-full ${status.bgColor}`} />
                  </div>
                  <p className="text-sm text-slate-500">{tank.pumpa}</p>
                  <p className="text-xs text-slate-400">{tank.id}</p>
                </div>
                <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg">
                  <Settings className="w-4 h-4" />
                </button>
              </div>

              {/* Tank Visualization */}
              <div className="relative h-32 bg-slate-100 rounded-xl overflow-hidden mb-4">
                <div
                  className={`absolute bottom-0 left-0 right-0 transition-all ${
                    tank.status === 'low' ? 'bg-red-400' :
                    tank.status === 'warning' ? 'bg-amber-400' : 'bg-blue-400'
                  }`}
                  style={{ height: `${fillPercentage}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-slate-800">{fillPercentage.toFixed(0)}%</p>
                    <p className="text-sm text-slate-600">{(tank.trenutnaKolicina / 1000).toFixed(1)}K L</p>
                  </div>
                </div>
                {/* Min level line */}
                <div
                  className="absolute left-0 right-0 border-t-2 border-dashed border-red-400"
                  style={{ bottom: `${(tank.minimalniNivo / tank.kapacitet) * 100}%` }}
                />
              </div>

              {/* Tank Info */}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <Thermometer className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-600">{tank.temperatura}°C</span>
                </div>
                <div className="flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-600">{tank.gustina} kg/L</span>
                </div>
                <div className="col-span-2 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-600">~{daysToEmpty} dana do praznog</span>
                </div>
              </div>

              {tank.status !== 'ok' && (
                <div className={`mt-4 p-3 rounded-xl ${
                  tank.status === 'low' ? 'bg-red-50' : 'bg-amber-50'
                }`}>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className={`w-4 h-4 ${status.color}`} />
                    <span className={`text-sm font-medium ${status.color}`}>
                      {tank.status === 'low' ? 'Ispod minimalnog nivoa!' : 'Blizu minimalnog nivoa'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
