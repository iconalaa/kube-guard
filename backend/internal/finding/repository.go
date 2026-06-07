package finding

import (
	"context"
	"fmt"
	"strings"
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

func (r *Repository) List(ctx context.Context, f models.FindingFilter) ([]models.Finding, int64, error) {
	where := []string{"tenant_id=$1"}
	args := []any{f.TenantID}

	if len(f.Severity) > 0 {
		placeholders := make([]string, len(f.Severity))
		for i, s := range f.Severity {
			args = append(args, s)
			placeholders[i] = fmt.Sprintf("$%d", len(args))
		}
		where = append(where, fmt.Sprintf("severity IN (%s)", strings.Join(placeholders, ",")))
	}

	if len(f.Status) > 0 {
		placeholders := make([]string, len(f.Status))
		for i, s := range f.Status {
			args = append(args, s)
			placeholders[i] = fmt.Sprintf("$%d", len(args))
		}
		where = append(where, fmt.Sprintf("status IN (%s)", strings.Join(placeholders, ",")))
	}

	if f.ClusterID != "" {
		args = append(args, f.ClusterID)
		where = append(where, fmt.Sprintf("cluster_id=$%d", len(args)))
	}

	if f.Search != "" {
		args = append(args, "%"+f.Search+"%")
		where = append(where, fmt.Sprintf("(title ILIKE $%d OR description ILIKE $%d)", len(args), len(args)))
	}

	whereClause := strings.Join(where, " AND ")

	var total int64
	countQ := fmt.Sprintf("SELECT COUNT(*) FROM findings WHERE %s", whereClause)
	if err := r.db.QueryRowContext(ctx, countQ, args...).Scan(&total); err != nil {
		return nil, 0, err
	}

	sortBy := "created_at"
	if f.SortBy != "" {
		sortBy = f.SortBy
	}
	sortDir := "DESC"
	if strings.ToUpper(f.SortDir) == "ASC" {
		sortDir = "ASC"
	}

	page := f.Page
	if page < 1 {
		page = 1
	}
	perPage := f.PerPage
	if perPage < 1 || perPage > 100 {
		perPage = 25
	}
	offset := (page - 1) * perPage

	args = append(args, perPage, offset)
	q := fmt.Sprintf(
		`SELECT * FROM findings WHERE %s ORDER BY %s %s LIMIT $%d OFFSET $%d`,
		whereClause, sortBy, sortDir, len(args)-1, len(args),
	)

	var findings []models.Finding
	if err := r.db.SelectContext(ctx, &findings, q, args...); err != nil {
		return nil, 0, err
	}

	return findings, total, nil
}

func (r *Repository) Get(ctx context.Context, tenantID, id string) (*models.Finding, error) {
	var f models.Finding
	err := r.db.GetContext(ctx, &f,
		`SELECT * FROM findings WHERE tenant_id=$1 AND id=$2`, tenantID, id,
	)
	if err != nil {
		return nil, err
	}
	return &f, nil
}

func (r *Repository) Create(ctx context.Context, f *models.Finding) error {
	f.ID = uuid.NewString()
	now := time.Now()
	f.CreatedAt = now
	f.UpdatedAt = now
	f.FirstSeen = now
	f.LastSeen = now
	_, err := r.db.NamedExecContext(ctx, `
		INSERT INTO findings
			(id,tenant_id,title,description,severity,status,category,cve,cvss,risk_score,
			 asset_id,asset_type,asset_name,cluster_id,namespace,assigned_to,remediation,
			 source,first_seen,last_seen,created_at,updated_at)
		VALUES
			(:id,:tenant_id,:title,:description,:severity,:status,:category,:cve,:cvss,:risk_score,
			 :asset_id,:asset_type,:asset_name,:cluster_id,:namespace,:assigned_to,:remediation,
			 :source,:first_seen,:last_seen,:created_at,:updated_at)
	`, f)
	return err
}

func (r *Repository) Update(ctx context.Context, f *models.Finding) error {
	f.UpdatedAt = time.Now()
	_, err := r.db.NamedExecContext(ctx, `
		UPDATE findings SET
			title=:title, description=:description, severity=:severity, status=:status,
			assigned_to=:assigned_to, risk_score=:risk_score, last_seen=:last_seen,
			resolved_at=:resolved_at, updated_at=:updated_at
		WHERE tenant_id=:tenant_id AND id=:id
	`, f)
	return err
}

func (r *Repository) Delete(ctx context.Context, tenantID, id string) error {
	_, err := r.db.ExecContext(ctx, `DELETE FROM findings WHERE tenant_id=$1 AND id=$2`, tenantID, id)
	return err
}

type FindingStats struct {
	Critical int64 `db:"critical" json:"critical"`
	High     int64 `db:"high"     json:"high"`
	Medium   int64 `db:"medium"   json:"medium"`
	Low      int64 `db:"low"      json:"low"`
	Info     int64 `db:"info"     json:"info"`
	Open     int64 `db:"open"     json:"open"`
	Resolved int64 `db:"resolved" json:"resolved"`
	Total    int64 `db:"total"    json:"total"`
}

func (r *Repository) Stats(ctx context.Context, tenantID string) (*FindingStats, error) {
	var s FindingStats
	err := r.db.GetContext(ctx, &s, `
		SELECT
			COUNT(*) FILTER (WHERE severity='critical') AS critical,
			COUNT(*) FILTER (WHERE severity='high')     AS high,
			COUNT(*) FILTER (WHERE severity='medium')   AS medium,
			COUNT(*) FILTER (WHERE severity='low')      AS low,
			COUNT(*) FILTER (WHERE severity='info')     AS info,
			COUNT(*) FILTER (WHERE status='open')       AS open,
			COUNT(*) FILTER (WHERE status='resolved')   AS resolved,
			COUNT(*) AS total
		FROM findings WHERE tenant_id=$1
	`, tenantID)
	return &s, err
}
