'use client'

import { useState } from 'react'
import {
  Truck,
  Plus,
  Search,
  Phone,
  Mail,
  MapPin,
  Package,
  DollarSign,
  Clock,
  Star,
  CheckCircle,
} from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

// Mock data
const suppliers = [
  {
    id: '1',
    naziv: 'INA Rafinerija',
    sifra: 'DOB-001',
    email: 'nabava@ina.hr',
    telefon: '+385 1 234 5678',
    adresa: 'Zagreb, Hrvatska',
    kategorija: 'fuel',
    rating: 4.8,
    totalOrders: 156,
    totalSpent: 2450000,
    pendingPayment: 125000,
    leadTimeDays: 3,
    aktivan: true,
  },
  {
    id: '2',
    naziv: 'NIS Petrol',
    sifra: 'DOB-002',
    email: 'supply@nis.rs',
    telefon: '+381 11 987 6543',
    adresa: 'Beograd, Srbija',
    kategorija: 'fuel',
    rating: 4.5,
    totalOrders: 89,
    totalSpent: 1850000,
    pendingPayment: 0,
    leadTimeDays: 5,
    aktivan: true,
  },
  {
    id: '3',
    naziv: 'Coca-Cola HBC',
    sifra: 'DOB-003',
    email: 'orders@cchbc.ba',
    telefon: '+387 33 456 789',
    adresa: 'Sarajevo, BiH',
    kategorija: 'shop',
    rating: 4.9,
    totalOrders: 245,
    totalSpent: 320000,
    pendingPayment: 15000,
    leadTimeDays: 2,
    aktivan: true,
  },
  {
    id: '4',
    naziv: 'Adriatic Oil',
    sifra: 'DOB-004',
    email: 'info@adriaticoil.ba',
    telefon: '+387 36 123 456',
    adresa: 'Mostar, BiH',
    kategorija: 'fuel',
    rating: 4.2,
    totalOrders: 45,
    totalSpent: 890000,
    pendingPayment: 45000,
    leadTimeDays: 4,
    aktivan: false,
  },
]

const categoryLabels: Record<string, { label: string; color: string }> = {
  fuel: { label: 'Gorivo', color: 'bg-blue-100 text-blue-700' },
  shop: { label: 'Shop', color: 'bg-purple-100 text-purple-700' },
  services: { label: 'Usluge', color: 'bg-emerald-100 text-emerald-700' },
}

export default function SuppliersPage() {
  const totalSpent = suppliers.reduce((sum, s) => sum + s.totalSpent, 0)
  const totalPending = suppliers.reduce((sum, s) => sum + s.pendingPayment, 0)
  const activeSuppliers = suppliers.filter((s) => s.aktivan).length

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dobavljači</h1>
          <p className="text-slate-500 mt-1">
            Upravljanje dobavljačima i narudžbama
          </p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors">
          <Plus className="w-4 h-4" />
          Novi Dobavljač
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <Truck className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{suppliers.length}</p>
          <p className="text-sm text-slate-500">Ukupno Dobavljača</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{activeSuppliers}</p>
          <p className="text-sm text-slate-500">Aktivni</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-purple-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{formatCurrency(totalSpent / 1000000)}M</p>
          <p className="text-sm text-slate-500">Ukupna Potrošnja</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-amber-600">{formatCurrency(totalPending / 1000)}K</p>
          <p className="text-sm text-slate-500">Neplaćeno</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <input
          type="text"
          placeholder="Pretraži dobavljače..."
          className="w-full px-4 py-3 pl-12 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
      </div>

      {/* Suppliers Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Dobavljač
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Kategorija
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                Kontakt
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">
                Narudžbe
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">
                Potrošnja
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-slate-500 uppercase">
                Rating
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-slate-500 uppercase">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {suppliers.map((supplier) => {
              const category = categoryLabels[supplier.kategorija] || { label: supplier.kategorija, color: 'bg-slate-100 text-slate-700' }
              return (
                <tr key={supplier.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                        <Truck className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{supplier.naziv}</p>
                        <p className="text-xs text-slate-500">{supplier.sifra}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${category.color}`}>
                      {category.label}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Mail className="w-3 h-3" />
                        {supplier.email}
                      </div>
                      <div className="flex items-center gap-2 text-slate-500">
                        <Phone className="w-3 h-3" />
                        {supplier.telefon}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <p className="font-medium text-slate-800">{supplier.totalOrders}</p>
                    <p className="text-xs text-slate-500">Lead: {supplier.leadTimeDays} dana</p>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <p className="font-medium text-slate-800">{formatCurrency(supplier.totalSpent / 1000)}K</p>
                    {supplier.pendingPayment > 0 && (
                      <p className="text-xs text-amber-600">
                        Neplaćeno: {formatCurrency(supplier.pendingPayment / 1000)}K
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                      <span className="font-medium text-slate-800">{supplier.rating}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    {supplier.aktivan ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-medium">
                        <CheckCircle className="w-3 h-3" />
                        Aktivan
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-medium">
                        Neaktivan
                      </span>
                    )}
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
