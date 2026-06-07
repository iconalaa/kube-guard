package gateway

import (
	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/recover"
	authHandler "github.com/kubeguard/backend/internal/auth"
	assetHandler "github.com/kubeguard/backend/internal/asset"
	findingHandler "github.com/kubeguard/backend/internal/finding"
	scanHandler "github.com/kubeguard/backend/internal/scan"
	riskHandler "github.com/kubeguard/backend/internal/risk"
	complianceHandler "github.com/kubeguard/backend/internal/compliance"
	"github.com/kubeguard/backend/internal/gateway/middleware"
)

type Router struct {
	app        *fiber.App
	auth       *authHandler.Handler
	asset      *assetHandler.Handler
	finding    *findingHandler.Handler
	scan       *scanHandler.Handler
	risk       *riskHandler.Handler
	compliance *complianceHandler.Handler
	jwtSecret  string
}

func NewRouter(
	auth *authHandler.Handler,
	asset *assetHandler.Handler,
	finding *findingHandler.Handler,
	scan *scanHandler.Handler,
	risk *riskHandler.Handler,
	compliance *complianceHandler.Handler,
	jwtSecret string,
) *Router {
	app := fiber.New(fiber.Config{
		ErrorHandler: func(c *fiber.Ctx, err error) error {
			code := fiber.StatusInternalServerError
			if e, ok := err.(*fiber.Error); ok {
				code = e.Code
			}
			return c.Status(code).JSON(fiber.Map{"error": err.Error()})
		},
	})

	return &Router{
		app:        app,
		auth:       auth,
		asset:      asset,
		finding:    finding,
		scan:       scan,
		risk:       risk,
		compliance: compliance,
		jwtSecret:  jwtSecret,
	}
}

func (r *Router) Setup() *fiber.App {
	r.app.Use(recover.New())
	r.app.Use(middleware.CORS())
	r.app.Use(middleware.Logger())

	api := r.app.Group("/api/v1")

	// Health
	api.Get("/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{"status": "ok"})
	})

	// Public auth routes
	api.Post("/auth/register", r.auth.Register)
	api.Post("/auth/login", r.auth.Login)

	// Protected routes
	protected := api.Group("", middleware.JWT(r.jwtSecret))

	protected.Get("/auth/me", r.auth.Me)

	// Assets
	protected.Get("/clusters", r.asset.ListClusters)
	protected.Post("/clusters", r.asset.CreateCluster)
	protected.Get("/clusters/:id", r.asset.GetCluster)
	protected.Delete("/clusters/:id", r.asset.DeleteCluster)
	protected.Get("/clusters/:id/stats", r.asset.ClusterStats)
	protected.Get("/clusters/:clusterID/nodes", r.asset.ListNodes)
	protected.Get("/clusters/:clusterID/namespaces", r.asset.ListNamespaces)
	protected.Get("/clusters/:clusterID/pods", r.asset.ListPods)
	protected.Get("/pods/:podID/containers", r.asset.ListContainers)

	// Findings
	protected.Get("/findings", r.finding.List)
	protected.Post("/findings", r.finding.Create)
	protected.Get("/findings/stats", r.finding.Stats)
	protected.Get("/findings/:id", r.finding.Get)
	protected.Put("/findings/:id", r.finding.Update)
	protected.Delete("/findings/:id", r.finding.Delete)

	// Scans
	protected.Get("/scans", r.scan.List)
	protected.Post("/scans", r.scan.Start)
	protected.Get("/scans/:id", r.scan.Get)

	// Risk
	protected.Post("/risk/calculate", r.risk.Calculate)

	// Compliance
	protected.Get("/compliance/frameworks", r.compliance.ListFrameworks)
	protected.Get("/compliance/summary", r.compliance.Summary)
	protected.Get("/compliance/frameworks/:id", r.compliance.GetFramework)
	protected.Get("/compliance/frameworks/:frameworkID/controls", r.compliance.ListControls)

	return r.app
}
