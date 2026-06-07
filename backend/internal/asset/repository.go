package asset

import (
	"context"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/jmoiron/sqlx"
	"github.com/kubeguard/backend/pkg/models"
)

type Repository struct {
	db *sqlx.DB
}

func NewRepository(db *sqlx.DB) *Repository {
	return &Repository{db: db}
}

// Clusters

func (r *Repository) ListClusters(ctx context.Context, tenantID string) ([]models.Cluster, error) {
	var clusters []models.Cluster
	err := r.db.SelectContext(ctx, &clusters,
		`SELECT * FROM clusters WHERE tenant_id=$1 ORDER BY created_at DESC`, tenantID,
	)
	return clusters, err
}

func (r *Repository) GetCluster(ctx context.Context, tenantID, id string) (*models.Cluster, error) {
	var c models.Cluster
	err := r.db.GetContext(ctx, &c,
		`SELECT * FROM clusters WHERE tenant_id=$1 AND id=$2`, tenantID, id,
	)
	if err != nil {
		return nil, err
	}
	return &c, nil
}

func (r *Repository) CreateCluster(ctx context.Context, c *models.Cluster) error {
	c.ID = uuid.NewString()
	c.CreatedAt = time.Now()
	c.LastSeen = time.Now()
	_, err := r.db.NamedExecContext(ctx,
		`INSERT INTO clusters (id,tenant_id,name,provider,region,k8s_version,status,node_count,last_seen,created_at)
		 VALUES (:id,:tenant_id,:name,:provider,:region,:k8s_version,:status,:node_count,:last_seen,:created_at)`,
		c,
	)
	return err
}

func (r *Repository) UpdateClusterSeen(ctx context.Context, id string) error {
	_, err := r.db.ExecContext(ctx,
		`UPDATE clusters SET last_seen=$1 WHERE id=$2`, time.Now(), id,
	)
	return err
}

func (r *Repository) DeleteCluster(ctx context.Context, tenantID, id string) error {
	_, err := r.db.ExecContext(ctx,
		`DELETE FROM clusters WHERE tenant_id=$1 AND id=$2`, tenantID, id,
	)
	return err
}

// Nodes

func (r *Repository) ListNodes(ctx context.Context, tenantID, clusterID string) ([]models.Node, error) {
	var nodes []models.Node
	q := `SELECT * FROM nodes WHERE tenant_id=$1`
	args := []any{tenantID}
	if clusterID != "" {
		q += fmt.Sprintf(` AND cluster_id=$%d`, len(args)+1)
		args = append(args, clusterID)
	}
	q += ` ORDER BY name`
	err := r.db.SelectContext(ctx, &nodes, q, args...)
	return nodes, err
}

// Namespaces

func (r *Repository) ListNamespaces(ctx context.Context, tenantID, clusterID string) ([]models.Namespace, error) {
	var ns []models.Namespace
	err := r.db.SelectContext(ctx, &ns,
		`SELECT * FROM namespaces WHERE tenant_id=$1 AND cluster_id=$2 ORDER BY name`,
		tenantID, clusterID,
	)
	return ns, err
}

// Pods

func (r *Repository) ListPods(ctx context.Context, tenantID, clusterID, namespaceID string) ([]models.Pod, error) {
	var pods []models.Pod
	q := `SELECT * FROM pods WHERE tenant_id=$1 AND cluster_id=$2`
	args := []any{tenantID, clusterID}
	if namespaceID != "" {
		q += fmt.Sprintf(` AND namespace_id=$%d`, len(args)+1)
		args = append(args, namespaceID)
	}
	q += ` ORDER BY name`
	err := r.db.SelectContext(ctx, &pods, q, args...)
	return pods, err
}

// Containers

func (r *Repository) ListContainers(ctx context.Context, tenantID, podID string) ([]models.Container, error) {
	var containers []models.Container
	err := r.db.SelectContext(ctx, &containers,
		`SELECT * FROM containers WHERE tenant_id=$1 AND pod_id=$2 ORDER BY name`,
		tenantID, podID,
	)
	return containers, err
}

// Stats

type ClusterStats struct {
	NodeCount      int `db:"node_count"      json:"node_count"`
	NamespaceCount int `db:"namespace_count" json:"namespace_count"`
	PodCount       int `db:"pod_count"       json:"pod_count"`
	ContainerCount int `db:"container_count" json:"container_count"`
}

func (r *Repository) GetClusterStats(ctx context.Context, tenantID, clusterID string) (*ClusterStats, error) {
	var stats ClusterStats
	err := r.db.GetContext(ctx, &stats, `
		SELECT
			(SELECT COUNT(*) FROM nodes      WHERE tenant_id=$1 AND cluster_id=$2) AS node_count,
			(SELECT COUNT(*) FROM namespaces WHERE tenant_id=$1 AND cluster_id=$2) AS namespace_count,
			(SELECT COUNT(*) FROM pods       WHERE tenant_id=$1 AND cluster_id=$2) AS pod_count,
			(SELECT COUNT(*) FROM containers WHERE tenant_id=$1 AND pod_id IN (
				SELECT id FROM pods WHERE cluster_id=$2 AND tenant_id=$1
			)) AS container_count
	`, tenantID, clusterID)
	return &stats, err
}
