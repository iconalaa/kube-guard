'use client'

import { KpiMetric } from '@/types'
import { MiniSparkline } from '@/components/shared/mini-sparkline'
import { TrendIndicator } from '@/components/shared/trend-indicator'
import { Server, Cloud, AlertTriangle, ShieldAlert, CheckCircle, Siren } from 'lucide-react'
import { cn } from '@/lib/utils'

const iconMap: Record<string, React.ElementType> = {
  server: Server,
  cloud: Cloud,
  'alert-triangle': AlertTriangle,
  'shield-alert': ShieldAlert,
  'check-circle': CheckCircle,
  siren: Siren,
}

interface KpiCardProps {
  metric: KpiMetric
}

export function KpiCard({ metric }: KpiCardProps) {
  const Icon = iconMap[metric.icon] ?? Server

  return (
    <div className="bg-card border border-border rounded-xl p-4 flex flex-col gap-3 hover:border-[#1e2330] transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${metric.color}20` }}
          >
            <Icon className="w-3.5 h-3.5" style={{ color: metric.color }} />
          </div>
          <span className="text-xs text-muted-foreground font-medium">{metric.label}</span>
        </div>
        <TrendIndicator value={metric.trend} isGood={metric.trendIsGood} />
      </div>

      <div className="flex items-end justify-between gap-2">
        <span className={cn('text-2xl font-bold tracking-tight')} style={{ color: metric.color }}>
          {metric.value}
          {metric.unit && <span className="text-base ml-0.5">{metric.unit}</span>}
        </span>
        <div className="w-24 h-8 shrink-0">
          <MiniSparkline data={metric.sparklineData} color={metric.color} />
        </div>
      </div>
    </div>
  )
}
