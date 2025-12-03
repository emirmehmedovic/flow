'use client'

import { useState, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import {
  Upload,
  FileSpreadsheet,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Loader2,
  Download,
  HelpCircle,
  ChevronRight,
} from 'lucide-react'

interface ImportResult {
  success: boolean
  imported: number
  errors: number
  warnings: string[]
}

const importTypes = [
  {
    id: 'sales',
    name: 'Prodaja',
    description: 'Import dnevnih transakcija prodaje',
    template: 'sales_template.csv',
    columns: ['datum', 'pumpa_sifra', 'proizvod_sifra', 'kolicina', 'cijena', 'nacin_placanja'],
  },
  {
    id: 'inventory',
    name: 'Zalihe',
    description: 'Import stanja zaliha po pumpama',
    template: 'inventory_template.csv',
    columns: ['datum', 'pumpa_sifra', 'proizvod_sifra', 'kolicina', 'nabavna_cijena'],
  },
  {
    id: 'products',
    name: 'Proizvodi',
    description: 'Import kataloga proizvoda',
    template: 'products_template.csv',
    columns: ['sifra', 'naziv', 'kategorija', 'jedinica_mjere', 'pdv_stopa'],
  },
  {
    id: 'prices',
    name: 'Cijene',
    description: 'Import cijena po pumpama',
    template: 'prices_template.csv',
    columns: ['pumpa_sifra', 'proizvod_sifra', 'nabavna_cijena', 'prodajna_cijena'],
  },
]

export default function ImportPage() {
  const { data: session } = useSession()
  const [selectedType, setSelectedType] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [importing, setImporting] = useState(false)
  const [result, setResult] = useState<ImportResult | null>(null)
  const [dragActive, setDragActive] = useState(false)

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0]
      if (droppedFile.name.endsWith('.csv') || droppedFile.name.endsWith('.xlsx')) {
        setFile(droppedFile)
        setResult(null)
      }
    }
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
      setResult(null)
    }
  }

  const handleImport = async () => {
    if (!file || !selectedType) return

    setImporting(true)
    setResult(null)

    // Simulate import process
    await new Promise((resolve) => setTimeout(resolve, 2500))

    // Mock result
    const mockResult: ImportResult = {
      success: true,
      imported: Math.floor(Math.random() * 500) + 100,
      errors: Math.floor(Math.random() * 5),
      warnings: [
        'Red 45: Proizvod "XYZ-123" nije pronađen, preskočen',
        'Red 128: Duplikat transakcije, preskočen',
      ],
    }

    setResult(mockResult)
    setImporting(false)
  }

  const downloadTemplate = (templateName: string) => {
    // Create sample CSV content
    const type = importTypes.find((t) => t.template === templateName)
    if (!type) return

    let content = type.columns.join(',') + '\n'

    // Add sample rows
    if (type.id === 'sales') {
      content += '2024-12-03,PS-001,DIZEL-01,150.5,2.10,card\n'
      content += '2024-12-03,PS-001,BMB95-01,80.0,2.25,cash\n'
    } else if (type.id === 'inventory') {
      content += '2024-12-03,PS-001,DIZEL-01,45000,1.85\n'
      content += '2024-12-03,PS-001,BMB95-01,32000,1.95\n'
    } else if (type.id === 'products') {
      content += 'DIZEL-01,Euro Dizel,fuel,L,17\n'
      content += 'BMB95-01,BMB 95,fuel,L,17\n'
    } else if (type.id === 'prices') {
      content += 'PS-001,DIZEL-01,1.85,2.10\n'
      content += 'PS-001,BMB95-01,1.95,2.25\n'
    }

    const blob = new Blob([content], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = templateName
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Import Podataka</h1>
        <p className="text-slate-500 mt-1">
          Uvezite podatke iz CSV ili Excel fajlova
        </p>
      </div>

      {/* Import Type Selection */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {importTypes.map((type) => (
          <button
            key={type.id}
            onClick={() => {
              setSelectedType(type.id)
              setFile(null)
              setResult(null)
            }}
            className={`p-4 rounded-2xl border-2 text-left transition-all ${
              selectedType === type.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <FileSpreadsheet
              className={`w-8 h-8 mb-2 ${
                selectedType === type.id ? 'text-blue-600' : 'text-slate-400'
              }`}
            />
            <h3 className={`font-semibold ${selectedType === type.id ? 'text-blue-700' : 'text-slate-800'}`}>
              {type.name}
            </h3>
            <p className="text-xs text-slate-500 mt-1">{type.description}</p>
          </button>
        ))}
      </div>

      {selectedType && (
        <>
          {/* Template Download */}
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <HelpCircle className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-blue-800">Potreban vam je template?</p>
                <p className="text-xs text-blue-600">
                  Preuzmite CSV template sa ispravnim kolonama
                </p>
              </div>
            </div>
            <button
              onClick={() => downloadTemplate(importTypes.find((t) => t.id === selectedType)?.template || '')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-blue-200 text-blue-700 rounded-xl text-sm font-medium hover:bg-blue-50"
            >
              <Download className="w-4 h-4" />
              Preuzmi Template
            </button>
          </div>

          {/* File Upload */}
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`bg-white rounded-2xl border-2 border-dashed p-8 text-center transition-all ${
              dragActive
                ? 'border-blue-500 bg-blue-50'
                : file
                ? 'border-emerald-300 bg-emerald-50'
                : 'border-slate-300'
            }`}
          >
            {file ? (
              <div className="flex flex-col items-center">
                <CheckCircle className="w-12 h-12 text-emerald-500 mb-3" />
                <p className="font-medium text-slate-800">{file.name}</p>
                <p className="text-sm text-slate-500">
                  {(file.size / 1024).toFixed(1)} KB
                </p>
                <button
                  onClick={() => setFile(null)}
                  className="mt-3 text-sm text-red-600 hover:text-red-700"
                >
                  Ukloni fajl
                </button>
              </div>
            ) : (
              <>
                <Upload className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                <p className="font-medium text-slate-800 mb-1">
                  Prevucite fajl ovdje ili kliknite za odabir
                </p>
                <p className="text-sm text-slate-500 mb-4">
                  Podržani formati: CSV, XLSX
                </p>
                <input
                  type="file"
                  accept=".csv,.xlsx"
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 cursor-pointer"
                >
                  Odaberi Fajl
                </label>
              </>
            )}
          </div>

          {/* Expected Columns */}
          <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
            <h3 className="font-medium text-slate-800 mb-3">Očekivane Kolone</h3>
            <div className="flex flex-wrap gap-2">
              {importTypes
                .find((t) => t.id === selectedType)
                ?.columns.map((col) => (
                  <span
                    key={col}
                    className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm"
                  >
                    {col}
                  </span>
                ))}
            </div>
          </div>

          {/* Import Button */}
          {file && (
            <button
              onClick={handleImport}
              disabled={importing}
              className="w-full py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {importing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Uvoz u toku...
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5" />
                  Pokreni Import
                </>
              )}
            </button>
          )}

          {/* Result */}
          {result && (
            <div
              className={`rounded-2xl border p-6 ${
                result.success
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="flex items-center gap-3 mb-4">
                {result.success ? (
                  <CheckCircle className="w-8 h-8 text-emerald-600" />
                ) : (
                  <XCircle className="w-8 h-8 text-red-600" />
                )}
                <div>
                  <h3 className={`font-semibold ${result.success ? 'text-emerald-800' : 'text-red-800'}`}>
                    {result.success ? 'Import Uspješan!' : 'Import Neuspješan'}
                  </h3>
                  <p className={`text-sm ${result.success ? 'text-emerald-600' : 'text-red-600'}`}>
                    Uvezeno {result.imported} zapisa, {result.errors} grešaka
                  </p>
                </div>
              </div>

              {result.warnings.length > 0 && (
                <div className="mt-4 pt-4 border-t border-emerald-200">
                  <h4 className="text-sm font-medium text-amber-700 mb-2 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    Upozorenja ({result.warnings.length})
                  </h4>
                  <ul className="space-y-1">
                    {result.warnings.map((warning, idx) => (
                      <li key={idx} className="text-sm text-amber-600">
                        • {warning}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Help Section */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Upute za Import</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm flex-shrink-0">
              1
            </div>
            <div>
              <p className="font-medium text-slate-800">Odaberite tip podataka</p>
              <p className="text-sm text-slate-500">
                Izaberite koju vrstu podataka želite uvesti
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm flex-shrink-0">
              2
            </div>
            <div>
              <p className="font-medium text-slate-800">Preuzmite template</p>
              <p className="text-sm text-slate-500">
                Koristite naš template za ispravan format
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm flex-shrink-0">
              3
            </div>
            <div>
              <p className="font-medium text-slate-800">Pripremite podatke</p>
              <p className="text-sm text-slate-500">
                Popunite template sa vašim podacima
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm flex-shrink-0">
              4
            </div>
            <div>
              <p className="font-medium text-slate-800">Pokrenite import</p>
              <p className="text-sm text-slate-500">
                Uploadujte fajl i pokrenite proces uvoza
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
