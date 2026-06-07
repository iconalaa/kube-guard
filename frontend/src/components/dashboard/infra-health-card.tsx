import { cn } from '@/lib/utils'
import { LucideIcon } from 'lucide-react'

interface InfraHealthCardProps {
  icon: LucideIcon
  label: string
  total: number
  healthy?: number
  degraded?: number
  critical?: number
  color: string
}

export function InfraHealthCard({ icon: Icon, label, total, healthy = 0, degraded = 0, critical = 0, color }: InfraHealthCardProps) {
  const healthPercent = total > 0 ? Math.round((healthy / total) * 100) : 100

  return (
    <div className="bg-card border border-border rounded-xl p-4 hover:border-[#1e2330] transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
            <Icon className="w-4 h-4" style={{ color }} />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-xl font-bold text-foreground">{total.toLocaleString()}</p>
          </div>
        </div>
        <span className="text-[10px] font-medium" style={{ color: healthPercent >= 90 ? '#10b981' : healthPercent >= 70 ? '#f59e0b' : '#ef4444' }}>
          {healthPercent}%
        </span>
      </div>

      <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all"
          style={{
            width: `${healthPercent}%`,
            backgroundColor: healthPercent >= 90 ? '#10b981' : healthPercent >= 70 ? '#f59e0b' : '#ef4444'
          }}
        />
      </div>

      {(degraded > 0 || critical > 0) && (
        <div className="flex gap-2 mt-2">
          {degraded > 0 && <span className="text-[10px] text-yellow-400">{degraded} degraded</span>}
          {critical > 0 && <span className="text-[10px] text-red-400">{critical} critical</span>}
        </div>
      )}
    </div>
  )
}
