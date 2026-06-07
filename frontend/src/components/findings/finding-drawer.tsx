'use client'

import { Sheet, SheetContent, SheetHeader } from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { useFindingsStore } from '@/store/findings-store'
import { useFinding } from '@/lib/hooks/use-findings'
import { SeverityBadge } from '@/components/shared/severity-badge'
import { RiskScorePill } from '@/components/shared/risk-score-pill'
import { StatusDot } from '@/components/shared/status-dot'
import { Skeleton } from '@/components/ui/skeleton'
import { X, ExternalLink, Calendar, User, Server } from 'lucide-react'
import { timeAgo, formatDateTime, capitalize } from '@/lib/utils'

export function FindingDrawer() {
  const { isDrawerOpen, selectedFindingId, closeDrawer } = useFindingsStore()
  const { data: finding, isLoading } = useFinding(selectedFindingId)

  return (
    <Sheet open={isDrawerOpen} onOpenChange={(open) => !open && closeDrawer()}>
      <SheetContent side="right" className="w-[560px] sm:w-[560px] p-0 bg-card border-l border-border flex flex-col">
        {isLoading ? (
          <div className="p-6 space-y-4">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : finding ? (
          <>
            <SheetHeader className="px-5 py-4 border-b border-border shrink-0">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <SeverityBadge severity={finding.severity} size="md" />
                    <RiskScorePill score={finding.riskScore} size="md" />
                    <div className="flex items-center gap-1.5">
                      <StatusDot status={finding.status} />
                      <span className="text-xs text-muted-foreground capitalize">{finding.status.replace('_', ' ')}</span>
                    </div>
                  </div>
                  <h2 className="text-sm font-semibold text-foreground leading-snug">{finding.title}</h2>
                </div>
                <button onClick={closeDrawer} className="text-muted-foreground hover:text-foreground transition-colors shrink-0 mt-1">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-3 mt-3 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1"><Server className="w-3 h-3" />{finding.assetName}</span>
                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />Seen {timeAgo(finding.lastSeen)}</span>
                {finding.assignee && <span className="flex items-center gap-1"><User className="w-3 h-3" />{finding.assignee}</span>}
              </div>
            </SheetHeader>

            <Tabs defaultValue="overview" className="flex-1 flex flex-col min-h-0">
              <TabsList className="shrink-0 px-5 pt-3 pb-0 bg-transparent border-b border-border rounded-none justify-start gap-1 h-auto">
                {['overview', 'evidence', 'history', 'notes'].map(tab => (
                  <TabsTrigger
                    key={tab}
                    value={tab}
                    className="capitalize text-xs px-3 py-2 rounded-md rounded-b-none border-b-0 data-[state=active]:bg-muted data-[state=active]:text-foreground"
                  >
                    {tab}
                  </TabsTrigger>
                ))}
              </TabsList>

              <ScrollArea className="flex-1">
                <TabsContent value="overview" className="p-5 space-y-5 mt-0">
                  <div>
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Description</h3>
                    <p className="text-sm text-foreground leading-relaxed">{finding.description}</p>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Impact</h3>
                    <p className="text-sm text-foreground leading-relaxed">{finding.impact}</p>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Remediation</h3>
                    <p className="text-sm text-foreground leading-relaxed">{finding.remediation}</p>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Details</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        ['Category', capitalize(finding.category.replace('_', ' '))],
                        ['Asset Type', capitalize(finding.assetType)],
                        ['Namespace', finding.namespace],
                        ['Cluster', finding.clusterName],
                        ['Environment', capitalize(finding.environment)],
                        ['Owner', finding.owner],
                        ['First Seen', formatDateTime(finding.firstSeen)],
                        ['Last Seen', formatDateTime(finding.lastSeen)],
                      ].map(([k, v]) => (
                        <div key={k} className="bg-muted/50 rounded-lg p-2.5">
                          <p className="text-[10px] text-muted-foreground mb-0.5">{k}</p>
                          <p className="text-xs text-foreground font-medium">{v}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  {finding.cveIds.length > 0 && (
                    <div>
                      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">CVE IDs</h3>
                      <div className="flex flex-wrap gap-1.5">
                        {finding.cveIds.map(cve => (
                          <Badge key={cve} variant="outline" className="text-[11px] text-orange-400 border-orange-500/30">
                            {cve}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="evidence" className="p-5 space-y-4 mt-0">
                  {finding.evidence.map((ev, i) => (
                    <div key={i} className="border border-border rounded-lg overflow-hidden">
                      <div className="flex items-center justify-between px-3 py-2 bg-muted/50 border-b border-border">
                        <span className="text-xs font-medium text-foreground">{ev.label}</span>
                        <span className="text-[10px] text-muted-foreground">{timeAgo(ev.timestamp)}</span>
                      </div>
                      <pre className="p-3 text-[11px] text-muted-foreground font-mono overflow-x-auto whitespace-pre-wrap">{ev.content}</pre>
                    </div>
                  ))}
                  {finding.evidence.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-8">No evidence collected yet.</p>
                  )}
                </TabsContent>

                <TabsContent value="history" className="p-5 mt-0">
                  <div className="space-y-4">
                    {finding.history.map((event, i) => (
                      <div key={event.id} className="relative flex gap-3">
                        {i < finding.history.length - 1 && (
                          <div className="absolute left-[11px] top-6 bottom-0 w-px bg-border" />
                        )}
                        <div className="w-6 h-6 rounded-full bg-muted border border-border flex items-center justify-center shrink-0 z-10">
                          <div className="w-2 h-2 rounded-full bg-[#06b6d4]" />
                        </div>
                        <div className="flex-1 pb-4">
                          <p className="text-xs font-medium text-foreground">{event.action}</p>
                          <div className="flex gap-2 mt-0.5">
                            <span className="text-[10px] text-muted-foreground">{event.actor}</span>
                            <span className="text-[10px] text-muted-foreground">•</span>
                            <span className="text-[10px] text-muted-foreground">{timeAgo(event.timestamp)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="notes" className="p-5 mt-0">
                  <div className="rounded-lg border border-dashed border-border p-6 text-center">
                    <p className="text-sm text-muted-foreground">No notes yet. Add notes to collaborate with your team.</p>
                    <button className="mt-3 text-xs text-[#06b6d4] hover:text-[#0891b2]">+ Add note</button>
                  </div>
                </TabsContent>
              </ScrollArea>
            </Tabs>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
