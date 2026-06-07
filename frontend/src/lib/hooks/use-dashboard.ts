import { useQuery } from '@tanstack/react-query'
import { fetchKpiMetrics } from '@/lib/mock-data/kpi-metrics'
import { fetchInfraStats } from '@/lib/mock-data/clusters'
import { mockFindings, getChartData } from '@/lib/mock-data/findings'

export function useKpiMetrics() {
  return useQuery({ queryKey: ['kpi-metrics'], queryFn: fetchKpiMetrics, staleTime: 60_000 })
}

export function useInfraStats() {
  return useQuery({ queryKey: ['infra-stats'], queryFn: fetchInfraStats, staleTime: 60_000 })
}

export function useRecentFindings() {
  return useQuery({
    queryKey: ['recent-findings'],
    queryFn: async () => {
      await new Promise(r => setTimeout(r, 300))
      return mockFindings.slice(0, 10)
    },
  })
}

export function useFindingsChartData() {
  return useQuery({
    queryKey: ['findings-chart'],
    queryFn: async () => {
      await new Promise(r => setTimeout(r, 200))
      return getChartData()
    },
  })
}
