'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import {
  FileText,
  Download,
  Calendar,
  BarChart3,
  PieChart,
  TrendingUp,
  Package,
  DollarSign,
  Clock,
  ChevronRight,
  Loader2,
  CheckCircle,
} from 'lucide-react'
import { PDFReportGenerator, ExcelReportGenerator, downloadPDF } from '@/lib/report-generator'

const reportTypes = [
  {
    id: 'daily-sales',
    name: 'Dnevni Izvještaj Prodaje',
    description: 'Pregled dnevne prodaje po pumpama i proizvodima',
    icon: BarChart3,
    color: 'blue',
    frequency: 'Dnevno',
  },
  {
    id: 'monthly-summary',
    name: 'Mjesečni Sumarni Izvještaj',
    description: 'Kompletna analiza mjesečnog poslovanja',
    icon: Calendar,
    color: 'purple',
    frequency: 'Mjesečno',
  },
  {
    id: 'inventory-status',
    name: 'Status Zaliha',
    description: 'Trenutno stanje zaliha i upozorenja',
    icon: Package,
    color: 'amber',
    frequency: 'Real-time',
  },
  {
    id: 'profitability',
    name: 'Analiza Profitabilnosti',
    description: 'Marže po proizvodima i kategorijama',
    icon: TrendingUp,
    color: 'emerald',
    frequency: 'Sedmično',
  },
  {
    id: 'liquidity',
    name: 'Izvještaj Likvidnosti',
    description: 'CCC, DIO, DSO, DPO analiza',
    icon: DollarSign,
    color: 'blue',
    frequency: 'Mjesečno',
  },
  {
    id: 'category-breakdown',
    name: 'Analiza po Kategorijama',
    description: 'Gorivo vs Shop vs Usluge',
    icon: PieChart,
    color: 'pink',
    frequency: 'Sedmično',
  },
]

const recentReports = [
  { name: 'Dnevni Izvještaj - 03.12.2024', date: '03.12.2024 08:00', size: '245 KB', type: 'PDF' },
  { name: 'Mjesečni Sumarni - Novembar 2024', date: '01.12.2024 09:15', size: '1.2 MB', type: 'PDF' },
  { name: 'Status Zaliha - 02.12.2024', date: '02.12.2024 18:00', size: '156 KB', type: 'Excel' },
  { name: 'Analiza Profitabilnosti - Q4 2024', date: '30.11.2024 10:30', size: '890 KB', type: 'PDF' },
]

const colorClasses: Record<string, { bg: string; icon: string; border: string }> = {
  blue: { bg: 'bg-blue-50', icon: 'text-blue-600', border: 'border-blue-200' },
  purple: { bg: 'bg-purple-50', icon: 'text-purple-600', border: 'border-purple-200' },
  amber: { bg: 'bg-amber-50', icon: 'text-amber-600', border: 'border-amber-200' },
  emerald: { bg: 'bg-emerald-50', icon: 'text-emerald-600', border: 'border-emerald-200' },
  pink: { bg: 'bg-pink-50', icon: 'text-pink-600', border: 'border-pink-200' },
}

