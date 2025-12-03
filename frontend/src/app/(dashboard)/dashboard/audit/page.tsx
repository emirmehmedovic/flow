'use client'

import { useState } from 'react'
import {
  History,
  Search,
  Filter,
  Download,
  User,
  Settings,
  Package,
  DollarSign,
  FileText,
  AlertTriangle,
  Eye,
  Edit,
  Trash2,
  Plus,
  LogIn,
  LogOut,
} from 'lucide-react'

// Mock audit log data
const auditLogs = [
  {
    id: '1',
    timestamp: '2024-12-03T14:32:15',
    user: 'Marko Marković',
    userRole: 'admin',
    action: 'update',
    entity: 'price',
    entityId: 'PROD-001',
    description: 'Ažurirana cijena: Euro Dizel 2.05 → 2.10 KM',
    ipAddress: '192.168.1.100',
    changes: { old: 2.05, new: 2.10 },
  },
  {
    id: '2',
    timestamp: '2024-12-03T14:28:00',
    user: 'Ana Anić',
    userRole: 'manager',
    action: 'create',
    entity: 'order',
    entityId: 'NAR-2024-005',
    description: 'Kreirana nova narudžba za INA Rafinerija',
    ipAddress: '192.168.1.101',
    changes: null,
  },
  {
    id: '3',
    timestamp: '2024-12-03T13:45:00',
    user: 'Sistem',
    userRole: 'system',
    action: 'alert',
    entity: 'inventory',
    entityId: 'INV-PS002-ED',
    description: 'Upozorenje: Niske zalihe Euro Dizel na Pumpa Zenica',
    ipAddress: null,
    changes: null,
  },
  {
    id: '4',
    timestamp: '2024-12-03T12:15:00',
    user: 'Marko Marković',
    userRole: 'admin',
    action: 'delete',
    entity: 'user',
    entityId: 'USR-005',
    description: 'Obrisan korisnik: test@test.com',
    ipAddress: '192.168.1.100',
    changes: null,
  },
  {
    id: '5',
    timestamp: '2024-12-03T11:30:00',
    user: 'Ana Anić',
    userRole: 'manager',
    action: 'login',
    entity: 'session',
    entityId: 'SES-12345',
    description: 'Uspješna prijava u sistem',
    ipAddress: '192.168.1.101',
    changes: null,
  },
  {
    id: '6',
    timestamp: '2024-12-03T10:00:00',
    user: 'Marko Marković',
    userRole: 'admin',
    action: 'update',
    entity: 'settings',
    entityId: 'SET-001',
    description: 'Ažurirane postavke notifikacija',
    ipAddress: '192.168.1.100',
    changes: { notifications: true },
  },
  {
    id: '7',
    timestamp: '2024-12-02T16:45:00',
    user: 'Sistem',
    userRole: 'system',
    action: 'create',
    entity: 'invoice',
    entityId: 'FAK-2024-010',
    description: 'Automatski generisana faktura za Petrol Trade d.o.o.',
    ipAddress: null,
    changes: null,
  },
]

const actionConfig: Record<string, { label: string; color: string; icon: typeof Edit }> = {
  create: { label: 'Kreiranje', color: 'bg-emerald-100 text-emerald-700', icon: Plus },
  update: { label: 'Ažuriranje', color: 'bg-blue-100 text-blue-700', icon: Edit },
  delete: { label: 'Brisanje', color: 'bg-red-100 text-red-700', icon: Trash2 },
  view: { label: 'Pregled', color: 'bg-slate-100 text-slate-700', icon: Eye },
  login: { label: 'Prijava', color: 'bg-purple-100 text-purple-700', icon: LogIn },
  logout: { label: 'Odjava', color: 'bg-purple-100 text-purple-700', icon: LogOut },
  alert: { label: 'Upozorenje', color: 'bg-amber-100 text-amber-700', icon: AlertTriangle },
}

const entityIcons: Record<string, typeof Package> = {
  price: DollarSign,
  order: Package,
  inventory: Package,
  user: User,
  session: User,
  settings: Settings,
  invoice: FileText,
}

export default function AuditLogPage() {
  const [actionFilter, setActionFilter] = useState('all')
  const [entityFilter, setEntityFilter] = useState('all')
  const [dateRange, setDateRange] = useState('today')

  const filteredLogs = auditLogs.filter((log) => {
    if (actionFilter !== 'all' && log.action !== actionFilter) return false
    if (entityFilter !== 'all' && log.entity !== entityFilter) return false
    return true
  })

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Audit Log</h1>
          <p className="text-slate-500 mt-1">Pregled svih aktivnosti u sistemu</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700">
          <Download className="w-4 h-4" />
          Export Log
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <History className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{auditLogs.length}</p>
          <p className="text-sm text-slate-500">Ukupno Zapisa</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <Plus className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-600">
            {auditLogs.filter((l) => l.action === 'create').length}
          </p>
          <p className="text-sm text-slate-500">Kreiranja</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <Edit className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-blue-600">
            {auditLogs.filter((l) => l.action === 'update').length}
          </p>
          <p className="text-sm text-slate-500">Ažuriranja</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
              <Trash2 className="w-5 h-5 text-red-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-red-600">
            {auditLogs.filter((l) => l.action === 'delete').length}
          </p>
          <p className="text-sm text-slate-500">Brisanja</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm"
        >
          <option value="all">Sve akcije</option>
          <option value="create">Kreiranje</option>
          <option value="update">Ažuriranje</option>
          <option value="delete">Brisanje</option>
          <option value="login">Prijava</option>
          <option value="alert">Upozorenja</option>
        </select>

        <select
          value={entityFilter}
          onChange={(e) => setEntityFilter(e.target.value)}
          className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm"
        >
          <option value="all">Svi entiteti</option>
          <option value="price">Cijene</option>
          <option value="order">Narudžbe</option>
          <option value="inventory">Zalihe</option>
          <option value="user">Korisnici</option>
          <option value="invoice">Fakture</option>
          <option value="settings">Postavke</option>
        </select>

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
            placeholder="Pretraži logove..."
            className="w-full px-4 py-2 pl-10 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        </div>
      </div>

      {/* Audit Log Timeline */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="divide-y divide-slate-100">
          {filteredLogs.map((log) => {
            const action = actionConfig[log.action] || actionConfig.view
            const ActionIcon = action.icon
            const EntityIcon = entityIcons[log.entity] || Package
            const date = new Date(log.timestamp)

            return (
              <div key={log.id} className="p-4 hover:bg-slate-50 transition-colors">
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${action.color}`}>
                    <ActionIcon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-slate-800">{log.description}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="flex items-center gap-1 text-xs text-slate-500">
                            <User className="w-3 h-3" />
                            {log.user}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${action.color}`}>
                            {action.label}
                          </span>
                          <span className="flex items-center gap-1 text-xs text-slate-400">
                            <EntityIcon className="w-3 h-3" />
                            {log.entityId}
                          </span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm text-slate-600">
                          {date.toLocaleTimeString('bs-BA', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                        <p className="text-xs text-slate-400">
                          {date.toLocaleDateString('bs-BA')}
                        </p>
                      </div>
                    </div>
                    {log.ipAddress && (
                      <p className="text-xs text-slate-400 mt-2">IP: {log.ipAddress}</p>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
