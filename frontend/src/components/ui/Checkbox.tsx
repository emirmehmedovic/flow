'use client'

import { forwardRef, InputHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'
import { Check } from 'lucide-react'

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
  description?: string
  error?: string
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, description, error, ...props }, ref) => {
    return (
      <div className="flex items-start gap-3">
        <div className="relative flex items-center">
          <input
            type="checkbox"
            className={cn(
              'peer w-5 h-5 border-2 rounded appearance-none cursor-pointer transition-all',
              'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
              'disabled:cursor-not-allowed disabled:opacity-50',
              error
                ? 'border-red-300 checked:bg-red-600 checked:border-red-600'
                : 'border-slate-300 checked:bg-blue-600 checked:border-blue-600 hover:border-slate-400',
              className
            )}
            ref={ref}
            {...props}
          />
          <Check className="absolute w-3 h-3 text-white pointer-events-none left-1 top-1 opacity-0 peer-checked:opacity-100" />
        </div>
        {(label || description) && (
          <div className="flex-1">
            {label && (
              <label
                htmlFor={props.id}
                className={cn(
                  'text-sm font-medium cursor-pointer',
                  error ? 'text-red-700' : 'text-slate-700'
                )}
              >
                {label}
              </label>
            )}
            {description && (
              <p className="text-sm text-slate-500 mt-0.5">{description}</p>
            )}
            {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
          </div>
        )}
      </div>
    )
  }
)

Checkbox.displayName = 'Checkbox'

export default Checkbox
