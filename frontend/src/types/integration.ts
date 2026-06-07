export type IntegrationStatus = 'connected' | 'disconnected' | 'error' | 'pending'
export type IntegrationCategory = 'kubernetes' | 'cicd' | 'monitoring' | 'notifications' | 'scm'

export interface Integration {
  id: string
  name: string
  description: string
  category: IntegrationCategory
  status: IntegrationStatus
  lastSync: string | null
  version?: string
  logoColor: string
  configFields: ConfigField[]
}

export interface ConfigField {
  key: string
  label: string
  type: 'text' | 'password' | 'url' | 'toggle'
  placeholder?: string
  value?: string
}
