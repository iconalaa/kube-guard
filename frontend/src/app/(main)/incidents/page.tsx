'use client'

import { useState } from 'react'
import { useIncidents } from '@/lib/hooks/use-incidents'
import { Incident } from '@/types'
import { SeverityBadge } from '@/components/shared/severity-badge'
import { StatusDot } from '@/components/shared/status-dot'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { cn, timeAgo, formatDateTime } from '@/lib/utils'

export default function IncidentsPage() {
  const { data: incidents, isLoading } = useIncidents()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const selected = incidents?.find(i => i.id === selectedId) ?? incidents?.[0] ?? null

  const typeColors: Record<string, string> = {
    detection: 'text-[#ef4444] border-[#ef4444]/30 bg-[#ef4444]/10',
    escalation: 'text-[#f97316] border-[#f97316]/30 bg-[#f97316]/10',
    action: 'text-[#06b6d4] border-[#06b6d4]/30 bg-[#06b6d4]/10',
    update: 'text-[#8b5cf6] border-[#8b5cf6]/30 bg-[#8b5cf6]/10',
    resolution: 'text-[#10b981] border-[#10b981]/30 bg-[#10b981]/10',
  }

  return (
    <div className="flex h-[calc(100vh-0px)] overflow-hidden">
      {/* Left timeline */}
      <div className="w-96 shrink-0 border-r border-border flex flex-col bg-card/30">
        <div className="px-4 py-3 border-b border-border shrink-0">
          <h1 className="text-base font-semibold text-foreground">Incidents</h1>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {incidents?.filter(i => i.status !== 'resolved').length ?? 0} active
          </p>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-3 space-y-2">
            {isLoading
              ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)
              : incidents?.map(incident => (
                <button
                  key={incident.id}
                  onClick={() => setSelectedId(incident.id)}
                  className={cn(
                    'w-full text-left p-3 rounded-xl border transition-all',
                    (selectedId === incident.id || (!selectedId && incident === incidents[0]))
                      ? 'border-[#06b6d4]/50 bg-[#06b6d4]/5'
                      : 'border-border bg-card/50 hover:border-border hover:bg-card'
                  )}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <SeverityBadge severity={incident.severity} />
                    <div className="flex items-center gap-1.5">
                      <StatusDot status={incident.status} pulse={incident.status === 'active'} />
                      <span className="text-[10px] text-muted-foreground capitalize">{incident.status}</span>
                    </div>
                  </div>
                  <p className="text-xs font-medium text-foreground leading-snug mb-1 line-clamp-2">{incident.title}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground">{incident.clusterName}</span>
                    <span className="text-[10px] text-muted-foreground">{timeAgo(incident.createdAt)}</span>
                  </div>
                </button>
              ))
            }
          </div>
        </ScrollArea>
      </div>

      {/* Right detail */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {selected ? (
          <>
            <div className="px-6 py-4 border-b border-border shrink-0">
              <div className="flex items-center gap-3 mb-2">
                <SeverityBadge severity={selected.severity} size="md" />
                <div className="flex items-center gap-1.5">
                  <StatusDot status={selected.status} pulse={selected.status === 'active'} />
                  <span className="text-xs text-muted-foreground capitalize">{selected.status}</span>
                </div>
              </div>
              <h2 className="text-base font-semibold text-foreground">{selected.title}</h2>
              <p className="text-xs text-muted-foreground mt-1">
                {selected.clusterName} · Assigned to {selected.assignedTo ?? 'Unassigned'} · {timeAgo(selected.createdAt)}
              </p>
            </div>

            <Tabs defaultValue="timeline" className="flex-1 flex flex-col min-h-0">
              <TabsList className="shrink-0 px-6 pt-3 pb-0 bg-transparent border-b border-border rounded-none justify-start gap-1 h-auto">
                {['timeline', 'assets', 'findings', 'comments'].map(tab => (
                  <TabsTrigger
                    key={tab}
                    value={tab}
                    className="capitalize text-xs px-3 py-2 data-[state=active]:bg-muted rounded-md"
                  >
                    {tab}
                  </TabsTrigger>
                ))}
              </TabsList>

              <ScrollArea className="flex-1">
                <TabsContent value="timeline" className="p-6 mt-0">
                  <div className="space-y-0">
                    {selected.timeline.map((event, i) => (
                      <div key={event.id} className="relative flex gap-4 pb-6">
                        {i < selected.timeline.length - 1 && (
                          <div className="absolute left-[15px] top-7 bottom-0 w-px bg-border" />
                        )}
                        <div className={cn('w-8 h-8 rounded-full flex items-center justify-center shrink-0 border text-[10px] font-bold z-10', typeColors[event.type])}>
                          {event.type.slice(0, 1).toUpperCase()}
                        </div>
                        <div className="flex-1 pt-1">
                          <div className="flex items-center gap-2 mb-0.5">
                            <p className="text-xs font-semibold text-foreground">{event.title}</p>
                            {event.automated && <span className="text-[9px] px-1 py-0.5 rounded bg-muted text-muted-foreground border border-border">auto</span>}
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">{event.description}</p>
                          <p className="text-[10px] text-muted-foreground/60 mt-1">{event.actor} · {formatDateTime(event.timestamp)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="assets" className="p-6 mt-0">
                  <div className="space-y-2">
                    {selected.relatedAssetIds.length === 0
                      ? <p className="text-sm text-muted-foreground">No related assets.</p>
                      : selected.relatedAssetIds.map(id => (
                        <div key={id} className="flex items-center gap-2 p-2.5 bg-muted/50 rounded-lg border border-border">
                          <StatusDot status="critical" />
                          <span className="text-xs font-mono text-foreground">{id}</span>
                        </div>
                      ))
                    }
                  </div>
                </TabsContent>

                <TabsContent value="findings" className="p-6 mt-0">
                  <div className="space-y-2">
                    {selected.relatedFindingIds.length === 0
                      ? <p className="text-sm text-muted-foreground">No related findings.</p>
                      : selected.relatedFindingIds.map(id => (
                        <div key={id} className="flex items-center gap-2 p-2.5 bg-muted/50 rounded-lg border border-border">
                          <span className="text-xs font-mono text-muted-foreground">{id}</span>
                        </div>
                      ))
                    }
                  </div>
                </TabsContent>

                <TabsContent value="comments" className="p-6 mt-0">
                  <div className="space-y-4">
                    {selected.comments.map(c => (
                      <div key={c.id} className="flex gap-3">
                        <Avatar className="w-7 h-7 shrink-0">
                          <AvatarFallback className="text-[10px] bg-[#06b6d4]/20 text-[#06b6d4]">{c.initials}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 bg-muted/50 rounded-xl px-3 py-2.5">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[11px] font-medium text-foreground">{c.author}</span>
                            <span className="text-[10px] text-muted-foreground">{timeAgo(c.timestamp)}</span>
                          </div>
                          <p className="text-xs text-foreground leading-relaxed">{c.content}</p>
                        </div>
                      </div>
                    ))}
                    {selected.comments.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-6">No comments yet.</p>
                    )}
                  </div>
                </TabsContent>
              </ScrollArea>
            </Tabs>
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
            Select an incident to view details
          </div>
        )}
      </div>
    </div>
  )
}
