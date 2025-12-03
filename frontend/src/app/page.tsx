export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-8">
      <div className="max-w-4xl w-full bg-white rounded-3xl shadow-xl p-12">
        <div className="text-center space-y-6">
          {/* Logo/Header */}
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 text-white">
            <svg
              className="w-12 h-12"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>

          {/* Title */}
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">
              Flow Analytics
            </h1>
            <p className="text-lg text-slate-600">
              Analitički Sistem za Upravljanje Likvidnošću i Zalihama
            </p>
          </div>

          {/* Status */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-full text-sm font-medium">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>Sistem je operativan</span>
          </div>

          {/* Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
            <div className="p-6 bg-slate-50 rounded-2xl">
              <div className="text-3xl font-bold text-blue-600 mb-2">64+</div>
              <div className="text-sm text-slate-600">Benzinske Pumpe</div>
            </div>
            <div className="p-6 bg-slate-50 rounded-2xl">
              <div className="text-3xl font-bold text-blue-600 mb-2">24/7</div>
              <div className="text-sm text-slate-600">Praćenje</div>
            </div>
            <div className="p-6 bg-slate-50 rounded-2xl">
              <div className="text-3xl font-bold text-blue-600 mb-2">Real-time</div>
              <div className="text-sm text-slate-600">Analitika</div>
            </div>
          </div>

          {/* Features */}
          <div className="mt-8 pt-8 border-t border-slate-200">
            <h2 className="text-xl font-semibold text-slate-900 mb-4">
              Ključne Funkcionalnosti
            </h2>
            <div className="grid grid-cols-2 gap-3 text-left">
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                <span>Analiza Likvidnosti (CCC, DIO, DSO, DPO)</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                <span>Upravljanje Zalihama</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                <span>Kompenzacije & Barter Tracking</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                <span>Forecasting & Optimizacija</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                <span>Alerting Sistem</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                <span>Interaktivni Dashboardi</span>
              </div>
            </div>
          </div>

          {/* Next Steps */}
          <div className="mt-8 p-6 bg-blue-50 rounded-2xl text-left">
            <h3 className="text-sm font-semibold text-blue-900 mb-2">
              🚀 Setup u toku...
            </h3>
            <p className="text-sm text-blue-700">
              Sprint 0: Konfiguracija infrastrukture i baze podataka.
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
