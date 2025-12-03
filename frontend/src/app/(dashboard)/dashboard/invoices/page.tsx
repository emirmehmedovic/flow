'use client'

import { useState } from 'react'
import {
  FileText,
  Plus,
  Search,
  Filter,
  Download,
  Eye,
  CheckCircle,
  Clock,
  XCircle,
  AlertTriangle,
  ChevronDown,
} from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

// Mock data
const invoices = [
  {
    id: '1',
    broj: 'FAK-2024-001',
    kupac: 'Petrol Trade d.o.o.',
    datum: '2024-12-01',
    dospijeceDatum: '2024-12-31',
    iznos: 15000,
    status: 'paid',
    tip: 'outgoing',
  },
  {
    id: '2',
    broj: 'FAK-2024-002',
    kupac: 'Transport Zenica d.o.o.',
    datum: '2024-12-02',
    dospijeceDatum: '2025-01-02',
    iznos: 8500,
    status: 'pending',
    tip: 'outgoing',
  },
  {
    id: '3',
    broj: 'UFA-2024-001',
    kupac: 'INA Rafinerija',
    datum: '2024-11-28',
    dospijeceDatum: '2024-12-28',
    iznos: 125000,
    status: 'pending',
    tip: 'incoming',
  },
  {
    id: '4',
    broj: 'FAK-2024-003',
    kupac: 'Gradski Prevoz Mostar',
    datum: '2024-11-25',
    dospijeceDatum: '2024-12-25',
    iznos: 22000,
    status: 'overdue',
    tip: 'outgoing',
  },
  {
    id: '5',
    broj: 'UFA-2024-002',
    kupac: 'Coca-Cola HBC',
    datum: '2024-11-20',
    dospijeceDatum: '2024-12-20',
    iznos: 15000,
    status: 'paid',
    tip: 'incoming',
  },
  {
    id: '6',
    broj: 'FAK-2024-004',
    kupac: 'Marko Marković',
    datum: '2024-12-03',
    dospijeceDatum: '2025-01-03',
    iznos: 2500,
    status: 'draft',
    tip: 'outgoing',
  },
]

const statusConfig: Record<string, { label: string; color: string; icon: typeof CheckCircle }> = {
  paid: { label: 'Plaćeno', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  pending: { label: 'Na čekanju', color: 'bg-amber-100 text-amber-700', icon: Clock },
  overdue: { label: 'Prekoračeno', color: 'bg-red-100 text-red-700', icon: AlertTriangle },
  draft: { label: 'Nacrt', color: 'bg-slate-100 text-slate-700', icon: FileText },
  cancelled: { label: 'Otkazano', color: 'bg-red-100 text-red-700', icon: XCircle },
}

export default function InvoicesPage() {
  const [filter, setFilter] = useState<'all' | 'outgoing' | 'incoming'>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const filteredInvoices = invoices.filter((inv) => {
    if (filter !== 'all' && inv.tip !== filter) return false
    if (statusFilter !== 'all' && inv.status !== statusFilter) return false
    return true
  })

  const totalOutgoing = invoices
    .filter((i) => i.tip === 'outgoing')
    .reduce((sum, i) => sum + i.iznos, 0)
  const totalIncoming = invoices
    .filter((i) => i.tip === 'incoming')
    .reduce((sum, i) => sum + i.iznos, 0)
  const totalPending = invoices
    .filter((i) => i.status === 'pending' || i.status === 'overdue')
    .reduce((sum, i) => sum + i.iznos, 0)

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Fakture</h1>
          <p className="text-slate-500 mt-1">
            Upravljanje ulaznim i izlaznim fakturama
          </p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors">
          <Plus className="w-4 h-4" />
          Nova Faktura
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{invoices.length}</p>
          <p className="text-sm text-slate-500">Ukupno Faktura</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-600">{formatCurrency(totalOutgoing / 1000)}K</p>
          <p className="text-sm text-slate-500">Izlazne (Potraživanja)</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
              <FileText className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-purple-600">{formatCurrency(totalIncoming / 1000)}K</p>
          <p className="text-sm text-slate-500">Ulazne (Obaveze)</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-amber-600">{formatCurrency(totalPending / 1000)}K</p>
          <p className="text-sm text-slate-500">Na Čekanju</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="flex bg-slate-100 rounded-xl p-1">
          {[
            { value: 'all', label: 'Sve' },
            { value: 'outgoing', label: 'Izlazne' },
            { value: 'incoming', label: 'Ulazne' },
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
          <option value="paid">Plaćeno</option>
          <option value="pending">Na čekanju</option>
          <option value="overdue">Prekoračeno</option>
          <option value="draft">Nacrt</option>
        </select>

        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Pretraži fakture..."
            className="w-full px-4 py-2 pl-10 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Broj
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Kupac/Dobavljač
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Datum
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Dospijeće
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">
                Iznos
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-slate-500 uppercase">
                Status
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">
                Akcije
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredInvoices.map((invoice) => {
              const status = statusConfig[invoice.status]
              const StatusIcon = status.icon
              const isOverdue = new Date(invoice.dospijeceDatum) < new Date() && invoice.status !== 'paid'

              return (
                <tr key={invoice.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        invoice.tip === 'outgoing' ? 'bg-emerald-100' : 'bg-purple-100'
                      }`}>
                        <FileText className={`w-5 h-5 ${
                          invoice.tip === 'outgoing' ? 'text-emerald-600' : 'text-purple-600'
                        }`} />
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{invoice.broj}</p>
                        <p className="text-xs text-slate-500">
                          {invoice.tip === 'outgoing' ? 'Izlazna' : 'Ulazna'}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-700">{invoice.kupac}</td>
                  <td className="px-6 py-4 text-slate-600">
                    {new Date(invoice.datum).toLocaleDateString('bs-BA')}
                  </td>
                  <td className="px-6 py-4">
                    <span className={isOverdue ? 'text-red-600 font-medium' : 'text-slate-600'}>
                      {new Date(invoice.dospijeceDatum).toLocaleDateString('bs-BA')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-semibold text-slate-800">
                    {formatCurrency(invoice.iznos)}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}>
                      <StatusIcon className="w-3 h-3" />
                      {status.label}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg">
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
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
