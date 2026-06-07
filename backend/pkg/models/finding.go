package models

import "time"

type Severity string

const (
	SeverityCritical Severity = "critical"
	SeverityHigh     Severity = "high"
	SeverityMedium   Severity = "medium"
	SeverityLow      Severity = "low"
	SeverityInfo     Severity = "info"
)

type FindingStatus string

const (
	FindingOpen        FindingStatus = "open"
	FindingInProgress  FindingStatus = "in_progress"
	FindingResolved    FindingStatus = "resolved"
	FindingAccepted    FindingStatus = "accepted"
	FindingFalsePositive FindingStatus = "false_positive"
)

type FindingCategory string

const (
	CategoryVulnerability     FindingCategory = "vulnerability"
	CategoryMisconfiguration  FindingCategory = "misconfiguration"
	CategoryCompliance        FindingCategory = "compliance"
	CategoryRuntimeAlert      FindingCategory = "runtime_alert"
	CategorySecretExposure    FindingCategory = "secret_exposure"
	CategoryNetworkPolicy     FindingCategory = "network_policy"
	CategoryRBAC              FindingCategory = "rbac"
)

type Finding struct {
	ID            string          `db:"id"             json:"id"`
	TenantID      string          `db:"tenant_id"      json:"tenant_id"`
	Title         string          `db:"title"          json:"title"`
	Description   string          `db:"description"    json:"description"`
	Severity      Severity        `db:"severity"       json:"severity"`
	Status        FindingStatus   `db:"status"         json:"status"`
	Category      FindingCategory `db:"category"       json:"category"`
	CVE           *string         `db:"cve"            json:"cve,omitempty"`
	CVSS          *float64        `db:"cvss"           json:"cvss,omitempty"`
	RiskScore     int             `db:"risk_score"     json:"risk_score"`
	AssetID       string          `db:"asset_id"       json:"asset_id"`
	AssetType     string          `db:"asset_type"     json:"asset_type"` // cluster|node|pod|container|namespace
	AssetName     string          `db:"asset_name"     json:"asset_name"`
	ClusterID     string          `db:"cluster_id"     json:"cluster_id"`
	Namespace     *string         `db:"namespace"      json:"namespace,omitempty"`
	AssignedTo    *string         `db:"assigned_to"    json:"assigned_to,omitempty"`
	Remediation   string          `db:"remediation"    json:"remediation"`
	Source        string          `db:"source"         json:"source"` // trivy|kubescape|kube-bench|falco|manual
	FirstSeen     time.Time       `db:"first_seen"     json:"first_seen"`
	LastSeen      time.Time       `db:"last_seen"      json:"last_seen"`
	ResolvedAt    *time.Time      `db:"resolved_at"    json:"resolved_at,omitempty"`
	CreatedAt     time.Time       `db:"created_at"     json:"created_at"`
	UpdatedAt     time.Time       `db:"updated_at"     json:"updated_at"`
}

type FindingFilter struct {
	TenantID  string
	Severity  []Severity
	Status    []FindingStatus
	Category  []FindingCategory
	ClusterID string
	Namespace string
	Search    string
	Page      int
	PerPage   int
	SortBy    string
	SortDir   string
}
