import { AccessGate } from '@/components/AccessGate'
import { OctoberProvider } from '@/contexts/OctoberContext'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <OctoberProvider>
      <AccessGate requireAdmin>{children}</AccessGate>
    </OctoberProvider>
  )
}
