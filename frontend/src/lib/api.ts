// API Client for Flow Analytics

const API_BASE = '/api'
const PYTHON_API_BASE = process.env.NEXT_PUBLIC_PYTHON_API_URL || 'http://localhost:8000'

export class ApiError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    message: string
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: response.statusText }))
    throw new ApiError(response.status, response.statusText, error.message || 'An error occurred')
  }
  
  // Handle empty responses
  const text = await response.text()
  if (!text) return {} as T
  
  return JSON.parse(text)
}

function buildUrl(endpoint: string, params?: Record<string, string | number | boolean | undefined>): string {
  const url = new URL(endpoint, window.location.origin)
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        url.searchParams.append(key, String(value))
      }
    })
  }
  return url.toString()
}

// Next.js API Client
export const api = {
  async get<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    const url = buildUrl(`${API_BASE}${endpoint}`, options?.params)
    const response = await fetch(url, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json', ...options?.headers },
      ...options,
    })
    return handleResponse<T>(response)
  },

  async post<T>(endpoint: string, data?: unknown, options?: RequestOptions): Promise<T> {
    const url = buildUrl(`${API_BASE}${endpoint}`, options?.params)
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...options?.headers },
      body: data ? JSON.stringify(data) : undefined,
      ...options,
    })
    return handleResponse<T>(response)
  },

  async put<T>(endpoint: string, data?: unknown, options?: RequestOptions): Promise<T> {
    const url = buildUrl(`${API_BASE}${endpoint}`, options?.params)
    const response = await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...options?.headers },
      body: data ? JSON.stringify(data) : undefined,
      ...options,
    })
    return handleResponse<T>(response)
  },

  async patch<T>(endpoint: string, data?: unknown, options?: RequestOptions): Promise<T> {
    const url = buildUrl(`${API_BASE}${endpoint}`, options?.params)
    const response = await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...options?.headers },
      body: data ? JSON.stringify(data) : undefined,
      ...options,
    })
    return handleResponse<T>(response)
  },

  async delete<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    const url = buildUrl(`${API_BASE}${endpoint}`, options?.params)
    const response = await fetch(url, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', ...options?.headers },
      ...options,
    })
    return handleResponse<T>(response)
  },
}

// Python Analytics API Client
export const analyticsApi = {
  async get<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    const url = buildUrl(`${PYTHON_API_BASE}${endpoint}`, options?.params)
    const response = await fetch(url, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json', ...options?.headers },
      ...options,
    })
    return handleResponse<T>(response)
  },

  async post<T>(endpoint: string, data?: unknown, options?: RequestOptions): Promise<T> {
    const url = buildUrl(`${PYTHON_API_BASE}${endpoint}`, options?.params)
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...options?.headers },
      body: data ? JSON.stringify(data) : undefined,
      ...options,
    })
    return handleResponse<T>(response)
  },
}

// Type-safe API endpoints
export const endpoints = {
  // Stations
  stations: {
    list: () => '/stations',
    get: (id: string) => `/stations/${id}`,
    create: () => '/stations',
    update: (id: string) => `/stations/${id}`,
    delete: (id: string) => `/stations/${id}`,
  },
  // Products
  products: {
    list: () => '/products',
    get: (id: string) => `/products/${id}`,
    create: () => '/products',
    update: (id: string) => `/products/${id}`,
    delete: (id: string) => `/products/${id}`,
  },
  // Users
  users: {
    list: () => '/users',
    get: (id: string) => `/users/${id}`,
    create: () => '/users',
    update: (id: string) => `/users/${id}`,
    delete: (id: string) => `/users/${id}`,
  },
  // Analytics
  analytics: {
    kpi: () => '/analytics/kpi',
    liquidity: () => '/analytics/liquidity',
    forecast: () => '/analytics/forecast',
    profitability: () => '/analytics/profitability',
  },
}
