import { Severity } from './finding'

export type IncidentStatus = 'active' | 'investigating' | 'contained' | 'resolved'
export type TimelineEventType = 'detection' | 'escalation' | 'action' | 'update' | 'resolution'

export interface IncidentTimelineEvent {
  id: string
  timestamp: string
  type: TimelineEventType
  title: string
  description: string
  actor: string
  automated: boolean
}

export interface IncidentComment {
  id: string
  author: string
  initials: string
  content: string
  timestamp: string
}

export interface Incident {
  id: string
  title: string
  description: string
  severity: Severity
  status: IncidentStatus
  createdAt: string
  updatedAt: string
  resolvedAt: string | null
  assignedTo: string | null
  clusterId: string
  clusterName: string
  relatedFindingIds: string[]
  relatedAssetIds: string[]
  timeline: IncidentTimelineEvent[]
  comments: IncidentComment[]
  tags: string[]
}
