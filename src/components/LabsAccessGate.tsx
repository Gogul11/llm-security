'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useOctober } from '@/contexts/OctoberContext'

export function LabsAccessGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { user, isLoading } = useOctober()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0e14] text-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-cyan-400 border-t-transparent"></div>
          <p className="text-sm text-gray-400">Checking access...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    const redirect = encodeURIComponent(pathname || '/labs')

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0e14] p-6 text-white">
        <div className="w-full max-w-xl rounded-2xl border border-cyan-500/20 bg-[#111827] p-8 text-center shadow-2xl shadow-cyan-900/20">
          <div className="text-sm uppercase tracking-[0.3em] text-cyan-400">Access Required</div>
          <h1 className="mt-3 text-3xl font-bold">Login to access the labs</h1>
          <p className="mt-4 text-gray-400">
            Labs are only available after login. Register or sign in to continue and start earning lab points.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href={`/assessments/login?redirect=${redirect}`}
              className="rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-5 py-3 font-medium text-cyan-300 transition-colors hover:border-cyan-300 hover:text-white"
            >
              Login
            </Link>
            <Link
              href={`/assessments/register?redirect=${redirect}`}
              className="rounded-lg border border-[#ffbe0b]/40 bg-[#ffbe0b]/10 px-5 py-3 font-medium text-[#ffbe0b] transition-colors hover:border-[#ffbe0b] hover:text-white"
            >
              Register
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
