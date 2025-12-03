import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { MapPin, Package, Plus, Search, Filter } from 'lucide-react'

async function getStations(companyId: string) {
  return prisma.station.findMany({
    where: { companyId },
    include: {
      _count: {
        select: {
          products: true,
          sales: true,
        },
      },
    },
    orderBy: { naziv: 'asc' },
  })
}

export default async function StationsPage() {
  const session = await getServerSession(authOptions)
  const stations = await getStations(session!.user.companyId)

  const activeCount = stations.filter((s) => s.aktivna).length
  const inactiveCount = stations.length - activeCount

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pumpe</h1>
          <p className="text-slate-500 mt-1">
            Upravljajte benzinskim pumpama i prodajnim mjestima
          </p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors">
          <Plus className="w-4 h-4" />
          Nova Pumpa
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <p className="text-sm text-slate-500">Ukupno Pumpi</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stations.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <p className="text-sm text-slate-500">Aktivne</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{activeCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <p className="text-sm text-slate-500">Neaktivne</p>
          <p className="text-2xl font-bold text-slate-400 mt-1">{inactiveCount}</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex items-center gap-4">
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Pretraži pumpe..."
            className="w-full rounded-xl bg-white border border-slate-200 py-2.5 pl-10 pr-4 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors">
          <Filter className="w-4 h-4" />
          Filter
        </button>
      </div>

      {/* Stations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {stations.map((station) => (
          <Link
            key={station.id}
            href={`/dashboard/stations/${station.id}`}
            className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-all hover:border-blue-200"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">{station.naziv}</h3>
                  <p className="text-sm text-slate-500">{station.sifra}</p>
                </div>
              </div>
              <span
                className={`px-2.5 py-1 text-xs font-medium rounded-full ${
                  station.aktivna
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {station.aktivna ? 'Aktivna' : 'Neaktivna'}
              </span>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-slate-600">
                <MapPin className="w-4 h-4 text-slate-400" />
                <span>{station.adresa || 'Nema adrese'}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <span className="text-slate-400">Grad:</span>
                <span>{station.grad || 'N/A'}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <span className="text-slate-400">Region:</span>
                <span>{station.region || 'N/A'}</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-slate-400" />
                <span className="text-sm text-slate-600">
                  {station._count.products} proizvoda
                </span>
              </div>
              <span className="text-sm text-slate-400">
                {station._count.sales} transakcija
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Empty State */}
      {stations.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <MapPin className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">
            Nema pumpi
          </h3>
          <p className="text-slate-500 mb-6">
            Dodajte prvu pumpu ili pokrenite seed skriptu za test podatke.
          </p>
          <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors">
            <Plus className="w-4 h-4" />
            Dodaj Pumpu
          </button>
        </div>
      )}
    </div>
  )
}