export default function ReportsPage() {
  const { data: session } = useSession()
  const [generating, setGenerating] = useState<string | null>(null)
  const [generated, setGenerated] = useState<string | null>(null)

  const handleGenerateReport = async (reportId: string) => {
    setGenerating(reportId)
    setGenerated(null)

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1500))

    try {
      const pdfGenerator = new PDFReportGenerator()
      const excelGenerator = new ExcelReportGenerator()

      switch (reportId) {
        case 'daily-sales': {
          const mockSalesData = [
            { datum: '2024-12-03', pumpa: 'Pumpa Sarajevo Centar', ukupno: 85000, cogs: 69700, marza: 18.0, transakcije: 245 },
            { datum: '2024-12-03', pumpa: 'Pumpa Zenica', ukupno: 62000, cogs: 50840, marza: 18.0, transakcije: 189 },
            { datum: '2024-12-03', pumpa: 'Pumpa Tuzla', ukupno: 58000, cogs: 47560, marza: 18.0, transakcije: 176 },
            { datum: '2024-12-03', pumpa: 'Pumpa Mostar', ukupno: 54000, cogs: 44280, marza: 18.0, transakcije: 165 },
            { datum: '2024-12-03', pumpa: 'Pumpa Banja Luka', ukupno: 51000, cogs: 41820, marza: 18.0, transakcije: 155 },
          ]
          const totals = { sales: 310000, cogs: 254200, margin: 18.0, transactions: 930 }
          const blob = pdfGenerator.generateDailySalesReport('03.12.2024', mockSalesData, totals)
          downloadPDF(blob, `dnevni_izvjestaj_${new Date().toISOString().split('T')[0]}.pdf`)
          break
        }
        case 'liquidity': {
          const kpiData = { dio: 32, dso: 28, dpo: 45, ccc: 15, obrtZaliha: 11.4, brutoMarza: 18.5 }
          const blob = pdfGenerator.generateKPIReport(kpiData, session?.user?.companyName || 'Flow Petrol d.o.o.')
          downloadPDF(blob, `likvidnost_${new Date().toISOString().split('T')[0]}.pdf`)
          break
        }
        case 'inventory-status': {
          const inventoryData = [
            { pumpa: 'Pumpa Sarajevo', proizvod: 'Euro Dizel', kolicina: 45000, vrijednost: 94500, status: 'Optimalno' },
            { pumpa: 'Pumpa Sarajevo', proizvod: 'BMB 95', kolicina: 32000, vrijednost: 67200, status: 'Optimalno' },
            { pumpa: 'Pumpa Zenica', proizvod: 'Euro Dizel', kolicina: 38000, vrijednost: 79800, status: 'Optimalno' },
            { pumpa: 'Pumpa Zenica', proizvod: 'BMB 98', kolicina: 5000, vrijednost: 11250, status: 'Nisko' },
            { pumpa: 'Pumpa Mostar', proizvod: 'AdBlue', kolicina: 12000, vrijednost: 9600, status: 'Visoko' },
          ]
          excelGenerator.generateInventoryExcel(inventoryData)
          break
        }
        default:
          // For other reports, generate a simple PDF
          const blob = pdfGenerator.generateStationsReport([
            { sifra: 'PS-001', naziv: 'Pumpa Sarajevo Centar', grad: 'Sarajevo', productsCount: 25, salesCount: 1250 },
            { sifra: 'PS-002', naziv: 'Pumpa Zenica', grad: 'Zenica', productsCount: 22, salesCount: 980 },
            { sifra: 'PS-003', naziv: 'Pumpa Tuzla', grad: 'Tuzla', productsCount: 20, salesCount: 890 },
          ])
          downloadPDF(blob, `izvjestaj_${reportId}_${new Date().toISOString().split('T')[0]}.pdf`)
      }

      setGenerated(reportId)
      setTimeout(() => setGenerated(null), 3000)
    } catch (error) {
      console.error('Error generating report:', error)
    } finally {
      setGenerating(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Izvještaji</h1>
          <p className="text-slate-500 mt-1">
            Generirajte i preuzmite izvještaje o poslovanju
          </p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors">
          <FileText className="w-4 h-4" />
          Novi Izvještaj
        </button>
      </div>

      {/* Report Types Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reportTypes.map((report) => {
          const colors = colorClasses[report.color]
          const isGenerating = generating === report.id
          const isGenerated = generated === report.id

          return (
            <div
              key={report.id}
              className={`bg-white rounded-2xl border ${colors.border} p-5 shadow-sm hover:shadow-md transition-all cursor-pointer group`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl ${colors.bg} flex items-center justify-center`}>
                  <report.icon className={`w-6 h-6 ${colors.icon}`} />
                </div>
                <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
                  {report.frequency}
                </span>
              </div>

              <h3 className="font-semibold text-slate-800 mb-1 group-hover:text-blue-600 transition-colors">
                {report.name}
              </h3>
              <p className="text-sm text-slate-500 mb-4">{report.description}</p>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <button
                  onClick={() => handleGenerateReport(report.id)}
                  disabled={isGenerating}
                  className="text-sm text-blue-600 font-medium hover:text-blue-700 disabled:opacity-50 flex items-center gap-2"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Generiranje...
                    </>
                  ) : isGenerated ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                      <span className="text-emerald-600">Preuzeto!</span>
                    </>
                  ) : (
                    'Generiši'
                  )}
                </button>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
              </div>
            </div>
          )
        })}
      </div>

      {/* Recent Reports */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-800">Nedavni Izvještaji</h3>
          <button className="text-sm text-blue-600 font-medium hover:text-blue-700">
            Vidi sve
          </button>
        </div>
        <div className="divide-y divide-slate-100">
          {recentReports.map((report, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-slate-600" />
                </div>
                <div>
                  <p className="font-medium text-slate-800">{report.name}</p>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Clock className="w-3 h-3" />
                    <span>{report.date}</span>
                    <span>•</span>
                    <span>{report.size}</span>
                    <span>•</span>
                    <span className="px-1.5 py-0.5 bg-slate-100 rounded">
                      {report.type}
                    </span>
                  </div>
                </div>
              </div>
              <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                <Download className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Scheduled Reports */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Zakazani Izvještaji</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              <span className="font-medium text-blue-800">Dnevni</span>
            </div>
            <p className="text-sm text-blue-700">
              Dnevni izvještaj prodaje šalje se svakog dana u 08:00
            </p>
          </div>

          <div className="p-4 bg-purple-50 border border-purple-200 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-5 h-5 text-purple-600" />
              <span className="font-medium text-purple-800">Sedmični</span>
            </div>
            <p className="text-sm text-purple-700">
              Sedmični sumarni izvještaj šalje se ponedjeljkom u 09:00
            </p>
          </div>

          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-5 h-5 text-emerald-600" />
              <span className="font-medium text-emerald-800">Mjesečni</span>
            </div>
            <p className="text-sm text-emerald-700">
              Mjesečni izvještaj generira se 1. u mjesecu
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
