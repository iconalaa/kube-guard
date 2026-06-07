import { cn, getStatusColor } from '@/lib/utils'

interface StatusDotProps {
  status: string
  pulse?: boolean
  size?: 'sm' | 'md'
}

export function StatusDot({ status, pulse = false, size = 'sm' }: StatusDotProps) {
  const color = getStatusColor(status)
  const active = ['active', 'open', 'investigating', 'error', 'critical'].includes(status)

  return (
    <span className="relative inline-flex">
      {(pulse || active) && (
        <span
          className={cn('absolute inline-flex rounded-full opacity-75', size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5', 'animate-ping')}
          style={{ backgroundColor: color }}
        />
      )}
      <span
        className={cn('relative inline-flex rounded-full', size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5')}
        style={{ backgroundColor: color }}
      />
    </span>
  )
}
