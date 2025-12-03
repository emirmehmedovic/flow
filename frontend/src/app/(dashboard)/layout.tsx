import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import Sidebar from '@/components/layout/Sidebar'
import Header from '@/components/layout/Header'
import { SessionProvider } from '@/components/providers/SessionProvider'
import CommandPalette from '@/components/CommandPalette'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  return (
    <SessionProvider session={session}>
      <div className="min-h-screen bg-[#E8EEF4]">
        {/* Sidebar - Fixed */}
        <Sidebar />

        {/* Main Content - With left margin for sidebar */}
        <main className="ml-24 min-h-screen p-4">
          <div className="bg-white rounded-3xl min-h-[calc(100vh-2rem)] px-8 py-6 shadow-sm">
            <Header />
            {children}
          </div>
        </main>

        {/* Command Palette */}
        <CommandPalette />
      </div>
    </SessionProvider>
  )
}
