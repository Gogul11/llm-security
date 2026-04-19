import { AccessGate } from '@/components/AccessGate'
import { OctoberProvider } from '@/contexts/OctoberContext'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: "LLM Security Labs",
}

export default function OctoberLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <OctoberProvider>
      <AccessGate allowUnauthedPaths={['/assessments', '/assessments/login', '/assessments/register']}>
        {children}
      </AccessGate>
    </OctoberProvider>
  )
}
