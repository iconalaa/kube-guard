import { KpiMetric } from '@/types'

const delay = (ms: number) => new Promise<void>(r => setTimeout(r, ms))

function genSparkline(base: number, variance: number, rising: boolean) {
  return Array.from({ length: 14 }, (_, i) => ({
    value: Math.round(base + (rising ? i * variance / 14 : -i * variance / 14) + (Math.sin(i) * variance * 0.3)),
    date: `Day ${i + 1}`,
  }))
}

export const mockKpiMetrics: KpiMetric[] = [
  {
    id: 'total-assets',
    label: 'Total Assets',
    value: 1247,
    trend: 12.3,
    trendIsGood: true,
    sparklineData: genSparkline(1100, 150, true),
    icon: 'server',
    color: '#06b6d4',
  },
  {
    id: 'active-clusters',
    label: 'Active Clusters',
    value: 8,
    trend: 1,
    trendIsGood: true,
    sparklineData: genSparkline(7, 1, true),
    icon: 'cloud',
    color: '#10b981',
  },
  {
    id: 'critical-findings',
    label: 'Critical Findings',
    value: 23,
    trend: -4.2,
    trendIsGood: true,
    sparklineData: genSparkline(27, 5, false),
    icon: 'alert-triangle',
    color: '#ef4444',
  },
  {
    id: 'high-findings',
    label: 'High Findings',
    value: 87,
    trend: 8.1,
    trendIsGood: false,
    sparklineData: genSparkline(80, 10, true),
    icon: 'shield-alert',
    color: '#f97316',
  },
  {
    id: 'compliance-score',
    label: 'Compliance Score',
    value: '81%',
    trend: 2.1,
    trendIsGood: true,
    sparklineData: genSparkline(79, 3, true),
    unit: '%',
    icon: 'check-circle',
    color: '#10b981',
  },
  {
    id: 'active-incidents',
    label: 'Active Incidents',
    value: 3,
    trend: -1,
    trendIsGood: true,
    sparklineData: genSparkline(4, 2, false),
    icon: 'siren',
    color: '#8b5cf6',
  },
]

export async function fetchKpiMetrics(): Promise<KpiMetric[]> {
  await delay(300)
  return mockKpiMetrics
}
