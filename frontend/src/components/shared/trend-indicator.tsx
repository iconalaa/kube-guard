import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'

interface TrendIndicatorProps {
  value: number
  isGood?: boolean
  size?: 'sm' | 'md'
}

export function TrendIndicator({ value, isGood = true, size = 'sm' }: TrendIndicatorProps) {
  if (value === 0) {
    return (
      <span className={cn('inline-flex items-center gap-0.5 text-muted-foreground', size === 'sm' ? 'text-[10px]' : 'text-xs')}>
        <Minus className="w-3 h-3" />
        0%
      </span>
    )
  }

  const isPositive = value > 0
  const good = isGood ? isPositive : !isPositive
  const color = good ? 'text-[#10b981]' : 'text-[#ef4444]'

  return (
    <span className={cn('inline-flex items-center gap-0.5 font-medium', color, size === 'sm' ? 'text-[10px]' : 'text-xs')}>
      {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
      {isPositive ? '+' : ''}{value.toFixed(1)}%
    </span>
  )
}
