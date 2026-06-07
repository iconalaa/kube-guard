'use client'

import { AttackGraph } from '@/components/attack-paths/attack-graph'
import { AttackNodeDetailPanel } from '@/components/attack-paths/attack-node-detail-panel'

export default function AttackPathsPage() {
  return (
    <div className="h-[calc(100vh-0px)] w-full relative">
      {/* Legend overlay */}
      <div className="absolute bottom-8 left-4 z-10 bg-card/90 backdrop-blur border border-border rounded-xl p-3 space-y-1.5">
        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-2">Legend</p>
        {[
          { color: '#ef4444', label: 'Compromised node', dot: true },
          { color: '#f97316', label: 'Entry point', dot: true },
          { color: '#ef4444', label: 'Critical attack path', dot: false },
          { color: '#64748b', label: 'Data flow', dot: false },
        ].map(item => (
          <div key={item.label} className="flex items-center gap-2">
            {item.dot ? (
              <div className="w-3 h-3 rounded border-2" style={{ borderColor: item.color, backgroundColor: `${item.color}20` }} />
            ) : (
              <div className="w-5 h-0.5" style={{ backgroundColor: item.color, borderStyle: 'dashed' }} />
            )}
            <span className="text-[10px] text-muted-foreground">{item.label}</span>
          </div>
        ))}
      </div>

      {/* Title overlay */}
      <div className="absolute top-4 left-4 z-10 bg-card/90 backdrop-blur border border-border rounded-xl px-3 py-2">
        <h1 className="text-sm font-semibold text-foreground">Attack Paths</h1>
        <p className="text-[11px] text-muted-foreground">Click nodes to explore</p>
      </div>

      <AttackGraph />
      <AttackNodeDetailPanel />
    </div>
  )
}
