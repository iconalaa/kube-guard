package auth

import (
	"github.com/gofiber/fiber/v2"
	"github.com/golang-jwt/jwt/v5"
	"github.com/kubeguard/backend/pkg/models"
)

func Claims(c *fiber.Ctx) models.TokenClaims {
	token := c.Locals("user").(*jwt.Token)
	m := token.Claims.(jwt.MapClaims)
	return models.TokenClaims{
		UserID:   m["user_id"].(string),
		TenantID: m["tenant_id"].(string),
		Email:    m["email"].(string),
		Role:     models.UserRole(m["role"].(string)),
	}
}

func TenantID(c *fiber.Ctx) string {
	return Claims(c).TenantID
}

func claimsFromCtx(c *fiber.Ctx) models.TokenClaims {
	return Claims(c)
}
