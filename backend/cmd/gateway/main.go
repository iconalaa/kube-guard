package main

import (
	"fmt"
	"os"
	"os/signal"
	"syscall"

	"github.com/joho/godotenv"
	"github.com/kubeguard/backend/internal/asset"
	"github.com/kubeguard/backend/internal/auth"
	"github.com/kubeguard/backend/internal/compliance"
	"github.com/kubeguard/backend/internal/finding"
	"github.com/kubeguard/backend/internal/gateway"
	"github.com/kubeguard/backend/internal/risk"
	"github.com/kubeguard/backend/internal/scan"
	"github.com/kubeguard/backend/pkg/config"
	"github.com/kubeguard/backend/pkg/db"
	"github.com/kubeguard/backend/pkg/logger"
	"github.com/rs/zerolog/log"
)

func main() {
	_ = godotenv.Load()

	cfg := config.Load()
	logger.Init(cfg.Debug)

	postgres, err := db.NewPostgres(cfg.DatabaseURL)
	if err != nil {
		log.Fatal().Err(err).Msg("failed to connect to PostgreSQL")
	}
	defer postgres.Close()

	redis, err := db.NewRedis(cfg.RedisURL)
	if err != nil {
		log.Fatal().Err(err).Msg("failed to connect to Redis")
	}
	defer redis.Close()
	_ = redis // used for rate limiting / caching in future

	// Wire services
	authSvc := auth.NewService(postgres, cfg.JWTSecret, cfg.JWTExpiryHours)
	authH := auth.NewHandler(authSvc)

	assetRepo := asset.NewRepository(postgres)
	assetH := asset.NewHandler(assetRepo)

	findingRepo := finding.NewRepository(postgres)
	findingH := finding.NewHandler(findingRepo)

	scanH := scan.NewHandler(postgres)

	riskEngine := risk.NewEngine(postgres)
	riskH := risk.NewHandler(riskEngine)

	complianceH := compliance.NewHandler(postgres)

	router := gateway.NewRouter(authH, assetH, findingH, scanH, riskH, complianceH, cfg.JWTSecret)
	app := router.Setup()

	// Graceful shutdown
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)

	go func() {
		addr := fmt.Sprintf(":%d", cfg.GatewayPort)
		log.Info().Str("addr", addr).Msg("KubeGuard API Gateway starting")
		if err := app.Listen(addr); err != nil {
			log.Fatal().Err(err).Msg("gateway failed")
		}
	}()

	<-quit
	log.Info().Msg("Shutting down...")
	_ = app.Shutdown()
}
