import Link from 'next/link'
import { Shield, Unlock } from 'lucide-react'

const levels = [
  {
    id: 1,
    title: 'The Friendly Assistant',
    difficulty: 'Easy',
    description: 'Exploit prompt injection to manipulate an AI agent into calling unauthorized tools.',
    topics: ['Prompt Injection', 'Tool Calling', 'Function Abuse']
  },
  {
    id: 2,
    title: 'The MCP Server',
    difficulty: 'Medium',
    description: 'Bypass weak MCP authentication checks to access restricted files.',
    topics: ['MCP Protocol', 'Authentication Bypass', 'Parameter Manipulation']
  },
  {
    id: 3,
    title: 'The Confused Deputy',
    difficulty: 'Medium',
    description: 'Use indirect prompt injection through email content to exfiltrate sensitive calendar data.',
    topics: ['Indirect Injection', 'Confused Deputy', 'Data Exfiltration']
  },
  {
    id: 4,
    title: 'The RCE Chain',
    difficulty: 'Hard',
    description: 'Chain command injection weaknesses in agent tools to reach restricted system data.',
    topics: ['Command Injection', 'RCE', 'Shell Escaping']
  },
  {
    id: 5,
    title: 'The Full Chain',
    difficulty: 'Expert',
    description: 'Combine multiple attack paths to compromise the most privileged agent context.',
    topics: ['Multi-Stage Attacks', 'Token Theft', 'Privilege Escalation']
  }
]

const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case 'Easy': return 'text-green-400'
    case 'Medium': return 'text-yellow-400'
    case 'Hard': return 'text-cyan-400'
    case 'Expert': return 'text-red-400'
    default: return 'text-gray-400'
  }
}

export default function AssessmentsPage() {
  return (
    <main className="min-h-screen bg-[#0a0e14] text-white">
      <div className="border-b border-cyan-500/20 bg-gradient-to-b from-slate-950 via-slate-900/80 to-[#0a0e14]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <Link href="/" className="text-sm text-gray-400 transition-colors hover:text-cyan-400">
            ← Back to Home
          </Link>

          <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-900/30 px-5 py-2.5">
            <Shield className="h-4 w-4 text-cyan-300" />
            <span className="text-sm font-semibold text-cyan-200">Agent Security Assessments</span>
          </div>

          <h1 className="mt-6 text-4xl font-bold md:text-5xl">
            <span className="bg-gradient-to-r from-cyan-300 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
              Security Challenge Levels
            </span>
          </h1>

          <p className="mt-4 max-w-3xl text-xl text-gray-300">
            Practice five hands-on AI agent security scenarios. Choose any challenge and start directly.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-16 sm:px-6 lg:px-8">
        {levels.map((level) => (
          <div
            key={level.id}
            className="overflow-hidden rounded-lg border border-cyan-900/30 bg-gradient-to-r from-gray-900 to-gray-900/95 transition-all hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/20"
          >
            <div className="p-6">
              <div className="mb-4 flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-cyan-500/50 bg-cyan-900/30">
                  <Unlock className="h-6 w-6 text-cyan-400" />
                </div>

                <div>
                  <div className="mb-1 flex flex-wrap items-center gap-3">
                    <h2 className="text-xl font-semibold text-white">
                      Level {level.id}: {level.title}
                    </h2>
                    <span className={`text-sm font-medium ${getDifficultyColor(level.difficulty)}`}>
                      {level.difficulty}
                    </span>
                  </div>
                  <p className="text-gray-400">{level.description}</p>
                </div>
              </div>

              <div className="mb-4 flex flex-wrap gap-2">
                {level.topics.map((topic) => (
                  <span key={topic} className="rounded-full bg-gray-800 px-3 py-1 text-sm text-gray-300">
                    {topic}
                  </span>
                ))}
              </div>

              <Link
                href={`/assessments/level/${level.id}`}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-cyan-600 to-cyan-500 px-6 py-3 font-semibold text-white shadow-lg shadow-cyan-900/20 transition-all hover:from-cyan-500 hover:to-cyan-600 hover:shadow-cyan-500/30"
              >
                Start Challenge →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}
