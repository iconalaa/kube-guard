import { Cluster, InfraStats } from '@/types'

const delay = (ms: number) => new Promise<void>(r => setTimeout(r, ms))

export const mockClusters: Cluster[] = [
  {
    id: 'cluster-prod-us-east',
    name: 'prod-us-east-1',
    provider: 'EKS',
    version: '1.29.2',
    status: 'degraded',
    riskScore: 72,
    nodeCount: 12,
    podCount: 142,
    namespaceCount: 8,
    containerCount: 289,
    imageCount: 34,
    region: 'us-east-1',
    environment: 'production',
    lastSeen: '2026-06-07T10:30:00Z',
    namespaces: [
      {
        id: 'ns-default',
        name: 'default',
        clusterId: 'cluster-prod-us-east',
        status: 'healthy',
        podCount: 12,
        deployments: [
          {
            id: 'deploy-api',
            name: 'api-server',
            namespaceId: 'ns-default',
            replicas: 3,
            readyReplicas: 3,
            image: 'api-server:v2.4.1',
            riskScore: 45,
            pods: [
              {
                id: 'pod-api-1',
                name: 'api-server-7d9f8b-xkp2m',
                deploymentId: 'deploy-api',
                status: 'Running',
                nodeName: 'node-1',
                namespace: 'default',
                ip: '10.0.1.14',
                createdAt: '2026-05-20T08:00:00Z',
                riskScore: 45,
                containers: [
                  {
                    id: 'c-api-main',
                    name: 'api',
                    image: 'api-server',
                    imageTag: 'v2.4.1',
                    vulnerabilities: { critical: 0, high: 2, medium: 5, low: 8 },
                    privileged: false,
                    runAsRoot: false,
                    riskScore: 45,
                  },
                ],
              },
            ],
          },
          {
            id: 'deploy-frontend',
            name: 'frontend',
            namespaceId: 'ns-default',
            replicas: 2,
            readyReplicas: 2,
            image: 'frontend:v1.8.0',
            riskScore: 20,
            pods: [
              {
                id: 'pod-fe-1',
                name: 'frontend-6c87d9-mnp3q',
                deploymentId: 'deploy-frontend',
                status: 'Running',
                nodeName: 'node-2',
                namespace: 'default',
                ip: '10.0.1.22',
                createdAt: '2026-05-25T09:00:00Z',
                riskScore: 20,
                containers: [
                  {
                    id: 'c-fe-main',
                    name: 'frontend',
                    image: 'frontend',
                    imageTag: 'v1.8.0',
                    vulnerabilities: { critical: 0, high: 0, medium: 2, low: 4 },
                    privileged: false,
                    runAsRoot: false,
                    riskScore: 20,
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'ns-monitoring',
        name: 'monitoring',
        clusterId: 'cluster-prod-us-east',
        status: 'healthy',
        podCount: 18,
        deployments: [
          {
            id: 'deploy-prometheus',
            name: 'prometheus',
            namespaceId: 'ns-monitoring',
            replicas: 1,
            readyReplicas: 1,
            image: 'prom/prometheus:v2.48.0',
            riskScore: 30,
            pods: [
              {
                id: 'pod-prom-1',
                name: 'prometheus-0',
                deploymentId: 'deploy-prometheus',
                status: 'Running',
                nodeName: 'node-3',
                namespace: 'monitoring',
                ip: '10.0.2.10',
                createdAt: '2026-04-10T07:00:00Z',
                riskScore: 30,
                containers: [
                  {
                    id: 'c-prom',
                    name: 'prometheus',
                    image: 'prom/prometheus',
                    imageTag: 'v2.48.0',
                    vulnerabilities: { critical: 0, high: 1, medium: 3, low: 5 },
                    privileged: false,
                    runAsRoot: false,
                    riskScore: 30,
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'ns-kube-system',
        name: 'kube-system',
        clusterId: 'cluster-prod-us-east',
        status: 'critical',
        podCount: 22,
        deployments: [
          {
            id: 'deploy-coredns',
            name: 'coredns',
            namespaceId: 'ns-kube-system',
            replicas: 2,
            readyReplicas: 1,
            image: 'registry.k8s.io/coredns/coredns:v1.11.1',
            riskScore: 85,
            pods: [
              {
                id: 'pod-coredns-1',
                name: 'coredns-5d78c9b68-abc12',
                deploymentId: 'deploy-coredns',
                status: 'CrashLoopBackOff',
                nodeName: 'node-1',
                namespace: 'kube-system',
                ip: '10.0.0.10',
                createdAt: '2026-06-01T10:00:00Z',
                riskScore: 85,
                containers: [
                  {
                    id: 'c-coredns',
                    name: 'coredns',
                    image: 'registry.k8s.io/coredns/coredns',
                    imageTag: 'v1.11.1',
                    vulnerabilities: { critical: 2, high: 4, medium: 6, low: 3 },
                    privileged: true,
                    runAsRoot: true,
                    riskScore: 85,
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'cluster-staging-eu',
    name: 'staging-eu-west-1',
    provider: 'GKE',
    version: '1.28.5',
    status: 'healthy',
    riskScore: 38,
    nodeCount: 6,
    podCount: 78,
    namespaceCount: 5,
    containerCount: 145,
    imageCount: 22,
    region: 'eu-west-1',
    environment: 'staging',
    lastSeen: '2026-06-07T10:28:00Z',
    namespaces: [
      {
        id: 'ns-staging-default',
        name: 'default',
        clusterId: 'cluster-staging-eu',
        status: 'healthy',
        podCount: 30,
        deployments: [
          {
            id: 'deploy-staging-api',
            name: 'api-server',
            namespaceId: 'ns-staging-default',
            replicas: 2,
            readyReplicas: 2,
            image: 'api-server:v2.5.0-beta',
            riskScore: 38,
            pods: [
              {
                id: 'pod-staging-api-1',
                name: 'api-server-staging-abc99',
                deploymentId: 'deploy-staging-api',
                status: 'Running',
                nodeName: 'gke-node-1',
                namespace: 'default',
                ip: '10.1.1.5',
                createdAt: '2026-06-01T12:00:00Z',
                riskScore: 38,
                containers: [
                  {
                    id: 'c-staging-api',
                    name: 'api',
                    image: 'api-server',
                    imageTag: 'v2.5.0-beta',
                    vulnerabilities: { critical: 0, high: 1, medium: 4, low: 6 },
                    privileged: false,
                    runAsRoot: false,
                    riskScore: 38,
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'cluster-dev-us-west',
    name: 'dev-us-west-2',
    provider: 'AKS',
    version: '1.30.0',
    status: 'healthy',
    riskScore: 55,
    nodeCount: 3,
    podCount: 44,
    namespaceCount: 4,
    containerCount: 88,
    imageCount: 18,
    region: 'us-west-2',
    environment: 'development',
    lastSeen: '2026-06-07T10:15:00Z',
    namespaces: [
      {
        id: 'ns-dev-default',
        name: 'default',
        clusterId: 'cluster-dev-us-west',
        status: 'degraded',
        podCount: 20,
        deployments: [
          {
            id: 'deploy-dev-worker',
            name: 'worker',
            namespaceId: 'ns-dev-default',
            replicas: 3,
            readyReplicas: 2,
            image: 'worker:latest',
            riskScore: 55,
            pods: [
              {
                id: 'pod-dev-worker-1',
                name: 'worker-dev-xyz77',
                deploymentId: 'deploy-dev-worker',
                status: 'Running',
                nodeName: 'aks-node-1',
                namespace: 'default',
                ip: '10.2.0.7',
                createdAt: '2026-05-30T14:00:00Z',
                riskScore: 55,
                containers: [
                  {
                    id: 'c-dev-worker',
                    name: 'worker',
                    image: 'worker',
                    imageTag: 'latest',
                    vulnerabilities: { critical: 1, high: 3, medium: 7, low: 12 },
                    privileged: false,
                    runAsRoot: true,
                    riskScore: 55,
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
]

export const mockInfraStats: InfraStats = {
  clusters: { total: 8, healthy: 5, degraded: 2, critical: 1 },
  nodes: { total: 47, healthy: 41, degraded: 4, critical: 2 },
  pods: { total: 642, running: 589, pending: 31, failed: 22 },
  containers: { total: 1247, healthy: 1089, atRisk: 158 },
  images: { total: 94, vulnerable: 28 },
  namespaces: { total: 34 },
}

export async function fetchClusters(): Promise<Cluster[]> {
  await delay(400)
  return mockClusters
}

export async function fetchInfraStats(): Promise<InfraStats> {
  await delay(250)
  return mockInfraStats
}
