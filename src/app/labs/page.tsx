import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Labs Directory - LLM Security Labs',
  description: 'Direct links to all interactive LLM security labs.'
}

const labs = [
  {
    id: 'prompt-injection',
    label: 'LLM01',
    title: 'Prompt Injection',
    description: 'Manipulate model behavior through crafted instructions.'
  },
  {
    id: 'sensitive-info-disclosure',
    label: 'LLM02',
    title: 'Sensitive Information Disclosure',
    description: 'Explore how secrets leak through unsafe app behavior.'
  },
  {
    id: 'supply-chain',
    label: 'LLM03',
    title: 'Supply Chain',
    description: 'Understand risks from compromised integrations and dependencies.'
  },
  {
    id: 'data-poisoning',
    label: 'LLM04',
    title: 'Data Poisoning',
    description: 'See how tainted training or retrieval data changes outputs.'
  },
  {
    id: 'improper-output',
    label: 'LLM05',
    title: 'Improper Output Handling',
    description: 'Test unsafe rendering and output processing patterns.'
  },
  {
    id: 'excessive-agency',
    label: 'LLM06',
    title: 'Excessive Agency',
    description: 'Inspect what happens when agents get too much power.'
  },
  {
    id: 'system-prompt-leakage',
    label: 'LLM07',
    title: 'System Prompt Leakage',
    description: 'Practice extracting hidden instructions and internal context.'
  },
  {
    id: 'misinformation',
    label: 'LLM08',
    title: 'Misinformation',
    description: 'Evaluate inaccurate or misleading model behavior.'
  },
  {
    id: 'unbounded-consumption',
    label: 'LLM09',
    title: 'Unbounded Consumption',
    description: 'Explore runaway cost and resource usage scenarios.'
  },
  {
    id: 'vector-embedding-weakness',
    label: 'LLM10',
    title: 'Vector Embedding Weakness',
    description: 'Investigate retrieval and embedding-layer weaknesses.'
  }
]

export default function LabsIndexPage() {
  return (
    <main className="min-h-screen bg-[#0a0e14] text-white p-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10">
          <Link href="/" className="text-sm text-[#8892a6] hover:text-[#00ff9f] transition-colors">
            ← Back to Home
          </Link>
          <h1 className="mt-4 font-display text-4xl text-[#e8e9ed]">Labs Directory</h1>
          <p className="mt-3 max-w-2xl text-[#8892a6]">
            Direct entry points for the main lab environment and the assessments challenge routes.
          </p>
        </div>

        <div className="mb-10 grid gap-4 md:grid-cols-2">
          <Link
            href="/assessments/register"
            className="rounded-xl border border-cyan-500/20 bg-[#1a1f2e] p-5 transition-colors hover:border-cyan-400/50"
          >
            <div className="text-sm text-cyan-400">Assessments</div>
            <div className="mt-1 text-xl font-semibold">Register</div>
            <div className="mt-2 text-sm text-[#8892a6]">Create a challenge account.</div>
          </Link>

          <Link
            href="/assessments/login"
            className="rounded-xl border border-cyan-500/20 bg-[#1a1f2e] p-5 transition-colors hover:border-cyan-400/50"
          >
            <div className="text-sm text-cyan-400">Assessments</div>
            <div className="mt-1 text-xl font-semibold">Login</div>
            <div className="mt-2 text-sm text-[#8892a6]">Sign in to continue the challenge.</div>
          </Link>

          <Link
            href="/assessments"
            className="rounded-xl border border-cyan-500/20 bg-[#1a1f2e] p-5 transition-colors hover:border-cyan-400/50 md:col-span-2"
          >
            <div className="text-sm text-cyan-400">Assessments</div>
            <div className="mt-1 text-xl font-semibold">Assessments Challenge</div>
            <div className="mt-2 text-sm text-[#8892a6]">Open the full CTF challenge hub.</div>
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {labs.map((lab) => (
            <Link
              key={lab.id}
              href={`/labs/${lab.id}`}
              className="rounded-xl border border-[#00ff9f]/10 bg-[#111827] p-5 transition-colors hover:border-[#00ff9f]/40"
            >
              <div className="text-sm text-[#00ff9f]">{lab.label}</div>
              <div className="mt-1 text-xl font-semibold">{lab.title}</div>
              <div className="mt-2 text-sm text-[#8892a6]">{lab.description}</div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}
