'use client'

import { useEffect } from 'react'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'
import Link from 'next/link'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log error to error reporting service
    console.error('Application error:', error)
  }, [error])

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        {/* Error Illustration */}
        <div className="relative mb-8">
          <div className="text-[120px] font-bold text-slate-100 leading-none select-none">
            500
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 rounded-full bg-red-100 flex items-center justify-center">
              <AlertTriangle className="w-12 h-12 text-red-600" />
            </div>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          Došlo je do greške
        </h1>
        <p className="text-slate-500 mb-4">
          Nešto je pošlo po zlu na serveru. Naš tim je obaviješten i radimo na rješenju.
        </p>

        {process.env.NODE_ENV === 'development' && (
          <div className="mb-6 p-4 bg-red-50 rounded-xl text-left">
            <p className="text-xs text-red-500 mb-1">Error Message:</p>
            <p className="text-sm font-mono text-red-700 break-all">
              {error.message}
            </p>
            {error.digest && (
              <>
                <p className="text-xs text-red-500 mt-2 mb-1">Digest:</p>
                <p className="text-sm font-mono text-red-700">{error.digest}</p>
              </>
            )}
          </div>
        )}

        <div className="flex items-center justify-center gap-3">
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Pokušaj ponovo
          </button>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-medium hover:bg-slate-200 transition-colors"
          >
            <Home className="w-4 h-4" />
            Početna
          </Link>
        </div>
      </div>
    </div>
  )
}
