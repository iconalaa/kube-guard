export type ReportType = 'security-summary' | 'executive' | 'compliance' | 'vulnerability' | 'infrastructure'
export type ReportFrequency = 'once' | 'daily' | 'weekly' | 'monthly'
export type ReportFormat = 'pdf' | 'csv' | 'json'

export interface Report {
  id: string
  type: ReportType
  title: string
  description: string
  icon: string
  lastGenerated: string | null
  nextScheduled: string | null
  frequency: ReportFrequency | null
  format: ReportFormat
  size?: string
}
