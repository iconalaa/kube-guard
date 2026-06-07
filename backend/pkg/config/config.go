package config

import (
	"os"
	"strconv"
)

type Config struct {
	// Ports
	GatewayPort    int
	AssetPort      int
	FindingPort    int
	ScanPort       int
	RiskPort       int
	CompliancePort int

	// PostgreSQL
	DatabaseURL string

	// Redis
	RedisURL string

	// MinIO
	MinioEndpoint   string
	MinioAccessKey  string
	MinioSecretKey  string
	MinioBucket     string
	MinioUseSSL     bool

	// JWT
	JWTSecret     string
	JWTExpiryHours int

	// Internal service URLs (used by gateway)
	AssetSvcURL      string
	FindingSvcURL    string
	ScanSvcURL       string
	RiskSvcURL       string
	ComplianceSvcURL string

	// App
	Environment string
	Debug       bool
}

func Load() *Config {
	return &Config{
		GatewayPort:    envInt("GATEWAY_PORT", 8080),
		AssetPort:      envInt("ASSET_SVC_PORT", 8081),
		FindingPort:    envInt("FINDING_SVC_PORT", 8082),
		ScanPort:       envInt("SCAN_SVC_PORT", 8083),
		RiskPort:       envInt("RISK_SVC_PORT", 8084),
		CompliancePort: envInt("COMPLIANCE_SVC_PORT", 8085),

		DatabaseURL: env("DATABASE_URL", "postgres://kubeguard:kubeguard@localhost:5432/kubeguard?sslmode=disable"),

		RedisURL: env("REDIS_URL", "redis://localhost:6379"),

		MinioEndpoint:  env("MINIO_ENDPOINT", "localhost:9000"),
		MinioAccessKey: env("MINIO_ACCESS_KEY", "minioadmin"),
		MinioSecretKey: env("MINIO_SECRET_KEY", "minioadmin"),
		MinioBucket:    env("MINIO_BUCKET", "kubeguard"),
		MinioUseSSL:    envBool("MINIO_USE_SSL", false),

		JWTSecret:      env("JWT_SECRET", "change-me-in-production"),
		JWTExpiryHours: envInt("JWT_EXPIRY_HOURS", 24),

		AssetSvcURL:      env("ASSET_SVC_URL", "http://localhost:8081"),
		FindingSvcURL:    env("FINDING_SVC_URL", "http://localhost:8082"),
		ScanSvcURL:       env("SCAN_SVC_URL", "http://localhost:8083"),
		RiskSvcURL:       env("RISK_SVC_URL", "http://localhost:8084"),
		ComplianceSvcURL: env("COMPLIANCE_SVC_URL", "http://localhost:8085"),

		Environment: env("ENVIRONMENT", "development"),
		Debug:       envBool("DEBUG", true),
	}
}

func env(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

func envInt(key string, fallback int) int {
	if v := os.Getenv(key); v != "" {
		if i, err := strconv.Atoi(v); err == nil {
			return i
		}
	}
	return fallback
}

func envBool(key string, fallback bool) bool {
	if v := os.Getenv(key); v != "" {
		b, err := strconv.ParseBool(v)
		if err == nil {
			return b
		}
	}
	return fallback
}
