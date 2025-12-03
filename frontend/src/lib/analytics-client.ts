/**
 * Analytics API Client
 * Komunikacija sa Python FastAPI backend-om
 */

const ANALYTICS_API_URL = process.env.NEXT_PUBLIC_ANALYTICS_API_URL || 'http://localhost:8000'

interface ApiResponse<T> {
  data?: T
  error?: string
}

async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(`${ANALYTICS_API_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Unknown error' }))
      return { error: error.detail || `HTTP ${response.status}` }
    }

    const data = await response.json()
    return { data }
  } catch (error) {
    console.error('Analytics API error:', error)
    return { error: 'Failed to connect to Analytics API' }
  }
}

// Types
export interface DIOResult {
  value: number
  avg_inventory: number
  cogs: number
  period_days: number
  trend: 'up' | 'down' | 'stable'
  change: number
}

export interface DSOResult {
  value: number
  receivables: number
  revenue: number
  period_days: number
  trend: 'up' | 'down' | 'stable'
  change: number
}

export interface DPOResult {
  value: number
  payables: number
  cogs: number
  period_days: number
  trend: 'up' | 'down' | 'stable'
  change: number
}

export interface CCCResult {
  value: number
  dio: number
  dso: number
  dpo: number
  trend: 'up' | 'down' | 'stable'
  change: number
  breakdown: {
    dio: DIOResult
    dso: DSOResult
    dpo: DPOResult
  }
}

export interface InventoryTurnoverResult {
  value: number
  cogs: number
  avg_inventory: number
  trend: 'up' | 'down' | 'stable'
  change: number
}

export interface SalesMetrics {
  total_sales: number
  total_cogs: number
  gross_margin: number
  gross_margin_percent: number
  transaction_count: number
  avg_transaction_value: number
}

export interface EOQResult {
  eoq: number
  annual_demand: number
  unit_cost: number
  ordering_cost: number
  holding_cost_percent: number
  orders_per_year: number
  total_annual_cost: number
}

export interface SafetyStockResult {
  safety_stock: number
  avg_daily_demand: number
  std_deviation: number
  service_level: number
  lead_time_days: number
}

export interface ReorderPointResult {
  reorder_point: number
  avg_daily_demand: number
  lead_time_days: number
  safety_stock: number
  current_stock: number
  should_order: boolean
}

// API Client
export const analyticsClient = {
  // Health check
  async health(): Promise<ApiResponse<{ status: string }>> {
    return fetchApi('/health')
  },

  // KPI Endpoints
  async getDIO(stationId: string, days: number = 365): Promise<ApiResponse<DIOResult>> {
    return fetchApi(`/api/v1/kpi/dio/${stationId}?days=${days}`)
  },

  async getDSO(companyId: string, days: number = 365): Promise<ApiResponse<DSOResult>> {
    return fetchApi(`/api/v1/kpi/dso/${companyId}?days=${days}`)
  },

  async getDPO(companyId: string, days: number = 365): Promise<ApiResponse<DPOResult>> {
    return fetchApi(`/api/v1/kpi/dpo/${companyId}?days=${days}`)
  },

  async getCCC(companyId: string, stationId?: string): Promise<ApiResponse<CCCResult>> {
    const params = stationId ? `?station_id=${stationId}` : ''
    return fetchApi(`/api/v1/kpi/ccc/${companyId}${params}`)
  },

  async getInventoryTurnover(stationId: string, days: number = 365): Promise<ApiResponse<InventoryTurnoverResult>> {
    return fetchApi(`/api/v1/kpi/inventory-turnover/${stationId}?days=${days}`)
  },

  // Sales Metrics
  async getSalesMetrics(
    stationId: string,
    startDate: string,
    endDate: string
  ): Promise<ApiResponse<SalesMetrics>> {
    return fetchApi(`/api/v1/kpi/sales-metrics/${stationId}?start_date=${startDate}&end_date=${endDate}`)
  },

  // Optimization
  async getEOQ(
    stationId: string,
    productId: string,
    orderingCost?: number,
    holdingCostPercent?: number
  ): Promise<ApiResponse<EOQResult>> {
    const params = new URLSearchParams()
    if (orderingCost) params.append('ordering_cost', orderingCost.toString())
    if (holdingCostPercent) params.append('holding_cost_percent', holdingCostPercent.toString())
    return fetchApi(`/api/v1/kpi/eoq/${stationId}/${productId}?${params}`)
  },

  async getSafetyStock(
    stationId: string,
    productId: string,
    serviceLevel?: number,
    leadTimeDays?: number
  ): Promise<ApiResponse<SafetyStockResult>> {
    const params = new URLSearchParams()
    if (serviceLevel) params.append('service_level', serviceLevel.toString())
    if (leadTimeDays) params.append('lead_time_days', leadTimeDays.toString())
    return fetchApi(`/api/v1/kpi/safety-stock/${stationId}/${productId}?${params}`)
  },

  async getReorderPoint(
    stationId: string,
    productId: string,
    leadTimeDays?: number,
    serviceLevel?: number
  ): Promise<ApiResponse<ReorderPointResult>> {
    const params = new URLSearchParams()
    if (leadTimeDays) params.append('lead_time_days', leadTimeDays.toString())
    if (serviceLevel) params.append('service_level', serviceLevel.toString())
    return fetchApi(`/api/v1/kpi/reorder-point/${stationId}/${productId}?${params}`)
  },

  // Comparison Analytics
  async getMoMComparison(stationId: string, metric: string = 'total_sales'): Promise<ApiResponse<unknown>> {
    return fetchApi(`/api/v1/kpi/comparison/mom/${stationId}?metric=${metric}`)
  },

  async getYoYComparison(stationId: string, metric: string = 'total_sales'): Promise<ApiResponse<unknown>> {
    return fetchApi(`/api/v1/kpi/comparison/yoy/${stationId}?metric=${metric}`)
  },

  async getQoQComparison(stationId: string, metric: string = 'total_sales'): Promise<ApiResponse<unknown>> {
    return fetchApi(`/api/v1/kpi/comparison/qoq/${stationId}?metric=${metric}`)
  },
}

export default analyticsClient
