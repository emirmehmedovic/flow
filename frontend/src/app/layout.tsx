import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '../styles/globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Flow - Analitički Sistem',
  description: 'Sistem za upravljanje likvidnošću i zalihama benzinskih pumpi',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="sr">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
