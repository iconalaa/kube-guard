import { Integration } from '@/types'

const delay = (ms: number) => new Promise<void>(r => setTimeout(r, ms))

export const mockIntegrations: Integration[] = [
  {
    id: 'int-kubernetes',
    name: 'Kubernetes',
    description: 'Connect to Kubernetes clusters via kubeconfig or service account tokens for real-time monitoring.',
    category: 'kubernetes',
    status: 'connected',
    lastSync: '2026-06-07T10:30:00Z',
    version: '1.29',
    logoColor: '#326CE5',
    configFields: [
      { key: 'kubeconfig', label: 'Kubeconfig', type: 'password', placeholder: 'Paste kubeconfig content' },
      { key: 'namespace', label: 'Namespace Filter', type: 'text', placeholder: 'all' },
    ],
  },
  {
    id: 'int-github',
    name: 'GitHub',
    description: 'Scan GitHub repositories for secrets, misconfigurations in IaC, and vulnerable dependencies.',
    category: 'scm',
    status: 'connected',
    lastSync: '2026-06-07T09:00:00Z',
    logoColor: '#24292F',
    configFields: [
      { key: 'token', label: 'Personal Access Token', type: 'password', placeholder: 'ghp_...' },
      { key: 'org', label: 'Organization', type: 'text', placeholder: 'my-org' },
    ],
  },
  {
    id: 'int-gitlab',
    name: 'GitLab',
    description: 'Integrate with GitLab to scan repositories and inject security checks into CI/CD pipelines.',
    category: 'scm',
    status: 'disconnected',
    lastSync: null,
    logoColor: '#FC6D26',
    configFields: [
      { key: 'url', label: 'GitLab URL', type: 'url', placeholder: 'https://gitlab.com' },
      { key: 'token', label: 'Access Token', type: 'password', placeholder: 'glpat-...' },
    ],
  },
  {
    id: 'int-azure-devops',
    name: 'Azure DevOps',
    description: 'Connect Azure DevOps pipelines to enforce security gates on container builds and deployments.',
    category: 'cicd',
    status: 'disconnected',
    lastSync: null,
    logoColor: '#0078D4',
    configFields: [
      { key: 'org', label: 'Organization URL', type: 'url', placeholder: 'https://dev.azure.com/your-org' },
      { key: 'pat', label: 'Personal Access Token', type: 'password', placeholder: '' },
    ],
  },
  {
    id: 'int-jenkins',
    name: 'Jenkins',
    description: 'Embed KubeGuard scans into Jenkins pipelines to fail builds with critical vulnerabilities.',
    category: 'cicd',
    status: 'connected',
    lastSync: '2026-06-07T08:00:00Z',
    version: '2.440',
    logoColor: '#D33833',
    configFields: [
      { key: 'url', label: 'Jenkins URL', type: 'url', placeholder: 'https://jenkins.example.com' },
      { key: 'api_key', label: 'API Token', type: 'password', placeholder: '' },
    ],
  },
  {
    id: 'int-argocd',
    name: 'ArgoCD',
    description: 'Monitor ArgoCD applications and alert on deployments that introduce new security findings.',
    category: 'cicd',
    status: 'connected',
    lastSync: '2026-06-07T10:00:00Z',
    version: 'v2.9.3',
    logoColor: '#EF7B4D',
    configFields: [
      { key: 'server', label: 'ArgoCD Server', type: 'url', placeholder: 'https://argocd.example.com' },
      { key: 'token', label: 'API Token', type: 'password', placeholder: '' },
    ],
  },
  {
    id: 'int-prometheus',
    name: 'Prometheus',
    description: 'Expose KubeGuard risk metrics to Prometheus for custom alerting and Grafana dashboards.',
    category: 'monitoring',
    status: 'connected',
    lastSync: '2026-06-07T10:30:00Z',
    version: 'v2.48.0',
    logoColor: '#E6522C',
    configFields: [
      { key: 'url', label: 'Prometheus URL', type: 'url', placeholder: 'http://prometheus:9090' },
      { key: 'scrape_interval', label: 'Scrape Interval', type: 'text', placeholder: '60s' },
    ],
  },
  {
    id: 'int-grafana',
    name: 'Grafana',
    description: 'Import pre-built KubeGuard dashboards into Grafana for security visualization.',
    category: 'monitoring',
    status: 'error',
    lastSync: '2026-06-06T10:00:00Z',
    version: '10.x',
    logoColor: '#F46800',
    configFields: [
      { key: 'url', label: 'Grafana URL', type: 'url', placeholder: 'https://grafana.example.com' },
      { key: 'api_key', label: 'API Key', type: 'password', placeholder: '' },
    ],
  },
  {
    id: 'int-slack',
    name: 'Slack',
    description: 'Send real-time security alerts and incident notifications to Slack channels.',
    category: 'notifications',
    status: 'connected',
    lastSync: '2026-06-07T10:15:00Z',
    logoColor: '#4A154B',
    configFields: [
      { key: 'webhook', label: 'Webhook URL', type: 'url', placeholder: 'https://hooks.slack.com/services/...' },
      { key: 'channel', label: 'Channel', type: 'text', placeholder: '#security-alerts' },
    ],
  },
  {
    id: 'int-teams',
    name: 'Microsoft Teams',
    description: 'Send security alerts and compliance reports to Microsoft Teams channels.',
    category: 'notifications',
    status: 'disconnected',
    lastSync: null,
    logoColor: '#6264A7',
    configFields: [
      { key: 'webhook', label: 'Incoming Webhook URL', type: 'url', placeholder: 'https://outlook.office.com/webhook/...' },
    ],
  },
]

export async function fetchIntegrations(): Promise<Integration[]> {
  await delay(300)
  return mockIntegrations
}
