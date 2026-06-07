package auth

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
	"github.com/jmoiron/sqlx"
	"github.com/kubeguard/backend/pkg/models"
	"golang.org/x/crypto/bcrypt"
)

var (
	ErrInvalidCredentials = errors.New("invalid credentials")
	ErrEmailTaken         = errors.New("email already registered")
)

type Service struct {
	db         *sqlx.DB
	jwtSecret  []byte
	jwtExpiry  time.Duration
}

func NewService(db *sqlx.DB, jwtSecret string, jwtExpiryHours int) *Service {
	return &Service{
		db:        db,
		jwtSecret: []byte(jwtSecret),
		jwtExpiry: time.Duration(jwtExpiryHours) * time.Hour,
	}
}

type RegisterInput struct {
	TenantName string `json:"tenant_name"`
	Name       string `json:"name"`
	Email      string `json:"email"`
	Password   string `json:"password"`
}

type LoginInput struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type AuthResponse struct {
	Token     string      `json:"token"`
	ExpiresAt time.Time   `json:"expires_at"`
	User      models.User `json:"user"`
}

func (s *Service) Register(ctx context.Context, in RegisterInput) (*AuthResponse, error) {
	var exists int
	if err := s.db.QueryRowContext(ctx, `SELECT COUNT(*) FROM users WHERE email=$1`, in.Email).Scan(&exists); err != nil {
		return nil, err
	}
	if exists > 0 {
		return nil, ErrEmailTaken
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(in.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, err
	}

	tenantID := uuid.NewString()
	userID := uuid.NewString()
	now := time.Now()

	tx, err := s.db.BeginTxx(ctx, nil)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()

	if _, err := tx.ExecContext(ctx,
		`INSERT INTO tenants (id, name, slug, plan, created_at, updated_at) VALUES ($1,$2,$3,$4,$5,$5)`,
		tenantID, in.TenantName, slugify(in.TenantName), "free", now,
	); err != nil {
		return nil, err
	}

	if _, err := tx.ExecContext(ctx,
		`INSERT INTO users (id, tenant_id, email, password_hash, name, role, created_at, updated_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$7)`,
		userID, tenantID, in.Email, string(hash), in.Name, models.RoleAdmin, now,
	); err != nil {
		return nil, err
	}

	if err := tx.Commit(); err != nil {
		return nil, err
	}

	user := models.User{
		ID:       userID,
		TenantID: tenantID,
		Email:    in.Email,
		Name:     in.Name,
		Role:     models.RoleAdmin,
	}

	return s.buildAuthResponse(user)
}

func (s *Service) Login(ctx context.Context, in LoginInput) (*AuthResponse, error) {
	var user models.User
	err := s.db.GetContext(ctx, &user,
		`SELECT id, tenant_id, email, password_hash, name, role, created_at, updated_at FROM users WHERE email=$1`, in.Email,
	)
	if err != nil {
		return nil, ErrInvalidCredentials
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(in.Password)); err != nil {
		return nil, ErrInvalidCredentials
	}

	return s.buildAuthResponse(user)
}

func (s *Service) buildAuthResponse(user models.User) (*AuthResponse, error) {
	expiresAt := time.Now().Add(s.jwtExpiry)

	claims := jwt.MapClaims{
		"user_id":   user.ID,
		"tenant_id": user.TenantID,
		"email":     user.Email,
		"role":      string(user.Role),
		"exp":       expiresAt.Unix(),
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	signed, err := token.SignedString(s.jwtSecret)
	if err != nil {
		return nil, fmt.Errorf("sign token: %w", err)
	}

	return &AuthResponse{
		Token:     signed,
		ExpiresAt: expiresAt,
		User:      user,
	}, nil
}

func slugify(s string) string {
	slug := ""
	for _, r := range s {
		if r >= 'a' && r <= 'z' || r >= '0' && r <= '9' {
			slug += string(r)
		} else if r >= 'A' && r <= 'Z' {
			slug += string(r + 32)
		} else {
			slug += "-"
		}
	}
	return slug
}
