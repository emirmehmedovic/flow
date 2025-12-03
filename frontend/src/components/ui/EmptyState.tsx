'use client'

import { cn } from '@/lib/utils'
import { Package, Search, FileText, Users, AlertTriangle, Plus } from 'lucide-react'
import Button from './Button'

type EmptyStateType = 'default' | 'search' | 'error' | 'no-data'

interface EmptyStateProps {
  type?: EmptyStateType
  icon?: React.ReactNode
  title: string
  description?: string
  action?: {
    label: string
    onClick: () => void
    icon?: React.ReactNode
  }
  className?: string
}

const defaultIcons: Record<EmptyStateType, React.ReactNode> = {
  default: <Package className="w-12 h-12 text-slate-300" />,
  search: <Search className="w-12 h-12 text-slate-300" />,
  error: <AlertTriangle className="w-12 h-12 text-red-300" />,
  'no-data': <FileText className="w-12 h-12 text-slate-300" />,
}

export default function EmptyState({
  type = 'default',
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-12 px-4 text-center', className)}>
      <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
        {icon || defaultIcons[type]}
      </div>
      <h3 className="text-lg font-semibold text-slate-800 mb-2">{title}</h3>
      {description && (
        <p className="text-slate-500 max-w-sm mb-6">{description}</p>
      )}
      {action && (
        <Button onClick={action.onClick} leftIcon={action.icon || <Plus className="w-4 h-4" />}>
          {action.label}
        </Button>
      )}
    </div>
  )
}

// Pre-built empty states
export function NoResults({ onClear }: { onClear?: () => void }) {
  return (
    <EmptyState
      type="search"
      title="Nema rezultata"
      description="Pokušajte sa drugačijim pojmom za pretragu"
      action={onClear ? { label: 'Očisti pretragu', onClick: onClear } : undefined}
    />
  )
}

export function NoData({ onCreate }: { onCreate?: () => void }) {
  return (
    <EmptyState
      type="no-data"
      title="Nema podataka"
      description="Započnite dodavanjem prvog zapisa"
      action={onCreate ? { label: 'Dodaj novi', onClick: onCreate } : undefined}
    />
  )
}

export function ErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <EmptyState
      type="error"
      title="Greška pri učitavanju"
      description="Došlo je do greške. Pokušajte ponovo."
      action={onRetry ? { label: 'Pokušaj ponovo', onClick: onRetry } : undefined}
    />
  )
}
