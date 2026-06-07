package risk

import (
	"github.com/gofiber/fiber/v2"
	"github.com/kubeguard/backend/pkg/response"
)

type Handler struct {
	engine *Engine
}

func NewHandler(engine *Engine) *Handler {
	return &Handler{engine: engine}
}

func (h *Handler) Calculate(c *fiber.Ctx) error {
	var in ScoreInput
	if err := c.BodyParser(&in); err != nil {
		return response.BadRequest(c, "invalid request body")
	}
	if in.Finding == nil {
		return response.BadRequest(c, "finding is required")
	}

	result := h.engine.Calculate(c.Context(), in)
	return response.OK(c, result)
}
