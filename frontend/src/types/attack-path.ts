import { Severity } from './finding'

export type AttackNodeType =
  | 'internet'
  | 'ingress'
  | 'service'
  | 'pod'
  | 'k8sNode'
  | 'secret'
  | 'database'
  | 'user'
  | 'serviceAccount'

export interface AttackNodeData {
  label: string
  nodeType: AttackNodeType
  riskScore: number
  namespace?: string
  clusterId?: string
  findingCount: number
  findingIds: string[]
  description: string
  mitigations: string[]
  isCompromised: boolean
  isEntryPoint: boolean
  ip?: string
  image?: string
}

export interface AttackGraphNode {
  id: string
  type: string
  position: { x: number; y: number }
  data: AttackNodeData
}

export interface AttackEdgeData {
  riskLevel: Severity
  technique: string
  description: string
}

export interface AttackGraphEdge {
  id: string
  source: string
  target: string
  type: 'attackEdge' | 'dataFlowEdge'
  label?: string
  animated: boolean
  data: AttackEdgeData
}
