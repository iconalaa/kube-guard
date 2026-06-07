.PHONY: dev infra stop logs backend frontend tidy migrate lint

## Start all infrastructure (postgres, redis, minio)
infra:
	docker compose up -d postgres redis minio
	@echo "Infra running — postgres:5432  redis:6379  minio:9000"

## Run the Go gateway in dev mode
backend:
	cd backend && go run ./cmd/gateway

## Run the Next.js frontend in dev mode
frontend:
	cd frontend && npm run dev

## Run everything (infra + backend + frontend) — requires tmux or separate terminals
dev: infra
	@echo ""
	@echo "Now run these in separate terminals:"
	@echo "  make backend   → API gateway on :8080"
	@echo "  make frontend  → Next.js on :3000"
	@echo ""

## Stop all docker containers
stop:
	docker compose down

## Tail all logs
logs:
	docker compose logs -f

## Run database migrations manually
migrate:
	docker compose exec postgres psql -U kubeguard -d kubeguard -f /docker-entrypoint-initdb.d/001_init.up.sql

## Download Go dependencies
tidy:
	cd backend && go mod tidy

## Run Go linter (requires golangci-lint)
lint:
	cd backend && golangci-lint run ./...

## Build all Docker images
build:
	docker compose build

## Full stack up (build + run)
up:
	docker compose up --build
