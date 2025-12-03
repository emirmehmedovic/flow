'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import {
  User,
  Building,
  Bell,
  Shield,
  Database,
  Palette,
  Globe,
  Save,
  Check,
} from 'lucide-react'

const tabs = [
  { id: 'profile', name: 'Profil', icon: User },
  { id: 'company', name: 'Kompanija', icon: Building },
  { id: 'notifications', name: 'Notifikacije', icon: Bell },
  { id: 'security', name: 'Sigurnost', icon: Shield },
  { id: 'integrations', name: 'Integracije', icon: Database },
]

export default function SettingsPage() {
  const { data: session } = useSession()
  const [activeTab, setActiveTab] = useState('profile')
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Postavke</h1>
        <p className="text-slate-500 mt-1">
          Upravljajte postavkama vašeg računa i sistema
        </p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar */}
        <div className="w-64 flex-shrink-0">
          <nav className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span className="font-medium">{tab.name}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1">
          {activeTab === 'profile' && (
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-800 mb-6">Profil Korisnika</h2>

              <div className="flex items-center gap-6 mb-8">
                <div className="w-20 h-20 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-700 text-2xl font-bold">
                  {session?.user?.name?.split(' ').map(n => n[0]).join('') || 'U'}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-800">
                    {session?.user?.name || 'Korisnik'}
                  </h3>
                  <p className="text-slate-500">{session?.user?.email}</p>
                  <p className="text-sm text-blue-600 mt-1">
                    {session?.user?.role === 'admin' ? 'Administrator' : 
                     session?.user?.role === 'manager' ? 'Menadžer' : 'Analitičar'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Ime
                  </label>
                  <input
                    type="text"
                    defaultValue={session?.user?.name?.split(' ')[0] || ''}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Prezime
                  </label>
                  <input
                    type="text"
                    defaultValue={session?.user?.name?.split(' ')[1] || ''}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    defaultValue={session?.user?.email || ''}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-100 flex justify-end">
                <button
                  onClick={handleSave}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
                >
                  {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                  {saved ? 'Sačuvano!' : 'Sačuvaj Promjene'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'company' && (
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-800 mb-6">Podaci o Kompaniji</h2>

              <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Naziv Kompanije
                  </label>
                  <input
                    type="text"
                    defaultValue={session?.user?.companyName || ''}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    PIB
                  </label>
                  <input
                    type="text"
                    defaultValue="4200000000000"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Telefon
                  </label>
                  <input
                    type="text"
                    defaultValue="+387 33 123 456"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Adresa
                  </label>
                  <input
                    type="text"
                    defaultValue="Maršala Tita 1, 71000 Sarajevo"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-100 flex justify-end">
                <button
                  onClick={handleSave}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
                >
                  {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                  {saved ? 'Sačuvano!' : 'Sačuvaj Promjene'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-800 mb-6">Postavke Notifikacija</h2>

              <div className="space-y-4">
                {[
                  { id: 'stockout', label: 'Stockout Alerti', desc: 'Obavijesti o nestanku zaliha', enabled: true },
                  { id: 'reorder', label: 'Reorder Point', desc: 'Obavijesti o potrebi narudžbe', enabled: true },
                  { id: 'margin', label: 'Pad Marže', desc: 'Obavijesti o padu profitabilnosti', enabled: true },
                  { id: 'daily', label: 'Dnevni Izvještaj', desc: 'Email sa dnevnim sumarom', enabled: false },
                  { id: 'weekly', label: 'Sedmični Izvještaj', desc: 'Email sa sedmičnim sumarom', enabled: true },
                ].map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-4 bg-slate-50 rounded-xl"
                  >
                    <div>
                      <p className="font-medium text-slate-800">{item.label}</p>
                      <p className="text-sm text-slate-500">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        defaultChecked={item.enabled}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-800 mb-6">Sigurnost</h2>

              <div className="space-y-6">
                <div>
                  <h3 className="font-medium text-slate-800 mb-4">Promjena Lozinke</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Trenutna Lozinka
                      </label>
                      <input
                        type="password"
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Nova Lozinka
                      </label>
                      <input
                        type="password"
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Potvrdi Novu Lozinku
                      </label>
                      <input
                        type="password"
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-100">
                  <h3 className="font-medium text-slate-800 mb-4">Sesije</h3>
                  <div className="p-4 bg-slate-50 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-slate-800">Trenutna Sesija</p>
                        <p className="text-sm text-slate-500">Chrome na macOS • Sarajevo, BiH</p>
                      </div>
                      <span className="text-xs px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full">
                        Aktivna
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-100 flex justify-end">
                <button
                  onClick={handleSave}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
                >
                  Ažuriraj Lozinku
                </button>
              </div>
            </div>
          )}

          {activeTab === 'integrations' && (
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-800 mb-6">Integracije</h2>

              <div className="space-y-4">
                <div className="p-4 border border-slate-200 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                        <Database className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">Python Analytics API</p>
                        <p className="text-sm text-slate-500">http://localhost:8000</p>
                      </div>
                    </div>
                    <span className="text-xs px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full">
                      Povezano
                    </span>
                  </div>
                </div>

                <div className="p-4 border border-slate-200 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                        <Globe className="w-6 h-6 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">Neon PostgreSQL</p>
                        <p className="text-sm text-slate-500">Cloud Database</p>
                      </div>
                    </div>
                    <span className="text-xs px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full">
                      Povezano
                    </span>
                  </div>
                </div>

                <div className="p-4 border border-dashed border-slate-300 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center">
                        <Palette className="w-6 h-6 text-slate-400" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">POS Integracija</p>
                        <p className="text-sm text-slate-500">Povezivanje sa POS sistemom</p>
                      </div>
                    </div>
                    <button className="text-sm text-blue-600 font-medium hover:text-blue-700">
                      Konfiguriši
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
