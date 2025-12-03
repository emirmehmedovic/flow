import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Package, Fuel, ShoppingBag, Wrench, Plus, Search, Filter } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

async function getProducts() {
  return prisma.product.findMany({
    include: {
      _count: {
        select: {
          stationProducts: true,
          saleItems: true,
        },
      },
      stationProducts: {
        select: {
          nabavnaCijena: true,
          prodajnaCijena: true,
        },
        take: 1,
      },
    },
    orderBy: [{ kategorija: 'asc' }, { naziv: 'asc' }],
  })
}

const categoryConfig: Record<string, { label: string; icon: typeof Package; color: string; bg: string }> = {
  fuel: { label: 'Gorivo', icon: Fuel, color: 'text-amber-600', bg: 'bg-amber-50' },
  shop: { label: 'Shop', icon: ShoppingBag, color: 'text-blue-600', bg: 'bg-blue-50' },
  service: { label: 'Usluge', icon: Wrench, color: 'text-purple-600', bg: 'bg-purple-50' },
}

export default async function ProductsPage() {
  const session = await getServerSession(authOptions)
  const products = await getProducts()

  // Group by category
  const productsByCategory = products.reduce(
    (acc, product) => {
      const cat = product.kategorija
      if (!acc[cat]) acc[cat] = []
      acc[cat].push(product)
      return acc
    },
    {} as Record<string, typeof products>
  )

  const stats = {
    total: products.length,
    fuel: products.filter((p) => p.kategorija === 'fuel').length,
    shop: products.filter((p) => p.kategorija === 'shop').length,
    service: products.filter((p) => p.kategorija === 'service').length,
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Proizvodi</h1>
          <p className="text-slate-500 mt-1">
            Katalog svih proizvoda i usluga
          </p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors">
          <Plus className="w-4 h-4" />
          Novi Proizvod
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <p className="text-sm text-slate-500">Ukupno</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <Fuel className="w-4 h-4 text-amber-600" />
            <p className="text-sm text-slate-500">Gorivo</p>
          </div>
          <p className="text-2xl font-bold text-amber-600 mt-1">{stats.fuel}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-blue-600" />
            <p className="text-sm text-slate-500">Shop</p>
          </div>
          <p className="text-2xl font-bold text-blue-600 mt-1">{stats.shop}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <Wrench className="w-4 h-4 text-purple-600" />
            <p className="text-sm text-slate-500">Usluge</p>
          </div>
          <p className="text-2xl font-bold text-purple-600 mt-1">{stats.service}</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex items-center gap-4">
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Pretraži proizvode..."
            className="w-full rounded-xl bg-white border border-slate-200 py-2.5 pl-10 pr-4 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors">
          <Filter className="w-4 h-4" />
          Filter
        </button>
      </div>

      {/* Products by Category */}
      {Object.entries(productsByCategory).map(([category, categoryProducts]) => {
        const config = categoryConfig[category] || categoryConfig.shop
        const Icon = config.icon

        return (
          <div
            key={category}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl ${config.bg} flex items-center justify-center`}>
                <Icon className={`w-5 h-5 ${config.color}`} />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-800">
                  {config.label}
                </h2>
                <p className="text-sm text-slate-500">
                  {categoryProducts.length} proizvoda
                </p>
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
                      PDV
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Pumpe
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {categoryProducts.map((product) => (
                    <tr key={product.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                        {product.sifra}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                        {product.naziv}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        {product.jedinicaMjere}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-slate-700">
                        {product.pdvStopa}%
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-slate-700">
                        {product._count.stationProducts}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <span
                          className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full ${
                            product.aktivanProizvod
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {product.aktivanProizvod ? 'Aktivan' : 'Neaktivan'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      })}

      {/* Empty State */}
      {products.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">
            Nema proizvoda
          </h3>
          <p className="text-slate-500 mb-6">
            Dodajte prvi proizvod ili pokrenite seed skriptu.
          </p>
          <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors">
            <Plus className="w-4 h-4" />
            Dodaj Proizvod
          </button>
        </div>
      )}
    </div>
  )
}
