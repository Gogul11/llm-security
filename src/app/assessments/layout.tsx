import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: "LLM Security Labs",
}

export default function OctoberLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
