package asset

import (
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

func (h *Handler) ListClusters(c *fiber.Ctx) error {
	tid := auth.TenantID(c)
	clusters, err := h.repo.ListClusters(c.Context(), tid)
	if err != nil {
		return response.InternalError(c, err)
	}
	return response.OK(c, clusters)
}

func (h *Handler) GetCluster(c *fiber.Ctx) error {
	tid := auth.TenantID(c)
	cluster, err := h.repo.GetCluster(c.Context(), tid, c.Params("id"))
	if err != nil {
		return response.NotFound(c, "cluster not found")
	}
	return response.OK(c, cluster)
}

func (h *Handler) CreateCluster(c *fiber.Ctx) error {
	tid := auth.TenantID(c)
	var cluster models.Cluster
	if err := c.BodyParser(&cluster); err != nil {
		return response.BadRequest(c, "invalid request body")
	}
	cluster.TenantID = tid
	if err := h.repo.CreateCluster(c.Context(), &cluster); err != nil {
		return response.InternalError(c, err)
	}
	return response.Created(c, cluster)
}

func (h *Handler) DeleteCluster(c *fiber.Ctx) error {
	tid := auth.TenantID(c)
	if err := h.repo.DeleteCluster(c.Context(), tid, c.Params("id")); err != nil {
		return response.InternalError(c, err)
	}
	return response.NoContent(c)
}

func (h *Handler) ListNodes(c *fiber.Ctx) error {
	tid := auth.TenantID(c)
	nodes, err := h.repo.ListNodes(c.Context(), tid, c.Params("clusterID"))
	if err != nil {
		return response.InternalError(c, err)
	}
	return response.OK(c, nodes)
}

func (h *Handler) ListNamespaces(c *fiber.Ctx) error {
	tid := auth.TenantID(c)
	ns, err := h.repo.ListNamespaces(c.Context(), tid, c.Params("clusterID"))
	if err != nil {
		return response.InternalError(c, err)
	}
	return response.OK(c, ns)
}

func (h *Handler) ListPods(c *fiber.Ctx) error {
	tid := auth.TenantID(c)
	pods, err := h.repo.ListPods(c.Context(), tid, c.Params("clusterID"), c.Query("namespace_id"))
	if err != nil {
		return response.InternalError(c, err)
	}
	return response.OK(c, pods)
}

func (h *Handler) ListContainers(c *fiber.Ctx) error {
	tid := auth.TenantID(c)
	containers, err := h.repo.ListContainers(c.Context(), tid, c.Params("podID"))
	if err != nil {
		return response.InternalError(c, err)
	}
	return response.OK(c, containers)
}

func (h *Handler) ClusterStats(c *fiber.Ctx) error {
	tid := auth.TenantID(c)
	stats, err := h.repo.GetClusterStats(c.Context(), tid, c.Params("id"))
	if err != nil {
		return response.InternalError(c, err)
	}
	return response.OK(c, stats)
}
