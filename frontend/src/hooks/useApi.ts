'use client'

import { useState, useCallback, useEffect } from 'react'
import { api, ApiError } from '@/lib/api'

interface UseApiState<T> {
  data: T | null
  loading: boolean
  error: ApiError | null
}

interface UseApiOptions {
  immediate?: boolean
}

// Generic fetch hook
export function useFetch<T>(
  fetcher: () => Promise<T>,
  options: UseApiOptions = { immediate: true }
) {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    loading: options.immediate ?? true,
    error: null,
  })

  const execute = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const data = await fetcher()
      setState({ data, loading: false, error: null })
      return data
    } catch (error) {
      const apiError = error instanceof ApiError ? error : new ApiError(500, 'Error', String(error))
      setState({ data: null, loading: false, error: apiError })
      throw apiError
    }
  }, [fetcher])

  useEffect(() => {
    if (options.immediate) {
      execute()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return { ...state, refetch: execute }
}

// Mutation hook (POST, PUT, DELETE)
export function useMutation<T, V = unknown>(
  mutator: (variables: V) => Promise<T>
) {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    loading: false,
    error: null,
  })

  const mutate = useCallback(
    async (variables: V) => {
      setState((prev) => ({ ...prev, loading: true, error: null }))
      try {
        const data = await mutator(variables)
        setState({ data, loading: false, error: null })
        return data
      } catch (error) {
        const apiError = error instanceof ApiError ? error : new ApiError(500, 'Error', String(error))
        setState((prev) => ({ ...prev, loading: false, error: apiError }))
        throw apiError
      }
    },
    [mutator]
  )

  const reset = useCallback(() => {
    setState({ data: null, loading: false, error: null })
  }, [])

  return { ...state, mutate, reset }
}

// CRUD Hooks Factory
export function createCrudHooks<T extends { id: string }>(endpoint: string) {
  return {
    useList: (params?: Record<string, unknown>) => {
      return useFetch<T[]>(() => api.get<T[]>(endpoint, { params: params as Record<string, string> }))
    },

    useGet: (id: string) => {
      return useFetch<T>(() => api.get<T>(`${endpoint}/${id}`))
    },

    useCreate: () => {
      return useMutation<T, Partial<T>>((data) => api.post<T>(endpoint, data))
    },

    useUpdate: () => {
      return useMutation<T, { id: string; data: Partial<T> }>(({ id, data }) =>
        api.put<T>(`${endpoint}/${id}`, data)
      )
    },

    useDelete: () => {
      return useMutation<void, string>((id) => api.delete<void>(`${endpoint}/${id}`))
    },
  }
}

// Pre-built hooks for common entities
export const useStations = createCrudHooks<{
  id: string
  naziv: string
  sifra: string
  grad: string
  aktivna: boolean
}>('/stations')

export const useProducts = createCrudHooks<{
  id: string
  naziv: string
  sifra: string
  kategorija: string
  aktivanProizvod: boolean
}>('/products')

export const useUsers = createCrudHooks<{
  id: string
  email: string
  ime: string
  prezime: string
  role: string
  aktivanKorisnik: boolean
}>('/users')
