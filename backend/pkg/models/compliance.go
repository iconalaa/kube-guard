package models

import "time"

type ControlStatus string

const (
	ControlPass          ControlStatus = "pass"
	ControlWarn          ControlStatus = "warn"
	ControlFail          ControlStatus = "fail"
	ControlNotApplicable ControlStatus = "not_applicable"
)

type ComplianceFramework struct {
	ID              string    `db:"id"               json:"id"`
	TenantID        string    `db:"tenant_id"        json:"tenant_id"`
	ClusterID       string    `db:"cluster_id"       json:"cluster_id"`
	Name            string    `db:"name"             json:"name"`
	Version         string    `db:"version"          json:"version"`
	Score           int       `db:"score"            json:"score"`
	TotalControls   int       `db:"total_controls"   json:"total_controls"`
	PassedControls  int       `db:"passed_controls"  json:"passed_controls"`
	WarnControls    int       `db:"warn_controls"    json:"warn_controls"`
	FailedControls  int       `db:"failed_controls"  json:"failed_controls"`
	LastAssessed    time.Time `db:"last_assessed"    json:"last_assessed"`
	CreatedAt       time.Time `db:"created_at"       json:"created_at"`
}

type ComplianceControl struct {
	ID              string        `db:"id"               json:"id"`
	TenantID        string        `db:"tenant_id"        json:"tenant_id"`
	FrameworkID     string        `db:"framework_id"     json:"framework_id"`
	Section         string        `db:"section"          json:"section"`
	ControlID       string        `db:"control_id"       json:"control_id"`
	Title           string        `db:"title"            json:"title"`
	Description     string        `db:"description"      json:"description"`
	Status          ControlStatus `db:"status"           json:"status"`
	RemediationSteps string       `db:"remediation_steps" json:"remediation_steps"`
	CheckedAt       time.Time     `db:"checked_at"       json:"checked_at"`
}
