'use client'

import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Step {
  id: string
  label: string
  description?: string
}

interface StepperProps {
  steps: Step[]
  currentStep: number
  onStepClick?: (step: number) => void
  orientation?: 'horizontal' | 'vertical'
  className?: string
}

export default function Stepper({
  steps,
  currentStep,
  onStepClick,
  orientation = 'horizontal',
  className,
}: StepperProps) {
  const isHorizontal = orientation === 'horizontal'

  return (
    <div
      className={cn(
        'flex',
        isHorizontal ? 'items-center' : 'flex-col',
        className
      )}
    >
      {steps.map((step, index) => {
        const isCompleted = index < currentStep
        const isCurrent = index === currentStep
        const isClickable = onStepClick && (isCompleted || index === currentStep + 1)

        return (
          <div
            key={step.id}
            className={cn(
              'flex',
              isHorizontal ? 'items-center' : 'items-start',
              index < steps.length - 1 && (isHorizontal ? 'flex-1' : 'pb-8')
            )}
          >
            {/* Step Circle */}
            <button
              onClick={() => isClickable && onStepClick?.(index)}
              disabled={!isClickable}
              className={cn(
                'flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all flex-shrink-0',
                isCompleted
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : isCurrent
                  ? 'bg-white border-blue-600 text-blue-600'
                  : 'bg-white border-slate-200 text-slate-400',
                isClickable && 'cursor-pointer hover:border-blue-400'
              )}
            >
              {isCompleted ? (
                <Check className="w-5 h-5" />
              ) : (
                <span className="text-sm font-semibold">{index + 1}</span>
              )}
            </button>

            {/* Step Content */}
            <div className={cn('ml-4', isHorizontal && 'hidden md:block')}>
              <p
                className={cn(
                  'text-sm font-medium',
                  isCurrent ? 'text-slate-800' : 'text-slate-500'
                )}
              >
                {step.label}
              </p>
              {step.description && (
                <p className="text-xs text-slate-400 mt-0.5">{step.description}</p>
              )}
            </div>

            {/* Connector Line */}
            {index < steps.length - 1 && (
              <div
                className={cn(
                  isHorizontal
                    ? 'flex-1 h-0.5 mx-4'
                    : 'absolute left-5 top-10 w-0.5 h-full -translate-x-1/2',
                  isCompleted ? 'bg-blue-600' : 'bg-slate-200'
                )}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

// Simple Step Indicator
interface StepIndicatorProps {
  current: number
  total: number
  className?: string
}

export function StepIndicator({ current, total, className }: StepIndicatorProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      {Array.from({ length: total }).map((_, index) => (
        <div
          key={index}
          className={cn(
            'h-2 rounded-full transition-all',
            index === current
              ? 'w-8 bg-blue-600'
              : index < current
              ? 'w-2 bg-blue-600'
              : 'w-2 bg-slate-200'
          )}
        />
      ))}
    </div>
  )
}
