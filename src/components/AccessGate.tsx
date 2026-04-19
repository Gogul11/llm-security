'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useOctober } from '@/contexts/OctoberContext'

interface AccessGateProps {
  children: React.ReactNode
  requireAdmin?: boolean
  allowUnauthedPaths?: string[]
}

export function AccessGate({
  children,
  requireAdmin = false,
  allowUnauthedPaths = []
}: AccessGateProps) {
  const pathname = usePathname()
  const { user, isLoading } = useOctober()

  if (pathname && allowUnauthedPaths.includes(pathname)) {
    return <>{children}</>
  }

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
    const redirect = encodeURIComponent(pathname || '/assessments')

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0e14] p-6 text-white">
        <div className="w-full max-w-xl rounded-2xl border border-cyan-500/20 bg-[#111827] p-8 text-center shadow-2xl shadow-cyan-900/20">
          <div className="text-sm uppercase tracking-[0.3em] text-cyan-400">Login Required</div>
          <h1 className="mt-3 text-3xl font-bold">
            Sign in to access labs and assessments
          </h1>
          <p className="mt-4 text-gray-400">
            Your room code is required for student access. Admin access is reserved for the special admin login.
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

  if (requireAdmin && !user.is_admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0e14] p-6 text-white">
        <div className="w-full max-w-xl rounded-2xl border border-red-500/20 bg-[#111827] p-8 text-center shadow-2xl shadow-red-900/20">
          <div className="text-sm uppercase tracking-[0.3em] text-red-400">Restricted</div>
          <h1 className="mt-3 text-3xl font-bold">Admin access only</h1>
          <p className="mt-4 text-gray-400">
            This dashboard is only available for the configured admin account.
          </p>
          <div className="mt-8">
            <Link
              href="/assessments"
              className="rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-5 py-3 font-medium text-cyan-300 transition-colors hover:border-cyan-300 hover:text-white"
            >
              Back to assessments
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
