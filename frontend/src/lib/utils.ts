import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency: string = 'KM'): string {
  // Use fixed formatting to avoid hydration mismatch
  const formatted = amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return `${formatted} ${currency}`
}

export function formatNumber(num: number): string {
  // Use fixed formatting to avoid hydration mismatch
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

export function formatDate(date: Date | string): string {
  // Use fixed formatting to avoid hydration mismatch
  const d = typeof date === 'string' ? new Date(date) : date
  const day = String(d.getDate()).padStart(2, '0')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const year = d.getFullYear()
  return `${day}.${month}.${year}`
}

export function formatDateTime(date: Date | string): string {
  // Use fixed formatting to avoid hydration mismatch
  const d = typeof date === 'string' ? new Date(date) : date
  const day = String(d.getDate()).padStart(2, '0')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const year = d.getFullYear()
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  return `${day}.${month}.${year} ${hours}:${minutes}`
}

export function formatTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

export function calculateMargin(nabavna: number, prodajna: number): number {
  if (prodajna === 0) return 0
  return ((prodajna - nabavna) / prodajna) * 100
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}
