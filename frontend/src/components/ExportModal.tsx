'use client'

import { useState } from 'react'
import {
  X,
  Download,
  FileText,
  FileSpreadsheet,
  FileJson,
  Printer,
  Check,
} from 'lucide-react'
import { exportToCSV, exportToJSON, printTable, ExportOptions } from '@/lib/export'

interface ExportModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  options: ExportOptions
}

type ExportFormat = 'csv' | 'json' | 'print'

const formats = [
  { id: 'csv' as const, name: 'CSV', desc: 'Excel kompatibilan', icon: FileSpreadsheet },
  { id: 'json' as const, name: 'JSON', desc: 'Strukturirani podaci', icon: FileJson },
  { id: 'print' as const, name: 'Print', desc: 'Štampaj tabelu', icon: Printer },
]

export default function ExportModal({ isOpen, onClose, title, options }: ExportModalProps) {
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('csv')
  const [isExporting, setIsExporting] = useState(false)
  const [exported, setExported] = useState(false)

  if (!isOpen) return null

  const handleExport = async () => {
    setIsExporting(true)
    
    // Simulate small delay for UX
    await new Promise((resolve) => setTimeout(resolve, 500))
    
    switch (selectedFormat) {
      case 'csv':
        exportToCSV(options)
        break
      case 'json':
        exportToJSON(options)
        break
      case 'print':
        printTable({ ...options, title })
        break
    }
    
    setIsExporting(false)
    setExported(true)
    
    setTimeout(() => {
      setExported(false)
      onClose()
    }, 1500)
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="fixed inset-x-0 top-[20%] mx-auto max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <Download className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800">Export</h3>
                <p className="text-sm text-slate-500">{title}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            <p className="text-sm text-slate-600 mb-4">
              Odaberi format za export ({options.data.length} zapisa)
            </p>

            {/* Format Selection */}
            <div className="space-y-2">
              {formats.map((format) => (
                <button
                  key={format.id}
                  onClick={() => setSelectedFormat(format.id)}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                    selectedFormat === format.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    selectedFormat === format.id ? 'bg-blue-100' : 'bg-slate-100'
                  }`}>
                    <format.icon className={`w-5 h-5 ${
                      selectedFormat === format.id ? 'text-blue-600' : 'text-slate-500'
                    }`} />
                  </div>
                  <div className="flex-1 text-left">
                    <p className={`font-medium ${
                      selectedFormat === format.id ? 'text-blue-700' : 'text-slate-800'
                    }`}>
                      {format.name}
                    </p>
                    <p className="text-sm text-slate-500">{format.desc}</p>
                  </div>
                  {selectedFormat === format.id && (
                    <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-slate-600 hover:text-slate-800 font-medium"
            >
              Odustani
            </button>
            <button
              onClick={handleExport}
              disabled={isExporting || exported}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
                exported
                  ? 'bg-emerald-600 text-white'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              } disabled:opacity-50`}
            >
              {exported ? (
                <>
                  <Check className="w-4 h-4" />
                  Exportovano!
                </>
              ) : isExporting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Exportujem...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Export
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
