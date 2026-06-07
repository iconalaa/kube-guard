import { ComplianceFramework, ControlStatus } from '@/types'

const delay = (ms: number) => new Promise<void>(r => setTimeout(r, ms))

function makeControls(prefix: string, count: number, passRate: number) {
  return Array.from({ length: count }, (_, i) => {
    const rand = (i * 7 + 3) % 10
    let status: ControlStatus = 'pass'
    if (rand < (1 - passRate) * 10 * 0.6) status = 'fail'
    else if (rand < (1 - passRate) * 10) status = 'warn'
    return {
      id: `${prefix}-${i + 1}`,
      title: `Control ${prefix}-${i + 1}`,
      description: `Verify that security control ${prefix}-${i + 1} is properly configured and enforced.`,
      status,
      severity: (rand < 2 ? 'critical' : rand < 4 ? 'high' : rand < 7 ? 'medium' : 'low') as 'critical' | 'high' | 'medium' | 'low',
      remediationSteps: `Review and remediate control ${prefix}-${i + 1} according to the framework guidelines.`,
      affectedAssets: rand % 3 === 0 ? ['cluster-prod-us-east'] : rand % 3 === 1 ? ['cluster-prod-us-east', 'cluster-staging-eu'] : [],
      category: ['Access Control', 'Network Security', 'Data Protection', 'Logging & Monitoring', 'Configuration'][i % 5],
    }
  })
}

export const mockComplianceFrameworks: ComplianceFramework[] = [
  {
    id: 'cis-kubernetes',
    name: 'CIS Kubernetes',
    version: 'v1.9',
    score: 78,
    passedControls: 112,
    failedControls: 16,
    warnControls: 16,
    totalControls: 144,
    trend: 3.2,
    lastAssessed: '2026-06-07T06:00:00Z',
    sections: [
      { id: 'cis-1', title: '1. Control Plane Components', controls: makeControls('CIS-1', 28, 0.82) },
      { id: 'cis-2', title: '2. etcd', controls: makeControls('CIS-2', 14, 0.71) },
      { id: 'cis-3', title: '3. Control Plane Configuration', controls: makeControls('CIS-3', 20, 0.80) },
      { id: 'cis-4', title: '4. Worker Node Configuration', controls: makeControls('CIS-4', 22, 0.77) },
      { id: 'cis-5', title: '5. Kubernetes Policies', controls: makeControls('CIS-5', 60, 0.78) },
    ],
  },
  {
    id: 'nist',
    name: 'NIST SP 800-190',
    version: 'Rev 1',
    score: 82,
    passedControls: 41,
    failedControls: 5,
    warnControls: 4,
    totalControls: 50,
    trend: 1.5,
    lastAssessed: '2026-06-07T06:00:00Z',
    sections: [
      { id: 'nist-1', title: 'Image Security', controls: makeControls('NIST-IMG', 12, 0.83) },
      { id: 'nist-2', title: 'Container Runtime Security', controls: makeControls('NIST-RT', 15, 0.80) },
      { id: 'nist-3', title: 'Host OS Security', controls: makeControls('NIST-OS', 13, 0.85) },
      { id: 'nist-4', title: 'Orchestration Security', controls: makeControls('NIST-ORC', 10, 0.80) },
    ],
  },
  {
    id: 'soc2',
    name: 'SOC 2 Type II',
    version: '2023',
    score: 91,
    passedControls: 64,
    failedControls: 3,
    warnControls: 3,
    totalControls: 70,
    trend: 0.8,
    lastAssessed: '2026-06-06T08:00:00Z',
    sections: [
      { id: 'soc2-cc', title: 'CC — Common Criteria', controls: makeControls('CC', 30, 0.93) },
      { id: 'soc2-a', title: 'A — Availability', controls: makeControls('A', 10, 0.90) },
      { id: 'soc2-pi', title: 'PI — Processing Integrity', controls: makeControls('PI', 15, 0.93) },
      { id: 'soc2-c', title: 'C — Confidentiality', controls: makeControls('C', 15, 0.87) },
    ],
  },
  {
    id: 'iso27001',
    name: 'ISO 27001',
    version: '2022',
    score: 85,
    passedControls: 51,
    failedControls: 5,
    warnControls: 4,
    totalControls: 60,
    trend: 2.5,
    lastAssessed: '2026-06-05T10:00:00Z',
    sections: [
      { id: 'iso-a5', title: 'A.5 Information Security Policies', controls: makeControls('ISO-A5', 10, 0.90) },
      { id: 'iso-a8', title: 'A.8 Asset Management', controls: makeControls('ISO-A8', 15, 0.87) },
      { id: 'iso-a9', title: 'A.9 Access Control', controls: makeControls('ISO-A9', 20, 0.85) },
      { id: 'iso-a12', title: 'A.12 Operations Security', controls: makeControls('ISO-A12', 15, 0.80) },
    ],
  },
  {
    id: 'internal',
    name: 'Internal Policies',
    version: 'v2.1',
    score: 69,
    passedControls: 55,
    failedControls: 15,
    warnControls: 10,
    totalControls: 80,
    trend: -1.2,
    lastAssessed: '2026-06-07T06:00:00Z',
    sections: [
      { id: 'int-sec', title: 'Security Standards', controls: makeControls('INT-SEC', 25, 0.72) },
      { id: 'int-ops', title: 'Operational Controls', controls: makeControls('INT-OPS', 20, 0.65) },
      { id: 'int-dev', title: 'Development Standards', controls: makeControls('INT-DEV', 20, 0.70) },
      { id: 'int-inc', title: 'Incident Response', controls: makeControls('INT-INC', 15, 0.67) },
    ],
  },
]

export async function fetchComplianceFrameworks(): Promise<ComplianceFramework[]> {
  await delay(400)
  return mockComplianceFrameworks
}
