import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import {
  AlertTriangle,
  Bell,
  CheckCircle,
  XCircle,
  Package,
  TrendingDown,
  Clock,
  Filter,
  Settings,
  ChevronRight,
} from 'lucide-react'

// Mock alerts data
const alerts = [
  {
    id: '1',
    type: 'stockout',
    severity: 'critical',
    title: 'Stockout: BMB 98 Premium',
    message: 'Pumpa Sarajevo Centar - zalihe ispod kritičnog nivoa',
    station: 'Pumpa Sarajevo Centar',
    product: 'BMB 98 Premium',
    timestamp: '2024-12-03T19:30:00',
    read: false,
  },
  {
    id: '2',
    type: 'low_stock',
    severity: 'warning',
    title: 'Niske zalihe: Euro Dizel',
    message: 'Pumpa Zenica - preostalo 5 dana zaliha',
    station: 'Pumpa Zenica',
    product: 'Euro Dizel',
    timestamp: '2024-12-03T18:15:00',
    read: false,
  },
  {
    id: '3',
    type: 'overstock',
    severity: 'info',
    title: 'Prekomjerne zalihe: AdBlue',
    message: 'Pumpa Mostar - zalihe iznad maksimuma (45 dana)',
    station: 'Pumpa Mostar',
    product: 'AdBlue',
    timestamp: '2024-12-03T16:00:00',
    read: true,
  },
  {
    id: '4',
    type: 'margin_drop',
    severity: 'warning',
    title: 'Pad marže: Shop kategorija',
    message: 'Marža pala za 3.2% u odnosu na prošli mjesec',
    station: 'Sve pumpe',
    product: 'Shop kategorija',
    timestamp: '2024-12-03T14:30:00',
    read: true,
  },
  {
    id: '5',
    type: 'reorder',
    severity: 'info',
    title: 'Reorder Point: Coca-Cola 0.5L',
    message: 'Pumpa Tuzla - vrijeme za novu narudžbu',
    station: 'Pumpa Tuzla',
    product: 'Coca-Cola 0.5L',
    timestamp: '2024-12-03T12:00:00',
    read: true,
  },
]

const alertConfig = {
  stockout: {
    icon: XCircle,
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    iconColor: 'text-red-600',
    textColor: 'text-red-800',
  },
  low_stock: {
    icon: TrendingDown,
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    iconColor: 'text-amber-600',
    textColor: 'text-amber-800',
  },
  overstock: {
    icon: Package,
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    iconColor: 'text-blue-600',
    textColor: 'text-blue-800',
  },
  margin_drop: {
    icon: TrendingDown,
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-200',
    iconColor: 'text-orange-600',
    textColor: 'text-orange-800',
  },
  reorder: {
    icon: Clock,
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
    iconColor: 'text-purple-600',
    textColor: 'text-purple-800',
  },
}

const severityBadge = {
  critical: { bg: 'bg-red-100', text: 'text-red-700', label: 'Kritično' },
  warning: { bg: 'bg-amber-100', text: 'text-amber-700', label: 'Upozorenje' },
  info: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Info' },
}

function formatTime(timestamp: string): string {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const hours = Math.floor(diff / (1000 * 60 * 60))

  if (hours < 1) return 'Upravo sada'
  if (hours < 24) return `Prije ${hours}h`
  return date.toLocaleDateString('bs-BA')
}

export default async function AlertsPage() {
  const session = await getServerSession(authOptions)

  const unreadCount = alerts.filter((a) => !a.read).length
  const criticalCount = alerts.filter((a) => a.severity === 'critical').length
  const warningCount = alerts.filter((a) => a.severity === 'warning').length

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Alerti</h1>
          <p className="text-slate-500 mt-1">
            Upozorenja i notifikacije sistema
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors">
            <Filter className="w-4 h-4" />
            Filter
          </button>
          <button className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors">
            <Settings className="w-4 h-4" />
            Postavke
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
              <Bell className="w-5 h-5 text-slate-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{alerts.length}</p>
              <p className="text-sm text-slate-500">Ukupno</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">{unreadCount}</p>
              <p className="text-sm text-slate-500">Nepročitano</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
              <XCircle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600">{criticalCount}</p>
              <p className="text-sm text-slate-500">Kritično</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-amber-600">{warningCount}</p>
              <p className="text-sm text-slate-500">Upozorenja</p>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts List */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-800">Svi Alerti</h3>
          <button className="text-sm text-blue-600 font-medium hover:text-blue-700">
            Označi sve kao pročitano
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {alerts.map((alert) => {
            const config = alertConfig[alert.type as keyof typeof alertConfig]
            const severity = severityBadge[alert.severity as keyof typeof severityBadge]
            const AlertIcon = config.icon

            return (
              <div
                key={alert.id}
                className={`flex items-start gap-4 px-6 py-4 hover:bg-slate-50 transition-colors ${!alert.read ? 'bg-blue-50/30' : ''}`}
              >
                <div className={`w-10 h-10 rounded-xl ${config.bgColor} flex items-center justify-center flex-shrink-0`}>
                  <AlertIcon className={`w-5 h-5 ${config.iconColor}`} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className={`font-medium ${config.textColor}`}>
                      {alert.title}
                    </h4>
                    {!alert.read && (
                      <span className="w-2 h-2 bg-blue-600 rounded-full" />
                    )}
                  </div>
                  <p className="text-sm text-slate-600 mb-2">{alert.message}</p>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className={`px-2 py-0.5 rounded-full ${severity.bg} ${severity.text}`}>
                      {severity.label}
                    </span>
                    <span>{alert.station}</span>
                    <span>•</span>
                    <span>{formatTime(alert.timestamp)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50">
                    Riješi
                  </button>
                  <button className="p-1.5 text-slate-400 hover:text-slate-600">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Alert Rules */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Pravila Alerta</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-slate-50 rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-slate-800">Stockout Alert</span>
              <span className="text-xs px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full">
                Aktivno
              </span>
            </div>
            <p className="text-sm text-slate-600">
              Obavijesti kada zalihe padnu ispod minimalnog nivoa
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-slate-800">Reorder Point</span>
              <span className="text-xs px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full">
                Aktivno
              </span>
            </div>
            <p className="text-sm text-slate-600">
              Obavijesti kada je vrijeme za novu narudžbu
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-slate-800">Margin Drop</span>
              <span className="text-xs px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full">
                Aktivno
              </span>
            </div>
            <p className="text-sm text-slate-600">
              Obavijesti kada marža padne za više od 3%
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-slate-800">Overstock</span>
              <span className="text-xs px-2 py-1 bg-slate-200 text-slate-600 rounded-full">
                Neaktivno
              </span>
            </div>
            <p className="text-sm text-slate-600">
              Obavijesti kada zalihe pređu maksimalni nivo
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
