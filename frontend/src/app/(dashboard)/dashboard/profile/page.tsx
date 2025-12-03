'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import {
  User,
  Mail,
  Phone,
  Building,
  Shield,
  Camera,
  Save,
  Key,
  Bell,
  Globe,
  Clock,
} from 'lucide-react'

export default function ProfilePage() {
  const { data: session } = useSession()
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    ime: 'Marko',
    prezime: 'Marković',
    email: session?.user?.email || 'admin@flowpetrol.ba',
    telefon: '+387 61 123 456',
    pozicija: 'Administrator',
  })

  const handleSave = () => {
    // Save logic here
    setIsEditing(false)
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Moj Profil</h1>
        <p className="text-slate-500 mt-1">Upravljanje ličnim podacima i postavkama</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
            <div className="text-center">
              <div className="relative inline-block">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-3xl font-bold mx-auto">
                  {formData.ime[0]}{formData.prezime[0]}
                </div>
                <button className="absolute bottom-0 right-0 w-8 h-8 bg-white border border-slate-200 rounded-full flex items-center justify-center shadow-sm hover:bg-slate-50">
                  <Camera className="w-4 h-4 text-slate-600" />
                </button>
              </div>
              <h2 className="text-xl font-semibold text-slate-800 mt-4">
                {formData.ime} {formData.prezime}
              </h2>
              <p className="text-slate-500">{formData.pozicija}</p>
              <div className="flex items-center justify-center gap-2 mt-2">
                <Shield className="w-4 h-4 text-blue-600" />
                <span className="text-sm text-blue-600 font-medium">
                  {session?.user?.role || 'admin'}
                </span>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100 space-y-4">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-slate-400" />
                <span className="text-sm text-slate-600">{formData.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-slate-400" />
                <span className="text-sm text-slate-600">{formData.telefon}</span>
              </div>
              <div className="flex items-center gap-3">
                <Building className="w-5 h-5 text-slate-400" />
                <span className="text-sm text-slate-600">
                  {session?.user?.companyName || 'Flow Petrol d.o.o.'}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm mt-4">
            <h3 className="font-semibold text-slate-800 mb-4">Aktivnost</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Zadnja prijava</span>
                <span className="text-sm text-slate-800">Danas, 09:30</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Član od</span>
                <span className="text-sm text-slate-800">01.01.2024</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Akcija danas</span>
                <span className="text-sm text-slate-800">24</span>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Info */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-slate-800">Lični Podaci</h3>
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  Uredi
                </button>
              ) : (
                <button
                  onClick={handleSave}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
                >
                  <Save className="w-4 h-4" />
                  Sačuvaj
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Ime</label>
                <input
                  type="text"
                  value={formData.ime}
                  onChange={(e) => setFormData({ ...formData, ime: e.target.value })}
                  disabled={!isEditing}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm disabled:bg-slate-50 disabled:text-slate-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Prezime</label>
                <input
                  type="text"
                  value={formData.prezime}
                  onChange={(e) => setFormData({ ...formData, prezime: e.target.value })}
                  disabled={!isEditing}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm disabled:bg-slate-50 disabled:text-slate-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled={!isEditing}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm disabled:bg-slate-50 disabled:text-slate-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Telefon</label>
                <input
                  type="tel"
                  value={formData.telefon}
                  onChange={(e) => setFormData({ ...formData, telefon: e.target.value })}
                  disabled={!isEditing}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm disabled:bg-slate-50 disabled:text-slate-500"
                />
              </div>
            </div>
          </div>

          {/* Security */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-6">Sigurnost</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                    <Key className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">Lozinka</p>
                    <p className="text-sm text-slate-500">Zadnja promjena: prije 30 dana</p>
                  </div>
                </div>
                <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                  Promijeni
                </button>
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">Dvofaktorska autentifikacija</p>
                    <p className="text-sm text-slate-500">Dodatna zaštita vašeg računa</p>
                  </div>
                </div>
                <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700">
                  Aktiviraj
                </button>
              </div>
            </div>
          </div>

          {/* Preferences */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-6">Preferencije</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="font-medium text-slate-800">Email notifikacije</p>
                    <p className="text-sm text-slate-500">Primaj obavijesti na email</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" defaultChecked className="sr-only peer" />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Globe className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="font-medium text-slate-800">Jezik</p>
                    <p className="text-sm text-slate-500">Jezik interfejsa</p>
                  </div>
                </div>
                <select className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm">
                  <option>Bosanski</option>
                  <option>English</option>
                </select>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="font-medium text-slate-800">Vremenska zona</p>
                    <p className="text-sm text-slate-500">Lokalno vrijeme</p>
                  </div>
                </div>
                <select className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm">
                  <option>Europe/Sarajevo (UTC+1)</option>
                  <option>Europe/London (UTC+0)</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
