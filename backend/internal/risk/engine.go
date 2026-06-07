package risk

import (
	"context"
	"math"

	"github.com/jmoiron/sqlx"
	"github.com/kubeguard/backend/pkg/models"
)

// Score factors (additive model matching spec)
const (
	baseCritical = 9.0
	baseHigh     = 7.0
	baseMedium   = 5.0
	baseLow      = 3.0
	baseInfo     = 1.0

	factorInternetExposed = 2.0
	factorPrivilegedPod   = 3.0
	factorSecretExposure  = 2.5
	factorNoNetworkPolicy = 1.5
	factorPublicImage     = 1.0
)

type Engine struct {
	db *sqlx.DB
}

func NewEngine(db *sqlx.DB) *Engine {
	return &Engine{db: db}
}

type ScoreInput struct {
	Finding         *models.Finding
	InternetExposed bool
	PrivilegedPod   bool
	SecretExposure  bool
	NoNetworkPolicy bool
	PublicImage     bool
}

type ScoreResult struct {
	BaseScore   float64            `json:"base_score"`
	FinalScore  int                `json:"final_score"`
	Factors     []ContribFactor    `json:"factors"`
	Priority    string             `json:"priority"`
}

type ContribFactor struct {
	Name   string  `json:"name"`
	Value  float64 `json:"value"`
	Active bool    `json:"active"`
}

func (e *Engine) Calculate(ctx context.Context, in ScoreInput) ScoreResult {
	base := severityBase(in.Finding.Severity)

	factors := []ContribFactor{
		{Name: "Internet Exposed",    Value: factorInternetExposed, Active: in.InternetExposed},
		{Name: "Privileged Pod",      Value: factorPrivilegedPod,   Active: in.PrivilegedPod},
		{Name: "Secret Exposure",     Value: factorSecretExposure,  Active: in.SecretExposure},
		{Name: "No Network Policy",   Value: factorNoNetworkPolicy, Active: in.NoNetworkPolicy},
		{Name: "Public Image",        Value: factorPublicImage,     Active: in.PublicImage},
	}

	total := base
	for _, f := range factors {
		if f.Active {
			total += f.Value
		}
	}

	final := int(math.Round(total))
	if in.Finding.CVSS != nil {
		// Blend CVSS into base score
		cvssBase := *in.Finding.CVSS
		total = (total + cvssBase) / 2
		final = int(math.Round(total))
	}

	return ScoreResult{
		BaseScore:  base,
		FinalScore: final,
		Factors:    factors,
		Priority:   priorityLabel(final),
	}
}

func severityBase(s models.Severity) float64 {
	switch s {
	case models.SeverityCritical:
		return baseCritical
	case models.SeverityHigh:
		return baseHigh
	case models.SeverityMedium:
		return baseMedium
	case models.SeverityLow:
		return baseLow
	default:
		return baseInfo
	}
}

func priorityLabel(score int) string {
	switch {
	case score >= 13:
		return "P0 — Immediate Action"
	case score >= 10:
		return "P1 — Fix This Week"
	case score >= 7:
		return "P2 — Fix This Sprint"
	case score >= 4:
		return "P3 — Fix Next Quarter"
	default:
		return "P4 — Monitor"
	}
}
