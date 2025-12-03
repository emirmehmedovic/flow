'use client'

import { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import Breadcrumbs from './Breadcrumbs'
import { cn } from '@/lib/utils'

interface PageHeaderProps {
  title: string
  description?: string
  backHref?: string
  backLabel?: string
  showBreadcrumbs?: boolean
  actions?: ReactNode
  tabs?: ReactNode
  className?: string
}

export default function PageHeader({
  title,
  description,
  backHref,
  backLabel = 'Nazad',
  showBreadcrumbs = false,
  actions,
  tabs,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn('mb-6', className)}>
      {/* Breadcrumbs */}
      {showBreadcrumbs && <Breadcrumbs className="mb-4" />}

      {/* Back Link */}
      {backHref && (
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          {backLabel}
        </Link>
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          {description && (
            <p className="text-slate-500 mt-1">{description}</p>
          )}
        </div>
        {actions && <div className="flex items-center gap-3">{actions}</div>}
      </div>

      {/* Tabs */}
      {tabs && <div className="mt-6">{tabs}</div>}
    </div>
  )
}
