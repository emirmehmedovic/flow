// Form validation utilities

export type ValidationRule<T = string> = {
  validate: (value: T) => boolean
  message: string
}

export type FieldRules<T = string> = ValidationRule<T>[]

// Common validation rules
export const required = (message = 'Ovo polje je obavezno'): ValidationRule => ({
  validate: (value) => value !== undefined && value !== null && value.toString().trim() !== '',
  message,
})

export const email = (message = 'Unesite validnu email adresu'): ValidationRule => ({
  validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
  message,
})

export const minLength = (min: number, message?: string): ValidationRule => ({
  validate: (value) => value.length >= min,
  message: message || `Minimalno ${min} karaktera`,
})

export const maxLength = (max: number, message?: string): ValidationRule => ({
  validate: (value) => value.length <= max,
  message: message || `Maksimalno ${max} karaktera`,
})

export const pattern = (regex: RegExp, message: string): ValidationRule => ({
  validate: (value) => regex.test(value),
  message,
})

export const numeric = (message = 'Unesite broj'): ValidationRule => ({
  validate: (value) => !isNaN(Number(value)) && value.trim() !== '',
  message,
})

export const min = (minValue: number, message?: string): ValidationRule => ({
  validate: (value) => Number(value) >= minValue,
  message: message || `Minimalna vrijednost je ${minValue}`,
})

export const max = (maxValue: number, message?: string): ValidationRule => ({
  validate: (value) => Number(value) <= maxValue,
  message: message || `Maksimalna vrijednost je ${maxValue}`,
})

export const phone = (message = 'Unesite validan broj telefona'): ValidationRule => ({
  validate: (value) => /^[+]?[\d\s-]{9,}$/.test(value),
  message,
})

export const url = (message = 'Unesite validan URL'): ValidationRule => ({
  validate: (value) => {
    try {
      new URL(value)
      return true
    } catch {
      return false
    }
  },
  message,
})

export const match = (fieldName: string, getValue: () => string, message?: string): ValidationRule => ({
  validate: (value) => value === getValue(),
  message: message || `Mora se podudarati sa poljem ${fieldName}`,
})

// Validate a single field
export function validateField<T = string>(value: T, rules: FieldRules<T>): string | null {
  for (const rule of rules) {
    if (!rule.validate(value)) {
      return rule.message
    }
  }
  return null
}

// Validate entire form
export function validateForm<T extends Record<string, unknown>>(
  values: T,
  schema: Partial<Record<keyof T, FieldRules>>
): Partial<Record<keyof T, string>> {
  const errors: Partial<Record<keyof T, string>> = {}

  for (const key in schema) {
    const rules = schema[key]
    if (rules) {
      const error = validateField(values[key] as string, rules as FieldRules<string>)
      if (error) {
        errors[key] = error
      }
    }
  }

  return errors
}

// Check if form has errors
export function hasErrors<T>(errors: Partial<Record<keyof T, string>>): boolean {
  return Object.keys(errors).length > 0
}

// Custom hook for form state (to be used with useState)
export interface FormState<T> {
  values: T
  errors: Partial<Record<keyof T, string>>
  touched: Partial<Record<keyof T, boolean>>
}

export function createFormState<T>(initialValues: T): FormState<T> {
  return {
    values: initialValues,
    errors: {},
    touched: {},
  }
}
