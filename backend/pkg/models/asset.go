package models

import "time"

type ClusterStatus string

const (
	ClusterHealthy  ClusterStatus = "healthy"
	ClusterWarning  ClusterStatus = "warning"
	ClusterCritical ClusterStatus = "critical"
	ClusterUnknown  ClusterStatus = "unknown"
)

type Cluster struct {
	ID           string        `db:"id"            json:"id"`
	TenantID     string        `db:"tenant_id"     json:"tenant_id"`
	Name         string        `db:"name"          json:"name"`
	Provider     string        `db:"provider"      json:"provider"` // aws | gcp | azure | on-prem
	Region       string        `db:"region"        json:"region"`
	K8sVersion   string        `db:"k8s_version"   json:"k8s_version"`
	Status       ClusterStatus `db:"status"        json:"status"`
	NodeCount    int           `db:"node_count"    json:"node_count"`
	LastSeen     time.Time     `db:"last_seen"     json:"last_seen"`
	CreatedAt    time.Time     `db:"created_at"    json:"created_at"`
}

type Node struct {
	ID          string    `db:"id"           json:"id"`
	TenantID    string    `db:"tenant_id"    json:"tenant_id"`
	ClusterID   string    `db:"cluster_id"   json:"cluster_id"`
	Name        string    `db:"name"         json:"name"`
	Status      string    `db:"status"       json:"status"`
	Role        string    `db:"role"         json:"role"` // master | worker
	OSImage     string    `db:"os_image"     json:"os_image"`
	KubeletVersion string `db:"kubelet_version" json:"kubelet_version"`
	CPUCapacity string    `db:"cpu_capacity" json:"cpu_capacity"`
	MemCapacity string    `db:"mem_capacity" json:"mem_capacity"`
	CreatedAt   time.Time `db:"created_at"   json:"created_at"`
}

type Namespace struct {
	ID        string    `db:"id"          json:"id"`
	TenantID  string    `db:"tenant_id"   json:"tenant_id"`
	ClusterID string    `db:"cluster_id"  json:"cluster_id"`
	Name      string    `db:"name"        json:"name"`
	Status    string    `db:"status"      json:"status"`
	Labels    JSONMap   `db:"labels"      json:"labels"`
	CreatedAt time.Time `db:"created_at"  json:"created_at"`
}

type Pod struct {
	ID          string    `db:"id"           json:"id"`
	TenantID    string    `db:"tenant_id"    json:"tenant_id"`
	ClusterID   string    `db:"cluster_id"   json:"cluster_id"`
	NamespaceID string    `db:"namespace_id" json:"namespace_id"`
	NodeID      string    `db:"node_id"      json:"node_id"`
	Name        string    `db:"name"         json:"name"`
	Status      string    `db:"status"       json:"status"`
	Labels      JSONMap   `db:"labels"       json:"labels"`
	CreatedAt   time.Time `db:"created_at"   json:"created_at"`
}

type Container struct {
	ID         string    `db:"id"          json:"id"`
	TenantID   string    `db:"tenant_id"   json:"tenant_id"`
	PodID      string    `db:"pod_id"      json:"pod_id"`
	Name       string    `db:"name"        json:"name"`
	Image      string    `db:"image"       json:"image"`
	ImageTag   string    `db:"image_tag"   json:"image_tag"`
	ImageDigest string   `db:"image_digest" json:"image_digest"`
	Status     string    `db:"status"      json:"status"`
	CreatedAt  time.Time `db:"created_at"  json:"created_at"`
}

// JSONMap handles JSONB columns in PostgreSQL
type JSONMap map[string]string
