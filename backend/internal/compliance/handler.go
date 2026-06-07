package compliance

import (
	"fmt"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/jmoiron/sqlx"
	"github.com/kubeguard/backend/internal/auth"
	"github.com/kubeguard/backend/pkg/models"
	"github.com/kubeguard/backend/pkg/response"
)

type Handler struct {
	db *sqlx.DB
}

func NewHandler(db *sqlx.DB) *Handler {
	return &Handler{db: db}
}

func (h *Handler) ListFrameworks(c *fiber.Ctx) error {
	tid := auth.TenantID(c)
	clusterID := c.Query("cluster_id")

	q := `SELECT * FROM compliance_frameworks WHERE tenant_id=$1`
	args := []any{tid}
	if clusterID != "" {
		q += ` AND cluster_id=$2`
		args = append(args, clusterID)
	}
	q += ` ORDER BY name`

	var frameworks []models.ComplianceFramework
	if err := h.db.SelectContext(c.Context(), &frameworks, q, args...); err != nil {
		return response.InternalError(c, err)
	}
	return response.OK(c, frameworks)
}

func (h *Handler) GetFramework(c *fiber.Ctx) error {
	tid := auth.TenantID(c)
	var fw models.ComplianceFramework
	if err := h.db.GetContext(c.Context(), &fw,
		`SELECT * FROM compliance_frameworks WHERE tenant_id=$1 AND id=$2`, tid, c.Params("id"),
	); err != nil {
		return response.NotFound(c, "framework not found")
	}

	var controls []models.ComplianceControl
	if err := h.db.SelectContext(c.Context(), &controls,
		`SELECT * FROM compliance_controls WHERE tenant_id=$1 AND framework_id=$2 ORDER BY section, control_id`,
		tid, fw.ID,
	); err != nil {
		return response.InternalError(c, err)
	}

	return response.OK(c, fiber.Map{"framework": fw, "controls": controls})
}

func (h *Handler) ListControls(c *fiber.Ctx) error {
	tid := auth.TenantID(c)
	var controls []models.ComplianceControl
	if err := h.db.SelectContext(c.Context(), &controls,
		`SELECT * FROM compliance_controls WHERE tenant_id=$1 AND framework_id=$2 ORDER BY section, control_id`,
		tid, c.Params("frameworkID"),
	); err != nil {
		return response.InternalError(c, err)
	}
	return response.OK(c, controls)
}

func (h *Handler) Summary(c *fiber.Ctx) error {
	tid := auth.TenantID(c)

	type FrameworkSummary struct {
		models.ComplianceFramework
		LastAssessedAgo string `json:"last_assessed_ago"`
	}

	var frameworks []models.ComplianceFramework
	if err := h.db.SelectContext(c.Context(), &frameworks,
		`SELECT * FROM compliance_frameworks WHERE tenant_id=$1 ORDER BY score DESC`, tid,
	); err != nil {
		return response.InternalError(c, err)
	}

	summaries := make([]FrameworkSummary, len(frameworks))
	now := time.Now()
	for i, fw := range frameworks {
		summaries[i] = FrameworkSummary{
			ComplianceFramework: fw,
			LastAssessedAgo:     timeAgo(now.Sub(fw.LastAssessed)),
		}
	}

	return response.OK(c, summaries)
}

func timeAgo(d time.Duration) string {
	switch {
	case d < time.Minute:
		return "just now"
	case d < time.Hour:
		return fmt.Sprintf("%dm ago", int(d.Minutes()))
	case d < 24*time.Hour:
		return fmt.Sprintf("%dh ago", int(d.Hours()))
	default:
		return fmt.Sprintf("%dd ago", int(d.Hours()/24))
	}
}
