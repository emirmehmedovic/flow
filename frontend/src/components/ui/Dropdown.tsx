'use client'

import { useState, useRef, useEffect, ReactNode } from 'react'
import { ChevronDown, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface DropdownItem {
  id: string
  label: string
  icon?: ReactNode
  disabled?: boolean
  danger?: boolean
  divider?: boolean
}

interface DropdownProps {
  trigger: ReactNode
  items: DropdownItem[]
  onSelect: (id: string) => void
  selected?: string
  align?: 'left' | 'right'
  className?: string
}

export default function Dropdown({
  trigger,
  items,
  onSelect,
  selected,
  align = 'left',
  className,
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className={cn('relative inline-block', className)} ref={dropdownRef}>
      <div onClick={() => setIsOpen(!isOpen)}>{trigger}</div>

      {isOpen && (
        <div
          className={cn(
            'absolute z-50 mt-2 min-w-[180px] bg-white rounded-xl shadow-lg border border-slate-100 py-1 overflow-hidden',
            align === 'right' ? 'right-0' : 'left-0'
          )}
        >
          {items.map((item) =>
            item.divider ? (
              <div key={item.id} className="my-1 border-t border-slate-100" />
            ) : (
              <button
                key={item.id}
                onClick={() => {
                  if (!item.disabled) {
                    onSelect(item.id)
                    setIsOpen(false)
                  }
                }}
                disabled={item.disabled}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-2 text-sm text-left transition-colors',
                  item.disabled
                    ? 'text-slate-400 cursor-not-allowed'
                    : item.danger
                    ? 'text-red-600 hover:bg-red-50'
                    : 'text-slate-700 hover:bg-slate-50'
                )}
              >
                {item.icon && <span className="w-4 h-4">{item.icon}</span>}
                <span className="flex-1">{item.label}</span>
                {selected === item.id && <Check className="w-4 h-4 text-blue-600" />}
              </button>
            )
          )}
        </div>
      )}
    </div>
  )
}

// Simple Dropdown Button
interface DropdownButtonProps {
  label: string
  items: DropdownItem[]
  onSelect: (id: string) => void
  selected?: string
  variant?: 'primary' | 'secondary' | 'outline'
  size?: 'sm' | 'md'
}

export function DropdownButton({
  label,
  items,
  onSelect,
  selected,
  variant = 'secondary',
  size = 'md',
}: DropdownButtonProps) {
  const variants = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    secondary: 'bg-slate-100 text-slate-700 hover:bg-slate-200',
    outline: 'border border-slate-200 text-slate-700 hover:bg-slate-50',
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
  }

  return (
    <Dropdown
      trigger={
        <button
          className={cn(
            'inline-flex items-center gap-2 rounded-xl font-medium transition-colors',
            variants[variant],
            sizes[size]
          )}
        >
          {label}
          <ChevronDown className="w-4 h-4" />
        </button>
      }
      items={items}
      onSelect={onSelect}
      selected={selected}
    />
  )
}
