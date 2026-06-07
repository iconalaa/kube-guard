'use client'

import { Sheet, SheetContent } from '@/components/ui/sheet'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { useAttackPathsStore } from '@/store/attack-paths-store'
import { mockAttackNodes } from '@/lib/mock-data/attack-paths'
import { mockFindings } from '@/lib/mock-data/findings'
import { SeverityBadge } from '@/components/shared/severity-badge'
import { RiskScorePill } from '@/components/shared/risk-score-pill'
import { X, ShieldAlert, CheckCircle2 } from 'lucide-react'

export function AttackNodeDetailPanel() {
  const { isDetailPanelOpen, selectedNodeId, closeDetailPanel } = useAttackPathsStore()
  const node = mockAttackNodes.find(n => n.id === selectedNodeId)

  if (!node) return null

  const relatedFindings = mockFindings.filter(f => node.data.findingIds.includes(f.id))

  return (
    <Sheet open={isDetailPanelOpen} onOpenChange={(open) => !open && closeDetailPanel()}>
      <SheetContent side="right" className="w-[400px] sm:w-[400px] p-0 bg-card border-l border-border flex flex-col">
        <div className="px-4 py-3 border-b border-border shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${node.data.isCompromised ? 'bg-red-500' : node.data.isEntryPoint ? 'bg-orange-500' : 'bg-[#06b6d4]'}`} />
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{node.data.nodeType}</span>
            </div>
            <div className="flex items-center gap-2">
              <RiskScorePill score={node.data.riskScore} />
              <button onClick={closeDetailPanel} className="text-muted-foreground hover:text-foreground transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <h2 className="text-sm font-semibold text-foreground mt-1">{node.data.label}</h2>
          {node.data.namespace && (
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Namespace: <span className="font-mono text-foreground">{node.data.namespace}</span>
            </p>
          )}

          {(node.data.isCompromised || node.data.isEntryPoint) && (
            <div className={`mt-2 text-[11px] flex items-center gap-1.5 px-2 py-1 rounded-md ${node.data.isCompromised ? 'bg-red-500/10 text-red-400' : 'bg-orange-500/10 text-orange-400'}`}>
              <ShieldAlert className="w-3 h-3" />
              {node.data.isCompromised ? 'Asset is compromised' : 'Attack entry point'}
            </div>
          )}
        </div>

        <ScrollArea className="flex-1">
          <div className="p-4 space-y-5">
            <div>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Description</h3>
              <p className="text-sm text-foreground leading-relaxed">{node.data.description}</p>
            </div>

            {relatedFindings.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                  Associated Findings ({relatedFindings.length})
                </h3>
                <div className="space-y-2">
                  {relatedFindings.map(f => (
                    <div key={f.id} className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg border border-border">
                      <SeverityBadge severity={f.severity} />
                      <p className="text-xs text-foreground flex-1 leading-snug">{f.title}</p>
                      <RiskScorePill score={f.riskScore} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                Recommended Mitigations
              </h3>
              <div className="space-y-1.5">
                {node.data.mitigations.map((m, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#10b981] mt-0.5 shrink-0" />
                    <p className="text-xs text-foreground leading-snug">{m}</p>
                  </div>
                ))}
              </div>
            </div>

            {node.data.image && (
              <div>
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Image</h3>
                <code className="text-[11px] text-muted-foreground font-mono bg-muted px-2 py-1 rounded">{node.data.image}</code>
              </div>
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}
