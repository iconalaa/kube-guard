'use client'

import { useKpiMetrics, useInfraStats, useRecentFindings, useFindingsChartData } from '@/lib/hooks/use-dashboard'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { FindingsDonutChart } from '@/components/dashboard/findings-donut-chart'
import { FindingsBarChart } from '@/components/dashboard/findings-bar-chart'
import { RiskTrendChart } from '@/components/dashboard/risk-trend-chart'
import { VulnerabilityAreaChart } from '@/components/dashboard/vulnerability-area-chart'
import { InfraHealthCard } from '@/components/dashboard/infra-health-card'
import { RecentFindingsTable } from '@/components/dashboard/recent-findings-table'
import { FindingDrawer } from '@/components/findings/finding-drawer'
import { Skeleton } from '@/components/ui/skeleton'
import { Server, Cpu, Box, Container, Image, Layout } from 'lucide-react'

export default function DashboardPage() {
  const { data: kpis, isLoading: kpisLoading } = useKpiMetrics()
  const { data: infraStats, isLoading: infraLoading } = useInfraStats()
  const { data: recentFindings, isLoading: findingsLoading } = useRecentFindings()
  const { data: chartData, isLoading: chartsLoading } = useFindingsChartData()

  return (
    <div className="p-6 space-y-6 max-w-[1600px]">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Security overview across all clusters</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpisLoading
          ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-[100px] rounded-xl" />)
          : kpis?.map(metric => <KpiCard key={metric.id} metric={metric} />)
        }
      </div>

      {/* Charts 2×2 */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {chartsLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[280px] rounded-xl" />)
        ) : chartData ? (
          <>
            <FindingsDonutChart data={chartData.bySeverity} />
            <FindingsBarChart data={chartData.categoryData} />
            <RiskTrendChart data={chartData.riskTrend} />
            <VulnerabilityAreaChart data={chartData.vulnGrowth} />
          </>
        ) : null}
      </div>

      {/* Infrastructure Health */}
      <div>
        <h2 className="text-sm font-semibold text-foreground mb-3">Infrastructure Health</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
          {infraLoading
            ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-[100px] rounded-xl" />)
            : infraStats && <>
              <InfraHealthCard icon={Server} label="Clusters" total={infraStats.clusters.total} healthy={infraStats.clusters.healthy} degraded={infraStats.clusters.degraded} critical={infraStats.clusters.critical} color="#06b6d4" />
              <InfraHealthCard icon={Cpu} label="Nodes" total={infraStats.nodes.total} healthy={infraStats.nodes.healthy} degraded={infraStats.nodes.degraded} critical={infraStats.nodes.critical} color="#10b981" />
              <InfraHealthCard icon={Box} label="Pods" total={infraStats.pods.total} healthy={infraStats.pods.running} degraded={infraStats.pods.pending} critical={infraStats.pods.failed} color="#8b5cf6" />
              <InfraHealthCard icon={Container} label="Containers" total={infraStats.containers.total} healthy={infraStats.containers.healthy} critical={infraStats.containers.atRisk} color="#f97316" />
              <InfraHealthCard icon={Image} label="Images" total={infraStats.images.total} healthy={infraStats.images.total - infraStats.images.vulnerable} critical={infraStats.images.vulnerable} color="#eab308" />
              <InfraHealthCard icon={Layout} label="Namespaces" total={infraStats.namespaces.total} healthy={infraStats.namespaces.total} color="#3b82f6" />
            </>
          }
        </div>
      </div>

      {/* Recent Findings */}
      {findingsLoading
        ? <Skeleton className="h-[300px] rounded-xl" />
        : recentFindings && <RecentFindingsTable findings={recentFindings} />
      }

      <FindingDrawer />
    </div>
  )
}
