'use client'

import {
  Users,
  UserPlus,
  Search,
  Building,
  Phone,
  Mail,
  MapPin,
  TrendingUp,
  DollarSign,
  Clock,
} from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

// Mock data
const customers = [
  {
    id: '1',
    naziv: 'Petrol Trade d.o.o.',
    sifra: 'KUP-001',
    tip: 'company',
    email: 'info@petroltrade.ba',
    telefon: '+387 33 123 456',
    adresa: 'Maršala Tita 10, Sarajevo',
    pib: '4200000000001',
    totalRevenue: 125000,
    pendingAmount: 15000,
    invoiceCount: 24,
  },
  {
    id: '2',
    naziv: 'Transport Zenica d.o.o.',
    sifra: 'KUP-002',
    tip: 'company',
    email: 'transport@zenica.ba',
    telefon: '+387 32 456 789',
    adresa: 'Industrijska 5, Zenica',
    pib: '4200000000002',
    totalRevenue: 89000,
    pendingAmount: 8500,
    invoiceCount: 18,
  },
  {
    id: '3',
    naziv: 'Marko Marković',
    sifra: 'KUP-003',
    tip: 'individual',
    email: 'marko@email.com',
    telefon: '+387 61 234 567',
    adresa: 'Titova 25, Tuzla',
    pib: null,
    totalRevenue: 12500,
    pendingAmount: 0,
    invoiceCount: 8,
  },
  {
    id: '4',
    naziv: 'Gradski Prevoz Mostar',
    sifra: 'KUP-004',
    tip: 'company',
    email: 'prevoz@mostar.ba',
    telefon: '+387 36 789 012',
    adresa: 'Bulevar 15, Mostar',
    pib: '4200000000004',
    totalRevenue: 156000,
    pendingAmount: 22000,
    invoiceCount: 32,
  },
]

export default function CustomersPage() {

  const totalRevenue = customers.reduce((sum, c) => sum + c.totalRevenue, 0)
  const totalPending = customers.reduce((sum, c) => sum + c.pendingAmount, 0)

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kupci</h1>
          <p className="text-slate-500 mt-1">
            Upravljanje kupcima i fakturama
          </p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors">
          <UserPlus className="w-4 h-4" />
          Novi Kupac
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{customers.length}</p>
          <p className="text-sm text-slate-500">Ukupno Kupaca</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{formatCurrency(totalRevenue / 1000)}K</p>
          <p className="text-sm text-slate-500">Ukupni Prihod</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-amber-600">{formatCurrency(totalPending / 1000)}K</p>
          <p className="text-sm text-slate-500">Nenaplaćeno</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {customers.length > 0 ? formatCurrency(totalRevenue / customers.length / 1000) : 0}K
          </p>
          <p className="text-sm text-slate-500">Prosječno po Kupcu</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <input
          type="text"
          placeholder="Pretraži kupce..."
          className="w-full px-4 py-3 pl-12 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
      </div>

      {/* Customers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {customers.map((customer) => (
          <div
            key={customer.id}
            className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-all"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
                  {customer.naziv.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">{customer.naziv}</h3>
                  <p className="text-xs text-slate-500">{customer.sifra}</p>
                </div>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                customer.tip === 'company' 
                  ? 'bg-purple-100 text-purple-700' 
                  : 'bg-blue-100 text-blue-700'
              }`}>
                {customer.tip === 'company' ? 'Firma' : 'Fizičko lice'}
              </span>
            </div>

            <div className="space-y-2 text-sm text-slate-600 mb-4">
              {customer.email && (
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-slate-400" />
                  {customer.email}
                </div>
              )}
              {customer.telefon && (
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-400" />
                  {customer.telefon}
                </div>
              )}
              {customer.adresa && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  {customer.adresa}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-500">Ukupni Prihod</p>
                <p className="font-semibold text-slate-800">{formatCurrency(customer.totalRevenue)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Nenaplaćeno</p>
                <p className={`font-semibold ${customer.pendingAmount > 0 ? 'text-amber-600' : 'text-slate-800'}`}>
                  {formatCurrency(customer.pendingAmount)}
                </p>
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <button className="flex-1 px-3 py-2 bg-slate-100 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-200">
                Detalji
              </button>
              <button className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700">
                Nova Faktura
              </button>
            </div>
          </div>
        ))}

        {customers.length === 0 && (
          <div className="col-span-full text-center py-12">
            <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-800 mb-2">Nema kupaca</h3>
            <p className="text-slate-500 mb-4">Dodajte prvog kupca da biste počeli.</p>
            <button className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700">
              <UserPlus className="w-4 h-4" />
              Dodaj Kupca
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
