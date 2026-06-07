package models

import "time"

type IncidentStatus string

const (
	IncidentActive       IncidentStatus = "active"
	IncidentInvestigating IncidentStatus = "investigating"
	IncidentContained    IncidentStatus = "contained"
	IncidentResolved     IncidentStatus = "resolved"
)

type Incident struct {
	ID              string         `db:"id"               json:"id"`
	TenantID        string         `db:"tenant_id"        json:"tenant_id"`
	Title           string         `db:"title"            json:"title"`
	Description     string         `db:"description"      json:"description"`
	Severity        Severity       `db:"severity"         json:"severity"`
	Status          IncidentStatus `db:"status"           json:"status"`
	ClusterID       string         `db:"cluster_id"       json:"cluster_id"`
	AssignedTo      *string        `db:"assigned_to"      json:"assigned_to,omitempty"`
	RelatedFindings []string       `db:"related_findings" json:"related_findings"`
	Tags            []string       `db:"tags"             json:"tags"`
	ResolvedAt      *time.Time     `db:"resolved_at"      json:"resolved_at,omitempty"`
	CreatedAt       time.Time      `db:"created_at"       json:"created_at"`
	UpdatedAt       time.Time      `db:"updated_at"       json:"updated_at"`
}
