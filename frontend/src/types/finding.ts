import { Environment } from './cluster'

export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info'
export type FindingStatus = 'open' | 'in_progress' | 'resolved' | 'accepted_risk' | 'false_positive'
export type FindingCategory =
  | 'vulnerability'
  | 'misconfiguration'
  | 'exposed_secret'
  | 'network_policy'
  | 'rbac'
  | 'image_security'
  | 'runtime_threat'

export type AssetType = 'cluster' | 'namespace' | 'pod' | 'container' | 'node' | 'image'

export interface EvidenceItem {
  type: 'config' | 'log' | 'command_output'
  label: string
  content: string
  timestamp: string
}

export interface HistoryEvent {
  id: string
  timestamp: string
  action: string
  actor: string
  type: 'created' | 'status_change' | 'assigned' | 'comment' | 'remediation'
}

export interface Finding {
  id: string
  title: string
  description: string
  severity: Severity
  category: FindingCategory
  status: FindingStatus
  riskScore: number
  assetId: string
  assetName: string
  assetType: AssetType
  namespace: string
  environment: Environment
  clusterId: string
  clusterName: string
  owner: string
  assignee: string | null
  firstSeen: string
  lastSeen: string
  cveIds: string[]
  remediation: string
  impact: string
  evidence: EvidenceItem[]
  history: HistoryEvent[]
  relatedFindingIds: string[]
}

export interface FindingsFilters {
  severity: Severity[]
  status: FindingStatus[]
  environment: Environment[]
  namespace: string[]
  assetType: AssetType[]
  assignee: string | null
  dateFrom: string | null
  dateTo: string | null
  search: string
}
