import { cn } from '@/lib/utils'
import { AttackNodeData } from '@/types'

interface BaseNodeProps {
  data: AttackNodeData
  icon: React.ReactNode
  color: string
  label?: string
  selected?: boolean
}

export function BaseNode({ data, icon, color, selected }: BaseNodeProps) {
  return (
    <div
      className={cn(
        'relative flex flex-col items-center gap-1.5 select-none cursor-pointer',
        selected && 'scale-105'
      )}
    >
      <div
        className={cn(
          'w-12 h-12 rounded-xl flex items-center justify-center border-2 transition-all duration-200 shadow-lg',
          data.isCompromised
            ? 'border-red-500 bg-red-500/20 shadow-red-500/30'
            : data.isEntryPoint
            ? 'border-orange-500 bg-orange-500/20 shadow-orange-500/30'
            : selected
            ? 'border-[#06b6d4] bg-[#06b6d4]/20 shadow-[#06b6d4]/20'
            : 'border-border bg-card shadow-black/20'
        )}
        style={{ borderColor: data.isCompromised ? undefined : data.isEntryPoint ? undefined : selected ? undefined : color + '40', backgroundColor: data.isCompromised ? undefined : data.isEntryPoint ? undefined : `${color}18` }}
      >
        <div style={{ color: data.isCompromised ? '#ef4444' : data.isEntryPoint ? '#f97316' : color }}>
          {icon}
        </div>
      </div>

      {data.findingCount > 0 && (
        <div className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-500 flex items-center justify-center text-[9px] font-bold text-white">
          {data.findingCount}
        </div>
      )}

      <div className="text-center">
        <p className="text-[11px] font-medium text-foreground max-w-[90px] truncate">{data.label}</p>
        {data.riskScore > 0 && (
          <p
            className="text-[9px] font-bold"
            style={{ color: data.riskScore >= 80 ? '#ef4444' : data.riskScore >= 60 ? '#f97316' : '#eab308' }}
          >
            {data.riskScore}
          </p>
        )}
      </div>
    </div>
  )
}
