'use client'

import { Finding } from '@/types'
import { SeverityBadge } from '@/components/shared/severity-badge'
import { RiskScorePill } from '@/components/shared/risk-score-pill'
import { StatusDot } from '@/components/shared/status-dot'
import { useFindingsStore } from '@/store/findings-store'
import { timeAgo, truncate } from '@/lib/utils'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

interface RecentFindingsTableProps {
  findings: Finding[]
}

export function RecentFindingsTable({ findings }: RecentFindingsTableProps) {
  const openFinding = useFindingsStore(s => s.openFinding)

  return (
    <div className="bg-card border border-border rounded-xl">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h3 className="text-sm font-semibold text-foreground">Recent Findings</h3>
        <Link href="/findings" className="text-[11px] text-[#06b6d4] hover:text-[#0891b2] flex items-center gap-1">
          View all <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Severity</th>
              <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Finding</th>
              <th className="text-left px-4 py-2.5 text-muted-foreground font-medium hidden md:table-cell">Asset</th>
              <th className="text-left px-4 py-2.5 text-muted-foreground font-medium hidden lg:table-cell">Environment</th>
              <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Risk</th>
              <th className="text-left px-4 py-2.5 text-muted-foreground font-medium hidden sm:table-cell">Status</th>
              <th className="text-left px-4 py-2.5 text-muted-foreground font-medium hidden xl:table-cell">Last Seen</th>
            </tr>
          </thead>
          <tbody>
            {findings.map(f => (
              <tr
                key={f.id}
                className="border-b border-border/50 hover:bg-muted/30 cursor-pointer transition-colors"
                onClick={() => openFinding(f.id)}
              >
                <td className="px-4 py-2.5">
                  <SeverityBadge severity={f.severity} />
                </td>
                <td className="px-4 py-2.5">
                  <p className="text-foreground font-medium leading-tight">{truncate(f.title, 55)}</p>
                </td>
                <td className="px-4 py-2.5 hidden md:table-cell">
                  <span className="text-muted-foreground font-mono">{truncate(f.assetName, 22)}</span>
                </td>
                <td className="px-4 py-2.5 hidden lg:table-cell">
                  <span className={`capitalize text-[10px] ${f.environment === 'production' ? 'text-red-400' : f.environment === 'staging' ? 'text-yellow-400' : 'text-blue-400'}`}>
                    {f.environment}
                  </span>
                </td>
                <td className="px-4 py-2.5">
                  <RiskScorePill score={f.riskScore} />
                </td>
                <td className="px-4 py-2.5 hidden sm:table-cell">
                  <div className="flex items-center gap-1.5">
                    <StatusDot status={f.status} />
                    <span className="capitalize text-muted-foreground">{f.status.replace('_', ' ')}</span>
                  </div>
                </td>
                <td className="px-4 py-2.5 hidden xl:table-cell text-muted-foreground">
                  {timeAgo(f.lastSeen)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
