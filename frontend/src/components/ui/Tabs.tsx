'use client'

import { useState, createContext, useContext, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface TabsContextType {
  activeTab: string
  setActiveTab: (id: string) => void
}

const TabsContext = createContext<TabsContextType | undefined>(undefined)

function useTabsContext() {
  const context = useContext(TabsContext)
  if (!context) {
    throw new Error('Tabs components must be used within a Tabs provider')
  }
  return context
}

// Tabs Container
interface TabsProps {
  defaultValue: string
  value?: string
  onValueChange?: (value: string) => void
  children: ReactNode
  className?: string
}

export function Tabs({ defaultValue, value, onValueChange, children, className }: TabsProps) {
  const [internalValue, setInternalValue] = useState(defaultValue)
  const activeTab = value ?? internalValue

  const setActiveTab = (id: string) => {
    if (!value) setInternalValue(id)
    onValueChange?.(id)
  }

  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  )
}

// Tab List
interface TabListProps {
  children: ReactNode
  className?: string
}

export function TabList({ children, className }: TabListProps) {
  return (
    <div className={cn('flex gap-1 p-1 bg-slate-100 rounded-xl', className)}>
      {children}
    </div>
  )
}

// Tab Trigger
interface TabTriggerProps {
  value: string
  children: ReactNode
  icon?: ReactNode
  disabled?: boolean
  className?: string
}

export function TabTrigger({ value, children, icon, disabled, className }: TabTriggerProps) {
  const { activeTab, setActiveTab } = useTabsContext()
  const isActive = activeTab === value

  return (
    <button
      onClick={() => !disabled && setActiveTab(value)}
      disabled={disabled}
      className={cn(
        'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
        isActive
          ? 'bg-white text-slate-800 shadow-sm'
          : 'text-slate-600 hover:text-slate-800',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      {icon}
      {children}
    </button>
  )
}

// Tab Content
interface TabContentProps {
  value: string
  children: ReactNode
  className?: string
}

export function TabContent({ value, children, className }: TabContentProps) {
  const { activeTab } = useTabsContext()

  if (activeTab !== value) return null

  return <div className={cn('mt-4', className)}>{children}</div>
}

// Simple Tab Buttons (standalone)
interface TabButtonsProps<T extends string> {
  options: Array<{ value: T; label: string; icon?: ReactNode }>
  value: T
  onChange: (value: T) => void
  size?: 'sm' | 'md'
  className?: string
}

export function TabButtons<T extends string>({
  options,
  value,
  onChange,
  size = 'md',
  className,
}: TabButtonsProps<T>) {
  return (
    <div className={cn('flex gap-1 p-1 bg-slate-100 rounded-xl', className)}>
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            'flex items-center gap-2 rounded-lg font-medium transition-all',
            size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm',
            value === option.value
              ? 'bg-white text-slate-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-800'
          )}
        >
          {option.icon}
          {option.label}
        </button>
      ))}
    </div>
  )
}
