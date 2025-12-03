'use client'

import { forwardRef, TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'
import { AlertCircle } from 'lucide-react'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  hint?: string
  showCount?: boolean
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, showCount, maxLength, ...props }, ref) => {
    const charCount = typeof props.value === 'string' ? props.value.length : 0

    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            {label}
            {props.required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        <div className="relative">
          <textarea
            className={cn(
              'w-full px-4 py-3 border rounded-xl text-sm transition-all resize-none',
              'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
              'disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed',
              error
                ? 'border-red-300 bg-red-50 focus:ring-red-500'
                : 'border-slate-200 bg-white hover:border-slate-300',
              className
            )}
            maxLength={maxLength}
            ref={ref}
            {...props}
          />
          {error && (
            <div className="absolute right-3 top-3 text-red-500">
              <AlertCircle className="w-4 h-4" />
            </div>
          )}
        </div>
        <div className="flex items-center justify-between mt-1.5">
          <div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            {hint && !error && <p className="text-sm text-slate-500">{hint}</p>}
          </div>
          {showCount && maxLength && (
            <p className={cn(
              'text-xs',
              charCount >= maxLength ? 'text-red-500' : 'text-slate-400'
            )}>
              {charCount}/{maxLength}
            </p>
          )}
        </div>
      </div>
    )
  }
)

Textarea.displayName = 'Textarea'

export default Textarea
