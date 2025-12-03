'use client'

import { useState, useEffect, useCallback } from 'react'
import analyticsClient, { CCCResult, DIOResult, DSOResult, DPOResult } from '@/lib/analytics-client'

interface UseAnalyticsOptions {
  companyId?: string
  stationId?: string
  autoFetch?: boolean
}

interface AnalyticsState {
  ccc: CCCResult | null
  dio: DIOResult | null
  dso: DSOResult | null
  dpo: DPOResult | null
  isLoading: boolean
  error: string | null
  isConnected: boolean
}

export function useAnalytics({ companyId, stationId, autoFetch = true }: UseAnalyticsOptions = {}) {
  const [state, setState] = useState<AnalyticsState>({
    ccc: null,
    dio: null,
    dso: null,
    dpo: null,
    isLoading: false,
    error: null,
    isConnected: false,
  })

  const checkConnection = useCallback(async () => {
    const result = await analyticsClient.health()
    setState((prev) => ({
      ...prev,
      isConnected: !result.error && result.data?.status === 'healthy',
    }))
    return !result.error
  }, [])

  const fetchCCC = useCallback(async () => {
    if (!companyId) return

    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    const result = await analyticsClient.getCCC(companyId, stationId)

    if (result.error) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: result.error || 'Failed to fetch CCC',
      }))
      return null
    }

    setState((prev) => ({
      ...prev,
      ccc: result.data || null,
      isLoading: false,
    }))

    return result.data
  }, [companyId, stationId])

  const fetchDIO = useCallback(async (targetStationId?: string) => {
    const sid = targetStationId || stationId
    if (!sid) return

    const result = await analyticsClient.getDIO(sid)

    if (!result.error && result.data) {
      setState((prev) => ({
        ...prev,
        dio: result.data || null,
      }))
    }

    return result.data
  }, [stationId])

  const fetchDSO = useCallback(async () => {
    if (!companyId) return

    const result = await analyticsClient.getDSO(companyId)

    if (!result.error && result.data) {
      setState((prev) => ({
        ...prev,
        dso: result.data || null,
      }))
    }

    return result.data
  }, [companyId])

  const fetchDPO = useCallback(async () => {
    if (!companyId) return

    const result = await analyticsClient.getDPO(companyId)

    if (!result.error && result.data) {
      setState((prev) => ({
        ...prev,
        dpo: result.data || null,
      }))
    }

    return result.data
  }, [companyId])

  const fetchAll = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    await Promise.all([
      fetchCCC(),
      stationId ? fetchDIO() : Promise.resolve(),
      fetchDSO(),
      fetchDPO(),
    ])

    setState((prev) => ({ ...prev, isLoading: false }))
  }, [fetchCCC, fetchDIO, fetchDSO, fetchDPO, stationId])

  useEffect(() => {
    checkConnection()
  }, [checkConnection])

  useEffect(() => {
    if (autoFetch && companyId && state.isConnected) {
      fetchAll()
    }
  }, [autoFetch, companyId, state.isConnected, fetchAll])

  return {
    ...state,
    fetchCCC,
    fetchDIO,
    fetchDSO,
    fetchDPO,
    fetchAll,
    checkConnection,
  }
}

export default useAnalytics
