'use client'

import { useState } from 'react'
import {
  Clock,
  Plus,
  Search,
  User,
  Calendar,
  DollarSign,
  CreditCard,
  Banknote,
  CheckCircle,
  AlertTriangle,
  Play,
  Square,
} from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

// Mock shifts data
const shifts = [
  {
    id: 'SMJ-2024-001',
    pumpa: 'Pumpa Sarajevo Centar',
    radnik: 'Marko Marković',
    datum: '2024-12-03',
    pocetak: '06:00',
    kraj: '14:00',
    status: 'completed',
    gotovina: 12500,
    kartice: 8750,
    ukupno: 21250,
    transakcija: 145,
    razlika: 0,
  },
  {
    id: 'SMJ-2024-002',
    pumpa: 'Pumpa Sarajevo Centar',
    radnik: 'Ana Anić',
    datum: '2024-12-03',
    pocetak: '14:00',
    kraj: null,
    status: 'active',
    gotovina: 5200,
    kartice: 3800,
    ukupno: 9000,
    transakcija: 62,
    razlika: null,
  },
  {
    id: 'SMJ-2024-003',
    pumpa: 'Pumpa Zenica',
    radnik: 'Ivan Horvat',
    datum: '2024-12-03',
    pocetak: '06:00',
    kraj: '14:00',
    status: 'completed',
    gotovina: 9800,
    kartice: 6200,
    ukupno: 16000,
    transakcija: 98,
    razlika: -50,
  },
  {
    id: 'SMJ-2024-004',
    pumpa: 'Pumpa Mostar',
    radnik: 'Petra Petrović',
    datum: '2024-12-03',
    pocetak: '14:00',
    kraj: null,
    status: 'active',
    gotovina: 3100,
    kartice: 2400,
    ukupno: 5500,
    transakcija: 38,
    razlika: null,
  },
  {
    id: 'SMJ-2024-005',
    pumpa: 'Pumpa Tuzla',
    radnik: 'Amir Hadžić',
    datum: '2024-12-02',
    pocetak: '14:00',
    kraj: '22:00',
    status: 'completed',
    gotovina: 11200,
    kartice: 7800,
    ukupno: 19000,
    transakcija: 125,
    razlika: 25,
  },
]

const statusConfig: Record<string, { label: string; color: string; icon: typeof Clock }> = {
  active: { label: 'Aktivna', color: 'bg-emerald-100 text-emerald-700', icon: Play },
  completed: { label: 'Završena', color: 'bg-slate-100 text-slate-700', icon: CheckCircle },
  pending: { label: 'Na čekanju', color: 'bg-amber-100 text-amber-700', icon: Clock },
}

export default function ShiftsPage() {
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('today')

  const filteredShifts = shifts.filter((s) => {
    if (statusFilter !== 'all' && s.status !== statusFilter) return false
    return true
  })

  const activeCount = shifts.filter((s) => s.status === 'active').length
  const todayTotal = shifts.filter((s) => s.datum === '2024-12-03').reduce((sum, s) => sum + s.ukupno, 0)
  const todayTransactions = shifts.filter((s) => s.datum === '2024-12-03').reduce((sum, s) => sum + s.transakcija, 0)
  const cashTotal = shifts.filter((s) => s.datum === '2024-12-03').reduce((sum, s) => sum + s.gotovina, 0)

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Smjene</h1>
          <p className="text-slate-500 mt-1">Upravljanje radnim smjenama</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700">
          <Plus className="w-4 h-4" />
          Nova Smjena
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <Play className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-600">{activeCount}</p>
          <p className="text-sm text-slate-500">Aktivne Smjene</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{formatCurrency(todayTotal / 1000)}K</p>
          <p className="text-sm text-slate-500">Promet Danas</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{todayTransactions}</p>
          <p className="text-sm text-slate-500">Transakcija Danas</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <Banknote className="w-5 h-5 text-amber-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{formatCurrency(cashTotal / 1000)}K</p>
          <p className="text-sm text-slate-500">Gotovina Danas</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="flex bg-slate-100 rounded-xl p-1">
          {[
            { value: 'all', label: 'Sve' },
            { value: 'active', label: 'Aktivne' },
            { value: 'completed', label: 'Završene' },
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => setStatusFilter(option.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                statusFilter === option.value
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <select
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm"
        >
          <option value="today">Danas</option>
          <option value="yesterday">Jučer</option>
          <option value="week">Ova sedmica</option>
        </select>

        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Pretraži smjene..."
            className="w-full px-4 py-2 pl-10 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        </div>
      </div>

      {/* Shifts Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Smjena</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Radnik</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Vrijeme</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Gotovina</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Kartice</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Ukupno</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-slate-500 uppercase">Razlika</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-slate-500 uppercase">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredShifts.map((shift) => {
              const status = statusConfig[shift.status]
              const StatusIcon = status.icon

              return (
                <tr key={shift.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        shift.status === 'active' ? 'bg-emerald-100' : 'bg-slate-100'
                      }`}>
                        <Clock className={`w-5 h-5 ${
                          shift.status === 'active' ? 'text-emerald-600' : 'text-slate-600'
                        }`} />
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{shift.id}</p>
                        <p className="text-xs text-slate-500">{shift.pumpa}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-slate-400" />
                      <span className="text-slate-700">{shift.radnik}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-slate-800">{shift.pocetak} - {shift.kraj || 'U toku'}</p>
                    <p className="text-xs text-slate-500">{new Date(shift.datum).toLocaleDateString('bs-BA')}</p>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="text-slate-700">{formatCurrency(shift.gotovina)}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="text-slate-700">{formatCurrency(shift.kartice)}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="font-semibold text-slate-800">{formatCurrency(shift.ukupno)}</span>
                    <p className="text-xs text-slate-500">{shift.transakcija} trx</p>
                  </td>
                  <td className="px-6 py-4 text-center">
                    {shift.razlika !== null ? (
                      <span className={`font-medium ${
                        shift.razlika === 0 ? 'text-emerald-600' :
                        shift.razlika > 0 ? 'text-blue-600' : 'text-red-600'
                      }`}>
                        {shift.razlika === 0 ? '✓' : shift.razlika > 0 ? `+${shift.razlika}` : shift.razlika}
                      </span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}>
                      <StatusIcon className="w-3 h-3" />
                      {status.label}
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
