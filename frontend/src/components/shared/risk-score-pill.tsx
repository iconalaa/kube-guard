import { cn, getRiskColor } from '@/lib/utils'

interface RiskScorePillProps {
  score: number
  size?: 'sm' | 'md'
}

export function RiskScorePill({ score, size = 'sm' }: RiskScorePillProps) {
  const color = getRiskColor(score)
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded font-bold font-mono border',
        size === 'sm' ? 'text-[10px] px-1.5 min-w-[32px] py-0.5' : 'text-xs px-2 min-w-[40px] py-1'
      )}
      style={{ color, borderColor: `${color}40`, backgroundColor: `${color}18` }}
    >
      {score}
    </span>
  )
}
