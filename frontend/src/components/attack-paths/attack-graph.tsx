'use client'

import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  ReactFlowProvider,
  EdgeProps,
  getBezierPath,
  useEdgesState,
  useNodesState,
  useReactFlow,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { useEffect } from 'react'
import { useAttackPaths } from '@/lib/hooks/use-attack-paths'
import { useAttackPathsStore } from '@/store/attack-paths-store'
import {
  InternetNode, IngressNode, ServiceNode, PodNode, K8sNodeNode,
  SecretNode, DatabaseNode, UserNode, ServiceAccountNode
} from './nodes/custom-nodes'
import { Skeleton } from '@/components/ui/skeleton'

const nodeTypes = {
  internet: InternetNode,
  ingress: IngressNode,
  service: ServiceNode,
  pod: PodNode,
  k8sNode: K8sNodeNode,
  secret: SecretNode,
  database: DatabaseNode,
  user: UserNode,
  serviceAccount: ServiceAccountNode,
}

function AttackEdge({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data, markerEnd }: EdgeProps) {
  const [edgePath] = getBezierPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition })
  const color = data?.riskLevel === 'critical' ? '#ef4444' : data?.riskLevel === 'high' ? '#f97316' : '#64748b'

  return (
    <g>
      <path
        id={id}
        className="react-flow__edge-path"
        d={edgePath}
        strokeWidth={2}
        stroke={color}
        strokeDasharray="5 3"
        fill="none"
        markerEnd={markerEnd}
        opacity={0.8}
      />
    </g>
  )
}

const edgeTypes = { attackEdge: AttackEdge, dataFlowEdge: AttackEdge }

function FlowInner() {
  const { data, isLoading } = useAttackPaths()
  const selectNode = useAttackPathsStore(s => s.selectNode)
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const { fitView } = useReactFlow()

  useEffect(() => {
    if (data) {
      setNodes(data.nodes as any)
      setEdges(data.edges as any)
      setTimeout(() => fitView({ padding: 0.15, duration: 400 }), 100)
    }
  }, [data, setNodes, setEdges, fitView])

  if (isLoading) return <Skeleton className="w-full h-full rounded-none" />

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      onNodeClick={(_, node) => selectNode(node.id)}
      fitView
      fitViewOptions={{ padding: 0.15 }}
      minZoom={0.3}
      maxZoom={2}
      defaultEdgeOptions={{ type: 'attackEdge' }}
      proOptions={{ hideAttribution: true }}
    >
      <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="#1e2330" />
      <Controls className="rounded-lg" />
      <MiniMap
        nodeColor={(node) => {
          const data = node.data as any
          return data?.isCompromised ? '#ef4444' : data?.isEntryPoint ? '#f97316' : '#1e2330'
        }}
        maskColor="rgba(10,11,14,0.85)"
      />
    </ReactFlow>
  )
}

export function AttackGraph() {
  return (
    <ReactFlowProvider>
      <FlowInner />
    </ReactFlowProvider>
  )
}
