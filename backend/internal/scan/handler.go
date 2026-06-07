package scan

import (
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"github.com/jmoiron/sqlx"
	"github.com/kubeguard/backend/internal/auth"
	"github.com/kubeguard/backend/pkg/models"
	"github.com/kubeguard/backend/pkg/response"
	"github.com/rs/zerolog/log"
)

type Handler struct {
	db *sqlx.DB
}

func NewHandler(db *sqlx.DB) *Handler {
	return &Handler{db: db}
}

func (h *Handler) Start(c *fiber.Ctx) error {
	tid := auth.TenantID(c)
	claims := auth.Claims(c)

	var req models.ScanRequest
	if err := c.BodyParser(&req); err != nil {
		return response.BadRequest(c, "invalid request body")
	}
	if req.ClusterID == "" {
		return response.BadRequest(c, "cluster_id is required")
	}

	if len(req.Scanners) == 0 {
		req.Scanners = []string{"trivy", "kubescape", "kube-bench"}
	}

	now := time.Now()
	scan := models.Scan{
		ID:        uuid.NewString(),
		TenantID:  tid,
		ClusterID: req.ClusterID,
		Type:      req.Type,
		Status:    models.ScanPending,
		Scanners:  req.Scanners,
		CreatedAt: now,
		CreatedBy: claims.UserID,
	}

	if _, err := h.db.NamedExecContext(c.Context(), `
		INSERT INTO scans (id,tenant_id,cluster_id,type,status,scanners,total_items,scanned_items,findings_new,created_at,created_by)
		VALUES (:id,:tenant_id,:cluster_id,:type,:status,:scanners,0,0,0,:created_at,:created_by)
	`, scan); err != nil {
		return response.InternalError(c, err)
	}

	// Async: update status to running (in real impl this dispatches to agent)
	go func() {
		_, err := h.db.Exec(`UPDATE scans SET status='running', started_at=$1 WHERE id=$2`, time.Now(), scan.ID)
		if err != nil {
			log.Error().Err(err).Str("scan_id", scan.ID).Msg("failed to update scan status")
		}
	}()

	return response.Created(c, scan)
}

func (h *Handler) Get(c *fiber.Ctx) error {
	tid := auth.TenantID(c)
	var scan models.Scan
	err := h.db.GetContext(c.Context(), &scan,
		`SELECT * FROM scans WHERE tenant_id=$1 AND id=$2`, tid, c.Params("id"),
	)
	if err != nil {
		return response.NotFound(c, "scan not found")
	}
	return response.OK(c, scan)
}

func (h *Handler) List(c *fiber.Ctx) error {
	tid := auth.TenantID(c)
	var scans []models.Scan
	err := h.db.SelectContext(c.Context(), &scans,
		`SELECT * FROM scans WHERE tenant_id=$1 ORDER BY created_at DESC LIMIT 50`, tid,
	)
	if err != nil {
		return response.InternalError(c, err)
	}
	return response.OK(c, scans)
}
