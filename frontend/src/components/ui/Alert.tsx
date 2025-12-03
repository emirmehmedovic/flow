'use client'

import { ReactNode } from 'react'
import { AlertCircle, CheckCircle, AlertTriangle, Info, X } from 'lucide-react'
import { cn } from '@/lib/utils'

type AlertVariant = 'info' | 'success' | 'warning' | 'error'

interface AlertProps {
  variant?: AlertVariant
  title?: string
  children: ReactNode
  icon?: ReactNode
  onClose?: () => void
  className?: string
}

const variantConfig: Record<AlertVariant, { bg: string; border: string; text: string; icon: typeof Info }> = {
  info: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-800', icon: Info },
  success: { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-800', icon: CheckCircle },
  warning: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800', icon: AlertTriangle },
  error: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-800', icon: AlertCircle },
}

export default function Alert({
  variant = 'info',
  title,
  children,
  icon,
  onClose,
  className,
}: AlertProps) {
  const config = variantConfig[variant]
  const Icon = config.icon

  return (
    <div
      className={cn(
        'flex gap-3 p-4 rounded-xl border',
        config.bg,
        config.border,
        className
      )}
    >
      <div className={cn('flex-shrink-0', config.text)}>
        {icon || <Icon className="w-5 h-5" />}
      </div>
      <div className="flex-1 min-w-0">
        {title && (
          <h4 className={cn('font-medium mb-1', config.text)}>{title}</h4>
        )}
        <div className={cn('text-sm', config.text, 'opacity-90')}>{children}</div>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className={cn('flex-shrink-0 p-1 rounded-lg hover:bg-black/5', config.text)}
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  )
}

// Banner (full-width alert)
interface BannerProps {
  variant?: AlertVariant
  children: ReactNode
  action?: { label: string; onClick: () => void }
  onClose?: () => void
  className?: string
}

export function Banner({
  variant = 'info',
  children,
  action,
  onClose,
  className,
}: BannerProps) {
  const config = variantConfig[variant]
  const Icon = config.icon

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4 px-4 py-3',
        config.bg,
        className
      )}
    >
      <div className="flex items-center gap-3">
        <Icon className={cn('w-5 h-5', config.text)} />
        <span className={cn('text-sm', config.text)}>{children}</span>
      </div>
      <div className="flex items-center gap-2">
        {action && (
          <button
            onClick={action.onClick}
            className={cn(
              'text-sm font-medium underline underline-offset-2',
              config.text
            )}
          >
            {action.label}
          </button>
        )}
        {onClose && (
          <button
            onClick={onClose}
            className={cn('p-1 rounded-lg hover:bg-black/5', config.text)}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  )
}
