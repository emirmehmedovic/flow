'use client'

import { useState } from 'react'
import {
  CheckSquare,
  Square,
  Trash2,
  Download,
  Tag,
  MoreHorizontal,
  X,
} from 'lucide-react'

interface BulkActionsProps {
  selectedCount: number
  totalCount: number
  onSelectAll: () => void
  onDeselectAll: () => void
  onDelete?: () => void
  onExport?: () => void
  onTag?: () => void
  customActions?: Array<{
    label: string
    icon: typeof Download
    onClick: () => void
    variant?: 'default' | 'danger'
  }>
}

export default function BulkActions({
  selectedCount,
  totalCount,
  onSelectAll,
  onDeselectAll,
  onDelete,
  onExport,
  onTag,
  customActions,
}: BulkActionsProps) {
  const [showMore, setShowMore] = useState(false)

  if (selectedCount === 0) return null

  const allSelected = selectedCount === totalCount

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
      <div className="bg-slate-900 text-white rounded-2xl shadow-2xl px-4 py-3 flex items-center gap-4">
        {/* Selection Info */}
        <div className="flex items-center gap-3">
          <button
            onClick={allSelected ? onDeselectAll : onSelectAll}
            className="p-1.5 hover:bg-slate-800 rounded-lg transition-colors"
          >
            {allSelected ? (
              <CheckSquare className="w-5 h-5 text-blue-400" />
            ) : (
              <Square className="w-5 h-5" />
            )}
          </button>
          <span className="text-sm font-medium">
            {selectedCount} od {totalCount} odabrano
          </span>
        </div>

        <div className="w-px h-6 bg-slate-700" />

        {/* Actions */}
        <div className="flex items-center gap-2">
          {onExport && (
            <button
              onClick={onExport}
              className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm font-medium transition-colors"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          )}

          {onTag && (
            <button
              onClick={onTag}
              className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm font-medium transition-colors"
            >
              <Tag className="w-4 h-4" />
              Tag
            </button>
          )}

          {customActions?.map((action, idx) => (
            <button
              key={idx}
              onClick={action.onClick}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                action.variant === 'danger'
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-slate-800 hover:bg-slate-700'
              }`}
            >
              <action.icon className="w-4 h-4" />
              {action.label}
            </button>
          ))}

          {onDelete && (
            <button
              onClick={onDelete}
              className="inline-flex items-center gap-2 px-3 py-1.5 bg-red-600 hover:bg-red-700 rounded-lg text-sm font-medium transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Obriši
            </button>
          )}
        </div>

        <div className="w-px h-6 bg-slate-700" />

        {/* Close */}
        <button
          onClick={onDeselectAll}
          className="p-1.5 hover:bg-slate-800 rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  )
}
