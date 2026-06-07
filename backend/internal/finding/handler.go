package finding

import (
	"strconv"
	"strings"

	"github.com/gofiber/fiber/v2"
	"github.com/kubeguard/backend/internal/auth"
	"github.com/kubeguard/backend/pkg/models"
	"github.com/kubeguard/backend/pkg/response"
)

type Handler struct {
	repo *Repository
}

func NewHandler(repo *Repository) *Handler {
	return &Handler{repo: repo}
}

func (h *Handler) List(c *fiber.Ctx) error {
	tid := auth.TenantID(c)

	page, _ := strconv.Atoi(c.Query("page", "1"))
	perPage, _ := strconv.Atoi(c.Query("per_page", "25"))

	f := models.FindingFilter{
		TenantID:  tid,
		ClusterID: c.Query("cluster_id"),
		Search:    c.Query("search"),
		SortBy:    c.Query("sort_by", "created_at"),
		SortDir:   c.Query("sort_dir", "desc"),
		Page:      page,
		PerPage:   perPage,
	}

	if sev := c.Query("severity"); sev != "" {
		for _, s := range strings.Split(sev, ",") {
			f.Severity = append(f.Severity, models.Severity(s))
		}
	}
	if st := c.Query("status"); st != "" {
		for _, s := range strings.Split(st, ",") {
			f.Status = append(f.Status, models.FindingStatus(s))
		}
	}

	findings, total, err := h.repo.List(c.Context(), f)
	if err != nil {
		return response.InternalError(c, err)
	}

	totalPages := int(total) / perPage
	if int(total)%perPage != 0 {
		totalPages++
	}

	return response.Paginated(c, findings, response.Meta{
		Page:       page,
		PerPage:    perPage,
		TotalItems: total,
		TotalPages: totalPages,
	})
}

func (h *Handler) Get(c *fiber.Ctx) error {
	tid := auth.TenantID(c)
	f, err := h.repo.Get(c.Context(), tid, c.Params("id"))
	if err != nil {
		return response.NotFound(c, "finding not found")
	}
	return response.OK(c, f)
}

func (h *Handler) Create(c *fiber.Ctx) error {
	tid := auth.TenantID(c)
	var f models.Finding
	if err := c.BodyParser(&f); err != nil {
		return response.BadRequest(c, "invalid request body")
	}
	f.TenantID = tid
	if err := h.repo.Create(c.Context(), &f); err != nil {
		return response.InternalError(c, err)
	}
	return response.Created(c, f)
}

func (h *Handler) Update(c *fiber.Ctx) error {
	tid := auth.TenantID(c)
	existing, err := h.repo.Get(c.Context(), tid, c.Params("id"))
	if err != nil {
		return response.NotFound(c, "finding not found")
	}

	if err := c.BodyParser(existing); err != nil {
		return response.BadRequest(c, "invalid request body")
	}

	if err := h.repo.Update(c.Context(), existing); err != nil {
		return response.InternalError(c, err)
	}
	return response.OK(c, existing)
}

func (h *Handler) Delete(c *fiber.Ctx) error {
	tid := auth.TenantID(c)
	if err := h.repo.Delete(c.Context(), tid, c.Params("id")); err != nil {
		return response.InternalError(c, err)
	}
	return response.NoContent(c)
}

func (h *Handler) Stats(c *fiber.Ctx) error {
	tid := auth.TenantID(c)
	stats, err := h.repo.Stats(c.Context(), tid)
	if err != nil {
		return response.InternalError(c, err)
	}
	return response.OK(c, stats)
}
