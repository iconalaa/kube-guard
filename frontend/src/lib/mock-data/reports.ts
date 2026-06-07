import { Report } from '@/types'

const delay = (ms: number) => new Promise<void>(r => setTimeout(r, ms))

export const mockReports: Report[] = [
  {
    id: 'rep-001',
    type: 'security-summary',
    title: 'Security Summary Report',
    description: 'Comprehensive overview of security posture, top risks, and remediation progress across all clusters.',
    icon: 'shield',
    lastGenerated: '2026-06-06T08:00:00Z',
    nextScheduled: '2026-06-13T08:00:00Z',
    frequency: 'weekly',
    format: 'pdf',
    size: '2.4 MB',
  },
  {
    id: 'rep-002',
    type: 'executive',
    title: 'Executive Report',
    description: 'High-level security status for leadership — compliance scores, trend, critical incidents, and top 5 risks.',
    icon: 'bar-chart-2',
    lastGenerated: '2026-06-01T09:00:00Z',
    nextScheduled: '2026-07-01T09:00:00Z',
    frequency: 'monthly',
    format: 'pdf',
    size: '1.1 MB',
  },
  {
    id: 'rep-003',
    type: 'compliance',
    title: 'Compliance Report',
    description: 'Detailed compliance status for CIS Kubernetes, NIST, SOC 2, and ISO 27001 with control-level breakdown.',
    icon: 'check-square',
    lastGenerated: '2026-06-07T06:00:00Z',
    nextScheduled: '2026-06-08T06:00:00Z',
    frequency: 'daily',
    format: 'pdf',
    size: '4.7 MB',
  },
  {
    id: 'rep-004',
    type: 'vulnerability',
    title: 'Vulnerability Report',
    description: 'Full list of CVEs and misconfigurations across all images and workloads with CVSS scores and remediation guidance.',
    icon: 'alert-triangle',
    lastGenerated: '2026-06-07T06:30:00Z',
    nextScheduled: '2026-06-08T06:30:00Z',
    frequency: 'daily',
    format: 'csv',
    size: '850 KB',
  },
  {
    id: 'rep-005',
    type: 'infrastructure',
    title: 'Infrastructure Report',
    description: 'Asset inventory report covering all clusters, nodes, pods, containers, and images with health and risk scores.',
    icon: 'server',
    lastGenerated: '2026-06-05T10:00:00Z',
    nextScheduled: '2026-06-12T10:00:00Z',
    frequency: 'weekly',
    format: 'json',
    size: '12.3 MB',
  },
]

export async function fetchReports(): Promise<Report[]> {
  await delay(250)
  return mockReports
}
