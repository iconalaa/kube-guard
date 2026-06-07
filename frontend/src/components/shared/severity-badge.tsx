import { cn } from '@/lib/utils'
import { Severity } from '@/types'

const config: Record<Severity, { label: string; className: string }> = {
  critical: { label: 'Critical', className: 'bg-red-500/15 text-red-400 border-red-500/30' },
  high:     { label: 'High',     className: 'bg-orange-500/15 text-orange-400 border-orange-500/30' },
  medium:   { label: 'Medium',   className: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30' },
  low:      { label: 'Low',      className: 'bg-blue-500/15 text-blue-400 border-blue-500/30' },
  info:     { label: 'Info',     className: 'bg-purple-500/15 text-purple-400 border-purple-500/30' },
}

interface SeverityBadgeProps {
  severity: Severity
  size?: 'sm' | 'md'
}

export function SeverityBadge({ severity, size = 'sm' }: SeverityBadgeProps) {
  const { label, className } = config[severity] ?? config.info
  return (
    <span className={cn(
      'inline-flex items-center rounded border font-medium',
      size === 'sm' ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2 py-0.5',
      className
    )}>
      {label}
    </span>
  )
}
