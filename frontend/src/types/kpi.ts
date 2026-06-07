export interface SparklineDataPoint {
  value: number
  date: string
}

export interface KpiMetric {
  id: string
  label: string
  value: number | string
  trend: number
  trendIsGood: boolean
  sparklineData: SparklineDataPoint[]
  unit?: string
  icon: string
  color: string
}
