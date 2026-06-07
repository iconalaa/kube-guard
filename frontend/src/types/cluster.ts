export type ClusterStatus = 'healthy' | 'degraded' | 'critical' | 'unknown'
export type Provider = 'EKS' | 'GKE' | 'AKS' | 'self-managed'
export type Environment = 'production' | 'staging' | 'development'
export type PodStatus = 'Running' | 'Pending' | 'Failed' | 'CrashLoopBackOff' | 'Terminating'

export interface Container {
  id: string
  name: string
  image: string
  imageTag: string
  vulnerabilities: { critical: number; high: number; medium: number; low: number }
  privileged: boolean
  runAsRoot: boolean
  riskScore: number
}

export interface Pod {
  id: string
  name: string
  deploymentId: string
  status: PodStatus
  containers: Container[]
  riskScore: number
  nodeName: string
  namespace: string
  createdAt: string
  ip: string
}

export interface Deployment {
  id: string
  name: string
  namespaceId: string
  replicas: number
  readyReplicas: number
  image: string
  riskScore: number
  pods: Pod[]
}

export interface Namespace {
  id: string
  name: string
  clusterId: string
  status: ClusterStatus
  podCount: number
  deployments: Deployment[]
}

export interface Cluster {
  id: string
  name: string
  provider: Provider
  version: string
  status: ClusterStatus
  riskScore: number
  nodeCount: number
  podCount: number
  namespaceCount: number
  containerCount: number
  imageCount: number
  region: string
  environment: Environment
  lastSeen: string
  namespaces: Namespace[]
}

export interface InfraStats {
  clusters: { total: number; healthy: number; degraded: number; critical: number }
  nodes: { total: number; healthy: number; degraded: number; critical: number }
  pods: { total: number; running: number; pending: number; failed: number }
  containers: { total: number; healthy: number; atRisk: number }
  images: { total: number; vulnerable: number }
  namespaces: { total: number }
}
