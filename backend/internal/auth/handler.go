package auth

import (
	"errors"

	"github.com/gofiber/fiber/v2"
	"github.com/kubeguard/backend/pkg/response"
)

type Handler struct {
	svc *Service
}

func NewHandler(svc *Service) *Handler {
	return &Handler{svc: svc}
}

func (h *Handler) Register(c *fiber.Ctx) error {
	var in RegisterInput
	if err := c.BodyParser(&in); err != nil {
		return response.BadRequest(c, "invalid request body")
	}
	if in.Email == "" || in.Password == "" || in.Name == "" || in.TenantName == "" {
		return response.BadRequest(c, "tenant_name, name, email, and password are required")
	}

	res, err := h.svc.Register(c.Context(), in)
	if err != nil {
		if errors.Is(err, ErrEmailTaken) {
			return response.BadRequest(c, "email already registered")
		}
		return response.InternalError(c, err)
	}

	return response.Created(c, res)
}

func (h *Handler) Login(c *fiber.Ctx) error {
	var in LoginInput
	if err := c.BodyParser(&in); err != nil {
		return response.BadRequest(c, "invalid request body")
	}

	res, err := h.svc.Login(c.Context(), in)
	if err != nil {
		if errors.Is(err, ErrInvalidCredentials) {
			return response.Unauthorized(c, "invalid credentials")
		}
		return response.InternalError(c, err)
	}

	return response.OK(c, res)
}

func (h *Handler) Me(c *fiber.Ctx) error {
	claims := claimsFromCtx(c)
	return response.OK(c, fiber.Map{
		"user_id":   claims.UserID,
		"tenant_id": claims.TenantID,
		"email":     claims.Email,
		"role":      claims.Role,
	})
}
