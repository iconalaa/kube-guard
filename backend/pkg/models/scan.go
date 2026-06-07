package models

import "time"

type ScanStatus string

const (
	ScanPending   ScanStatus = "pending"
	ScanRunning   ScanStatus = "running"
	ScanCompleted ScanStatus = "completed"
	ScanFailed    ScanStatus = "failed"
	ScanCancelled ScanStatus = "cancelled"
)

type ScanType string

const (
	ScanTypeVulnerability    ScanType = "vulnerability"
	ScanTypeMisconfiguration ScanType = "misconfiguration"
	ScanTypeCompliance       ScanType = "compliance"
	ScanTypeRuntime          ScanType = "runtime"
	ScanTypeFull             ScanType = "full"
)

type Scan struct {
	ID          string     `db:"id"           json:"id"`
	TenantID    string     `db:"tenant_id"    json:"tenant_id"`
	ClusterID   string     `db:"cluster_id"   json:"cluster_id"`
	Type        ScanType   `db:"type"         json:"type"`
	Status      ScanStatus `db:"status"       json:"status"`
	Scanners    []string   `db:"scanners"     json:"scanners"` // trivy|kubescape|kube-bench
	TotalItems  int        `db:"total_items"  json:"total_items"`
	ScannedItems int       `db:"scanned_items" json:"scanned_items"`
	FindingsNew int        `db:"findings_new" json:"findings_new"`
	Error       *string    `db:"error"        json:"error,omitempty"`
	StartedAt   *time.Time `db:"started_at"   json:"started_at,omitempty"`
	CompletedAt *time.Time `db:"completed_at" json:"completed_at,omitempty"`
	CreatedAt   time.Time  `db:"created_at"   json:"created_at"`
	CreatedBy   string     `db:"created_by"   json:"created_by"`
}

type ScanRequest struct {
	ClusterID string   `json:"cluster_id" validate:"required"`
	Type      ScanType `json:"type"       validate:"required"`
	Scanners  []string `json:"scanners"`
}
