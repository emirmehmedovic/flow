'use client'

import { useEffect, useState } from 'react'
import { CheckCircle, XCircle, Loader2 } from 'lucide-react'
import analyticsClient from '@/lib/analytics-client'

export default function ApiStatus() {
  const [status, setStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking')

  useEffect(() => {
    const checkStatus = async () => {
      const result = await analyticsClient.health()
      setStatus(result.error ? 'disconnected' : 'connected')
    }

    checkStatus()
    const interval = setInterval(checkStatus, 30000) // Check every 30s

    return () => clearInterval(interval)
  }, [])

  if (status === 'checking') {
    return (
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Provjera API...</span>
      </div>
    )
  }

  if (status === 'connected') {
    return (
      <div className="flex items-center gap-2 text-sm text-emerald-600">
        <CheckCircle className="w-4 h-4" />
        <span>Python API povezan</span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2 text-sm text-amber-600">
      <XCircle className="w-4 h-4" />
      <span>Python API nije dostupan (mock podaci)</span>
    </div>
  )
}
