'use client'

import { useState } from 'react'
import {
  RefreshCw,
  Plus,
  Search,
  CheckCircle,
  Clock,
  XCircle,
  AlertTriangle,
  ArrowLeftRight,
  FileText,
  Eye,
  DollarSign,
} from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

// Mock compensations data
const compensations = [
  {
    id: 'KOMP-2024-001',
    datum: '2024-12-01',
    kupac: 'Petrol Trade d.o.o.',
    dobavljac: 'INA Rafinerija',
    iznosKupac: 45000,
    iznosDobavljac: 42000,
    razlika: 3000,
    status: 'completed',
    napomena: 'Mjesečna kompenzacija',
  },
  {
    id: 'KOMP-2024-002',
    datum: '2024-11-28',
    kupac: 'Transport Zenica d.o.o.',
    dobavljac: 'NIS Petrol',
    iznosKupac: 28000,
    iznosDobavljac: 28000,
    razlika: 0,
    status: 'completed',
    napomena: 'Potpuna kompenzacija',
  },
  {
    id: 'KOMP-2024-003',
    datum: '2024-12-02',
    kupac: 'Gradski Prevoz Mostar',
    dobavljac: 'Coca-Cola HBC',
    iznosKupac: 15000,
    iznosDobavljac: 12500,
    razlika: 2500,
    status: 'pending',
    napomena: 'Čeka potvrdu dobavljača',
  },
  {
    id: 'KOMP-2024-004',
    datum: '2024-11-25',
    kupac: 'Marko Marković',
    dobavljac: 'Adriatic Oil',
    iznosKupac: 8500,
    iznosDobavljac: 10000,
    razlika: -1500,
    status: 'rejected',
    napomena: 'Odbijeno - neusklađeni iznosi',
  },
]

const statusConfig: Record<string, { label: string; color: string; icon: typeof CheckCircle }> = {
  completed: { label: 'Završeno', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  pending: { label: 'Na čekanju', color: 'bg-amber-100 text-amber-700', icon: Clock },
  rejected: { label: 'Odbijeno', color: 'bg-red-100 text-red-700', icon: XCircle },
  draft: { label: 'Nacrt', color: 'bg-slate-100 text-slate-700', icon: FileText },
}

export default function CompensationsPage() {
  const [statusFilter, setStatusFilter] = useState('all')

  const filteredCompensations = compensations.filter((c) => {
    if (statusFilter === 'all') return true
    return c.status === statusFilter
  })

  const totalCompleted = compensations
    .filter((c) => c.status === 'completed')
    .reduce((sum, c) => sum + c.iznosKupac, 0)
  const pendingCount = compensations.filter((c) => c.status === 'pending').length
  const totalDifference = compensations
    .filter((c) => c.status === 'completed')
    .reduce((sum, c) => sum + c.razlika, 0)

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kompenzacije</h1>
          <p className="text-slate-500 mt-1">Upravljanje kompenzacijama potraživanja i obaveza</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700">
          <Plus className="w-4 h-4" />
          Nova Kompenzacija
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <RefreshCw className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{compensations.length}</p>
          <p className="text-sm text-slate-500">Ukupno Kompenzacija</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-600">{formatCurrency(totalCompleted / 1000)}K</p>
          <p className="text-sm text-slate-500">Kompenzirano</p>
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
              <DollarSign className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <p className={`text-2xl font-bold ${totalDifference >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
            {totalDifference >= 0 ? '+' : ''}{formatCurrency(totalDifference)}
          </p>
          <p className="text-sm text-slate-500">Neto Razlika</p>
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
          <option value="completed">Završeno</option>
          <option value="pending">Na čekanju</option>
          <option value="rejected">Odbijeno</option>
          <option value="draft">Nacrt</option>
        </select>

        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Pretraži kompenzacije..."
            className="w-full px-4 py-2 pl-10 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        </div>
      </div>

      {/* Compensations List */}
      <div className="space-y-4">
        {filteredCompensations.map((comp) => {
          const status = statusConfig[comp.status]
          const StatusIcon = status.icon

          return (
            <div
              key={comp.id}
              className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                    <ArrowLeftRight className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-slate-800">{comp.id}</h3>
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}>
                        <StatusIcon className="w-3 h-3" />
                        {status.label}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500">
                      {new Date(comp.datum).toLocaleDateString('bs-BA')}
                    </p>
                  </div>
                </div>
                <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                  <Eye className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-4 mb-4">
                <div>
                  <p className="text-xs text-slate-500">Kupac (Potraživanje)</p>
                  <p className="font-medium text-slate-800">{comp.kupac}</p>
                  <p className="text-sm text-emerald-600">{formatCurrency(comp.iznosKupac)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Dobavljač (Obaveza)</p>
                  <p className="font-medium text-slate-800">{comp.dobavljac}</p>
                  <p className="text-sm text-red-600">{formatCurrency(comp.iznosDobavljac)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Razlika</p>
                  <p className={`text-lg font-bold ${comp.razlika >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {comp.razlika >= 0 ? '+' : ''}{formatCurrency(comp.razlika)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Napomena</p>
                  <p className="text-sm text-slate-600">{comp.napomena}</p>
                </div>
              </div>

              {comp.status === 'pending' && (
                <div className="pt-4 border-t border-slate-100 flex gap-3">
                  <button className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700">
                    Potvrdi
                  </button>
                  <button className="flex-1 px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50">
                    Odbij
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-blue-800">Šta je kompenzacija?</p>
          <p className="text-sm text-blue-700">
            Kompenzacija je način zatvaranja međusobnih potraživanja i obaveza između 
            kupaca i dobavljača bez novčanog toka. Razlika se plaća ili naplaćuje.
          </p>
        </div>
      </div>
    </div>
  )
}
