import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import {
  MapPin,
  Package,
  TrendingUp,
  ArrowLeft,
  Edit,
  MoreVertical,
  Fuel,
  Clock,
  Users,
  CreditCard,
  Droplets,
  AlertTriangle,
  Phone,
  Mail,
} from 'lucide-react'
import { formatCurrency, calculateMargin } from '@/lib/utils'

async function getStation(id: string, companyId: string) {
  return prisma.station.findFirst({
    where: { id, companyId },
    include: {
      products: {
        include: {
          product: true,
        },
        where: {
          aktivanNaPumpi: true,
        },
        orderBy: {
          product: {
            kategorija: 'asc',
          },
        },
      },
      _count: {
        select: {
          sales: true,
          inventorySnapshots: true,
        },
      },
    },
  })
}

export default async function StationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  const station = await getStation(id, session!.user.companyId)

  if (!station) {
    notFound()
  }

  // Group products by category
  const productsByCategory = station.products.reduce(
    (acc, sp) => {
      const cat = sp.product.kategorija
      if (!acc[cat]) acc[cat] = []
      acc[cat].push(sp)
      return acc
    },
    {} as Record<string, typeof station.products>
  )

  const categoryLabels: Record<string, string> = {
    fuel: 'Gorivo',
    shop: 'Shop',
    service: 'Usluge',
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link
        href="/dashboard/stations"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700"
      >
        <ArrowLeft className="w-4 h-4" />
        Nazad na pumpe
      </Link>

      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center">
              <MapPin className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-slate-900">
                  {station.naziv}
                </h1>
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
              <p className="text-slate-500 mt-1">
                {station.sifra} • {station.grad}, {station.region}
              </p>
              {station.adresa && (
                <p className="text-sm text-slate-400 mt-1">{station.adresa}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-medium hover:bg-slate-200 transition-colors">
              <Edit className="w-4 h-4" />
              Uredi
            </button>
            <button className="p-2 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-colors">
              <MoreVertical className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-100">
          <div>
            <p className="text-sm text-slate-500">Proizvodi</p>
            <p className="text-xl font-bold text-slate-900 mt-1">
              {station.products.length}
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Transakcije</p>
            <p className="text-xl font-bold text-slate-900 mt-1">
              {station._count.sales}
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Inventure</p>
            <p className="text-xl font-bold text-slate-900 mt-1">
              {station._count.inventorySnapshots}
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Status</p>
            <p className="text-xl font-bold text-emerald-600 mt-1">OK</p>
          </div>
        </div>
      </div>

      {/* Products by Category */}
      <div className="space-y-6">
        {Object.entries(productsByCategory).map(([category, products]) => (
          <div
            key={category}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    category === 'fuel'
                      ? 'bg-amber-50'
                      : category === 'shop'
                        ? 'bg-blue-50'
                        : 'bg-purple-50'
                  }`}
                >
                  {category === 'fuel' ? (
                    <TrendingUp
                      className={`w-5 h-5 ${
                        category === 'fuel'
                          ? 'text-amber-600'
                          : category === 'shop'
                            ? 'text-blue-600'
                            : 'text-purple-600'
                      }`}
                    />
                  ) : (
                    <Package
                      className={`w-5 h-5 ${
                        category === 'shop' ? 'text-blue-600' : 'text-purple-600'
                      }`}
                    />
                  )}
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-800">
                    {categoryLabels[category] || category}
                  </h2>
                  <p className="text-sm text-slate-500">
                    {products.length} proizvoda
                  </p>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Šifra
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Naziv
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Jedinica
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Nabavna
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Prodajna
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Marža
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((sp) => {
                    const margin = calculateMargin(
                      sp.nabavnaCijena,
                      sp.prodajnaCijena
                    )
                    return (
                      <tr key={sp.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                          {sp.product.sifra}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                          {sp.product.naziv}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                          {sp.product.jedinicaMjere}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-slate-700">
                          {formatCurrency(sp.nabavnaCijena)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-slate-900">
                          {formatCurrency(sp.prodajnaCijena)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right">
                          <span
                            className={`font-medium ${
                              margin > 30
                                ? 'text-emerald-600'
                                : margin > 15
                                  ? 'text-amber-600'
                                  : 'text-red-600'
                            }`}
                          >
                            {margin.toFixed(1)}%
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {station.products.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">
            Nema proizvoda
          </h3>
          <p className="text-slate-500">
            Ova pumpa nema dodijeljenih proizvoda.
          </p>
        </div>
      )}
    </div>
  )
}
