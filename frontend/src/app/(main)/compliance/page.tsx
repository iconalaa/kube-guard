'use client'

import { useState } from 'react'
import { useComplianceFrameworks } from '@/lib/hooks/use-compliance'
import { ComplianceControl, ControlStatus } from '@/types'
import { TrendIndicator } from '@/components/shared/trend-indicator'
import { Skeleton } from '@/components/ui/skeleton'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Progress } from '@/components/ui/progress'
import { cn, timeAgo } from '@/lib/utils'

const statusColors: Record<ControlStatus, string> = {
  pass: 'bg-[#10b981]',
  warn: 'bg-[#f59e0b]',
  fail: 'bg-[#ef4444]',
  not_applicable: 'bg-muted',
}

const statusBg: Record<ControlStatus, string> = {
  pass: 'bg-[#10b981]/15 border-[#10b981]/30 text-[#10b981]',
  warn: 'bg-[#f59e0b]/15 border-[#f59e0b]/30 text-[#f59e0b]',
  fail: 'bg-[#ef4444]/15 border-[#ef4444]/30 text-[#ef4444]',
  not_applicable: 'bg-muted border-border text-muted-foreground',
}

export default function CompliancePage() {
  const { data: frameworks, isLoading } = useComplianceFrameworks()
  const [selectedFrameworkId, setSelectedFrameworkId] = useState<string>('cis-kubernetes')

  const selectedFramework = frameworks?.find(f => f.id === selectedFrameworkId)

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Compliance</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Framework compliance status across all clusters</p>
      </div>

      {/* Score Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {isLoading
          ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[130px] rounded-xl" />)
          : frameworks?.map(fw => (
            <button
              key={fw.id}
              onClick={() => setSelectedFrameworkId(fw.id)}
              className={cn(
                'bg-card border rounded-xl p-4 text-left hover:border-[#06b6d4]/50 transition-all',
                selectedFrameworkId === fw.id ? 'border-[#06b6d4] shadow-lg shadow-[#06b6d4]/10' : 'border-border'
              )}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold text-foreground truncate">{fw.name}</h3>
                <TrendIndicator value={fw.trend} />
              </div>
              <p className="text-3xl font-bold" style={{ color: fw.score >= 85 ? '#10b981' : fw.score >= 70 ? '#f59e0b' : '#ef4444' }}>
                {fw.score}%
              </p>
              <Progress value={fw.score} className="h-1 mt-2 mb-2" />
              <div className="flex justify-between text-[10px] text-muted-foreground">
                <span className="text-[#10b981]">✓ {fw.passedControls}</span>
                <span className="text-[#f59e0b]">⚠ {fw.warnControls}</span>
                <span className="text-[#ef4444]">✗ {fw.failedControls}</span>
              </div>
            </button>
          ))
        }
      </div>

      {/* Heatmap */}
      {selectedFramework && (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-foreground">{selectedFramework.name} Controls</h3>
              <p className="text-[11px] text-muted-foreground mt-0.5">Last assessed {timeAgo(selectedFramework.lastAssessed)} · {selectedFramework.totalControls} controls</p>
            </div>
            <div className="flex gap-3 text-[10px]">
              {[['pass', '#10b981', 'Pass'], ['warn', '#f59e0b', 'Warn'], ['fail', '#ef4444', 'Fail']].map(([s, c, l]) => (
                <div key={s} className="flex items-center gap-1">
                  <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: c as string }} />
                  <span className="text-muted-foreground">{l}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 space-y-6">
            {selectedFramework.sections.map(section => (
              <div key={section.id}>
                <h4 className="text-xs font-semibold text-muted-foreground mb-3">{section.title}</h4>
                <div className="flex flex-wrap gap-1.5">
                  {section.controls.map(control => (
                    <Popover key={control.id}>
                      <PopoverTrigger
                        className={cn('w-5 h-5 rounded-sm transition-all hover:scale-125 hover:z-10', statusColors[control.status])}
                        title={control.id}
                      />
                      <PopoverContent className="w-72 bg-card border-border p-3 text-xs" side="top">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={cn('px-1.5 py-0.5 rounded border text-[10px] font-medium', statusBg[control.status])}>
                            {control.status.toUpperCase()}
                          </span>
                          <span className="font-mono text-muted-foreground">{control.id}</span>
                        </div>
                        <p className="font-semibold text-foreground mb-1">{control.title}</p>
                        <p className="text-muted-foreground leading-relaxed mb-2">{control.description}</p>
                        {control.status === 'fail' && (
                          <div className="border-t border-border pt-2">
                            <p className="text-[10px] font-semibold text-muted-foreground mb-1">Remediation</p>
                            <p className="text-[11px] text-foreground">{control.remediationSteps}</p>
                          </div>
                        )}
                      </PopoverContent>
                    </Popover>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
