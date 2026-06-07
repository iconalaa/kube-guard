'use client'

import { useState } from 'react'
import { useClusters } from '@/lib/hooks/use-assets'
import { useAssetsStore } from '@/store/assets-store'
import { Cluster, Namespace, Deployment, Pod } from '@/types'
import { SeverityBadge } from '@/components/shared/severity-badge'
import { RiskScorePill } from '@/components/shared/risk-score-pill'
import { StatusDot } from '@/components/shared/status-dot'
import { Skeleton } from '@/components/ui/skeleton'
import { Input } from '@/components/ui/input'
import { ChevronRight, ChevronDown, Search, Server, Layout, Box, Container, Cloud } from 'lucide-react'
import { cn, timeAgo } from '@/lib/utils'

function TreeNode({ id, icon: Icon, label, status, children, depth = 0, onSelect, selected }: {
  id: string; icon: React.ElementType; label: string; status: string;
  children?: React.ReactNode; depth?: number; onSelect: () => void; selected: boolean
}) {
  const { expandedNodes, toggleNode } = useAssetsStore()
  const isExpanded = expandedNodes.has(id)
  const hasChildren = !!children

  return (
    <div>
      <div
        className={cn(
          'flex items-center gap-1.5 py-1.5 px-2 rounded-md cursor-pointer text-xs transition-colors group',
          selected ? 'bg-[#06b6d4]/10 text-[#06b6d4]' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
        )}
        style={{ paddingLeft: `${8 + depth * 16}px` }}
        onClick={onSelect}
      >
        {hasChildren ? (
          <button
            className="w-3 h-3 shrink-0 text-muted-foreground"
            onClick={(e) => { e.stopPropagation(); toggleNode(id) }}
          >
            {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </button>
        ) : <span className="w-3 shrink-0" />}
        <StatusDot status={status} size="sm" />
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span className="truncate flex-1">{label}</span>
      </div>
      {hasChildren && isExpanded && children}
    </div>
  )
}

export default function AssetsPage() {
  const { data: clusters, isLoading } = useClusters()
  const { selectedAssetId, selectAsset, searchQuery, setSearchQuery } = useAssetsStore()

  const selectedCluster = clusters?.find(c => c.id === selectedAssetId)
  const selectedPod = clusters?.flatMap(c => c.namespaces.flatMap(n => n.deployments.flatMap(d => d.pods))).find(p => p.id === selectedAssetId)

  return (
    <div className="flex h-[calc(100vh-0px)] overflow-hidden">
      {/* Left tree */}
      <div className="w-72 shrink-0 border-r border-border flex flex-col bg-card/50">
        <div className="p-3 border-b border-border">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search assets..."
              className="pl-8 h-8 text-xs bg-muted border-border"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {isLoading ? (
            <div className="space-y-2 p-2">
              {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-7 w-full" />)}
            </div>
          ) : (
            clusters?.map(cluster => (
              <TreeNode
                key={cluster.id}
                id={cluster.id}
                icon={Cloud}
                label={cluster.name}
                status={cluster.status}
                depth={0}
                selected={selectedAssetId === cluster.id}
                onSelect={() => selectAsset(cluster.id, 'cluster')}
              >
                {cluster.namespaces.map(ns => (
                  <TreeNode
                    key={ns.id}
                    id={ns.id}
                    icon={Layout}
                    label={ns.name}
                    status={ns.status}
                    depth={1}
                    selected={selectedAssetId === ns.id}
                    onSelect={() => selectAsset(ns.id, 'namespace')}
                  >
                    {ns.deployments.map(dep => (
                      <TreeNode
                        key={dep.id}
                        id={dep.id}
                        icon={Server}
                        label={dep.name}
                        status={dep.readyReplicas === dep.replicas ? 'healthy' : 'degraded'}
                        depth={2}
                        selected={selectedAssetId === dep.id}
                        onSelect={() => selectAsset(dep.id, 'deployment')}
                      >
                        {dep.pods.map(pod => (
                          <TreeNode
                            key={pod.id}
                            id={pod.id}
                            icon={Box}
                            label={pod.name}
                            status={pod.status === 'Running' ? 'healthy' : pod.status === 'Pending' ? 'degraded' : 'critical'}
                            depth={3}
                            selected={selectedAssetId === pod.id}
                            onSelect={() => selectAsset(pod.id, 'pod')}
                          />
                        ))}
                      </TreeNode>
                    ))}
                  </TreeNode>
                ))}
              </TreeNode>
            ))
          )}
        </div>
      </div>

      {/* Main detail panel */}
      <div className="flex-1 overflow-y-auto p-6">
        {!selectedAssetId ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Server className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-sm font-medium text-muted-foreground">Select an asset from the tree</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Click any cluster, namespace, or pod to view details</p>
            </div>
          </div>
        ) : selectedCluster ? (
          <ClusterDetail cluster={selectedCluster} />
        ) : selectedPod ? (
          <PodDetail pod={selectedPod} />
        ) : (
          <div className="text-sm text-muted-foreground">Select an asset to see details.</div>
        )}
      </div>
    </div>
  )
}

function ClusterDetail({ cluster }: { cluster: Cluster }) {
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-xl font-semibold text-foreground">{cluster.name}</h1>
          <StatusDot status={cluster.status} pulse />
          <RiskScorePill score={cluster.riskScore} size="md" />
        </div>
        <p className="text-sm text-muted-foreground">{cluster.provider} · {cluster.region} · Kubernetes {cluster.version}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Nodes', value: cluster.nodeCount },
          { label: 'Pods', value: cluster.podCount },
          { label: 'Namespaces', value: cluster.namespaceCount },
          { label: 'Containers', value: cluster.containerCount },
        ].map(({ label, value }) => (
          <div key={label} className="bg-card border border-border rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-foreground">{value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-border">
          <h3 className="text-sm font-semibold text-foreground">Namespaces</h3>
        </div>
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Name</th>
              <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Status</th>
              <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Pods</th>
              <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Deployments</th>
            </tr>
          </thead>
          <tbody>
            {cluster.namespaces.map(ns => (
              <tr key={ns.id} className="border-b border-border/50">
                <td className="px-4 py-2.5 font-mono text-foreground">{ns.name}</td>
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <StatusDot status={ns.status} />
                    <span className="capitalize text-muted-foreground">{ns.status}</span>
                  </div>
                </td>
                <td className="px-4 py-2.5 text-muted-foreground">{ns.podCount}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{ns.deployments.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function PodDetail({ pod }: { pod: Pod }) {
  const statusColors: Record<string, string> = { Running: 'text-[#10b981]', Pending: 'text-[#f59e0b]', Failed: 'text-[#ef4444]', CrashLoopBackOff: 'text-[#ef4444]' }
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-xl font-semibold text-foreground font-mono">{pod.name}</h1>
          <RiskScorePill score={pod.riskScore} size="md" />
        </div>
        <p className={cn('text-sm font-medium', statusColors[pod.status])}>{pod.status}</p>
        <p className="text-xs text-muted-foreground mt-0.5">Node: {pod.nodeName} · IP: {pod.ip} · NS: {pod.namespace}</p>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3">Containers ({pod.containers.length})</h3>
        <div className="space-y-3">
          {pod.containers.map(c => (
            <div key={c.id} className="bg-card border border-border rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-foreground">{c.name}</p>
                <RiskScorePill score={c.riskScore} />
              </div>
              <p className="text-xs text-muted-foreground font-mono mb-3">{c.image}:{c.imageTag}</p>
              <div className="flex gap-3">
                {Object.entries(c.vulnerabilities).filter(([, v]) => v > 0).map(([k, v]) => (
                  <SeverityBadge key={k} severity={k as any} />
                ))}
                {c.privileged && <span className="text-[10px] text-red-400 border border-red-500/30 bg-red-500/10 px-1.5 py-0.5 rounded">privileged</span>}
                {c.runAsRoot && <span className="text-[10px] text-orange-400 border border-orange-500/30 bg-orange-500/10 px-1.5 py-0.5 rounded">root</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
