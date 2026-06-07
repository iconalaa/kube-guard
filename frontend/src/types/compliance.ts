export type ControlStatus = 'pass' | 'warn' | 'fail' | 'not_applicable'
export type FrameworkId = 'cis-kubernetes' | 'nist' | 'soc2' | 'iso27001' | 'internal'

export interface ComplianceControl {
  id: string
  title: string
  description: string
  status: ControlStatus
  severity: 'critical' | 'high' | 'medium' | 'low'
  remediationSteps: string
  affectedAssets: string[]
  category: string
}

export interface ComplianceSection {
  id: string
  title: string
  controls: ComplianceControl[]
}

export interface ComplianceFramework {
  id: FrameworkId
  name: string
  version: string
  score: number
  passedControls: number
  failedControls: number
  warnControls: number
  totalControls: number
  trend: number
  lastAssessed: string
  sections: ComplianceSection[]
}
