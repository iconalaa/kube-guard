# KubeGuard — Full Project Handoff

> **For a new Claude CLI session on Ubuntu.** This document contains everything you need to understand what was built, what state it is in, and exactly what to do next. Read the whole thing before touching any code.

---

## What This Project Is

**KubeGuard** is an enterprise-grade Kubernetes security SaaS platform — think Wiz, Datadog, or Prisma Cloud for K8s. It monitors infrastructure, surfaces vulnerabilities, generates compliance reports, visualizes attack paths, and manages security incidents.

**Target users:** DevOps engineers, Security engineers, Platform teams.

**GitHub repo:** `https://github.com/iconalaa/kube-guard` *(needs to be created and pushed — see "First Thing To Do" below)*

---

## Monorepo Structure

```
kube-guard/
├── frontend/          ← Next.js 16.2.7 UI (fully built, all mock data)
├── backend/           ← Go 1.26 microservice API (scaffolded, compiles clean)
├── docker-compose.yml ← PostgreSQL + Redis + MinIO + Gateway + Frontend
├── Makefile           ← dev workflow commands
├── AGENTS.md          ← Claude-specific instructions (DO NOT DELETE)
├── CLAUDE.md          ← points to AGENTS.md
└── HANDOFF.md         ← this file
```

---

## Frontend — Complete ✅

### Stack
| Package | Version | Notes |
|---|---|---|
| Next.js | 16.2.7 | App Router, route groups |
| TypeScript | 5.x | strict mode |
| Tailwind CSS | v4 | CSS-driven config, NO tailwind.config.ts |
| shadcn/ui | v4 | **Uses Base UI, NOT Radix UI** — critical |
| TanStack Query | v5 | all data fetching |
| Zustand | latest | UI state only |
| React Flow | v12 | attack path graph |
| Recharts | latest | charts |
| next-themes | latest | dark/light theme |
| Inter + JetBrains Mono | via next/font | body + code font |

### Critical: shadcn v4 / Base UI quirks
This project uses **shadcn v4 which is built on Base UI, not Radix UI**. This breaks several Radix patterns:
- `<PopoverTrigger>` does NOT support `asChild` — props go directly on the trigger, not a child element
- `<TooltipTrigger>` does NOT support `asChild`
- `<Tooltip>` does NOT have `delayDuration` prop
- Sidebar uses native HTML `title` attribute for collapsed tooltips (no Tooltip wrapper)

### Tailwind v4 quirks
- No `tailwind.config.ts` — all custom tokens in `frontend/src/app/globals.css` inside `@theme inline {}`
- Dark theme palette: background `#0a0b0e`, card `#111318`, elevated `#1a1d24`, border `#1e2330`, accent cyan `#06b6d4`
- Severity colors: critical `#ef4444`, high `#f97316`, medium `#eab308`, low `#3b82f6`, info `#8b5cf6`

### Pages built (all working with mock data)
| Route | File | Status |
|---|---|---|
| `/` | `src/app/page.tsx` | redirects → `/dashboard` |
| `/dashboard` | `src/app/(main)/dashboard/page.tsx` | KPI cards, charts, infra health, recent findings |
| `/assets` | `src/app/(main)/assets/page.tsx` | asset tree, cluster/pod detail panel |
| `/findings` | `src/app/(main)/findings/page.tsx` | filter bar, sortable table, drawer with tabs |
| `/attack-paths` | `src/app/(main)/attack-paths/page.tsx` | React Flow graph, node detail panel |
| `/compliance` | `src/app/(main)/compliance/page.tsx` | framework cards, heatmap, popovers |
| `/incidents` | `src/app/(main)/incidents/page.tsx` | split list/detail, timeline, comments |
| `/reports` | `src/app/(main)/reports/page.tsx` | report cards, schedule dialog |
| `/integrations` | `src/app/(main)/integrations/page.tsx` | category filter, integration cards |
| `/settings` | `src/app/(main)/settings/page.tsx` | org, security, notifications, appearance tabs |

### Global components
- `src/components/layout/sidebar.tsx` — collapsible sidebar, nav, theme toggle, user profile
- `src/components/layout/ai-copilot-panel.tsx` — sliding AI chat panel
- `src/components/layout/ai-copilot-trigger.tsx` — FAB trigger button

### Mock data (all in `frontend/src/lib/mock-data/`)
- **50 findings** across all severities and categories
- **3 clusters** with nodes, pods, containers, namespaces
- **8 incidents** mixed status
- **5 compliance frameworks** (CIS, NIST, SOC2, ISO27001, Internal)
- **12 React Flow nodes + edges** for attack path visualization
- **6 KPI metrics** with 14-point sparklines

### Build status
```bash
cd frontend && npm run build   # ✅ passes, 0 TypeScript errors, 11 routes
```

### Run frontend
```bash
cd frontend
npm install
npm run dev   # → http://localhost:3000
```

---

## Backend — Scaffolded ✅ (needs DB wired)

### Stack
| Package | Notes |
|---|---|
| Go 1.26 | module: `github.com/kubeguard/backend` |
| Fiber v2 | HTTP framework |
| sqlx | PostgreSQL queries (no ORM) |
| lib/pq | PostgreSQL driver |
| golang-jwt/jwt v5 | JWT auth |
| redis/go-redis v9 | Redis client |
| minio-go v7 | MinIO/S3 client |
| zerolog | structured logging |
| godotenv | .env loading |

### Service structure
```
backend/
├── cmd/gateway/main.go          ← single binary entry point (wires everything)
├── internal/
│   ├── auth/                    ← register, login, JWT claims context
│   ├── asset/                   ← clusters, nodes, namespaces, pods, containers
│   ├── finding/                 ← findings CRUD + stats
│   ├── scan/                    ← scan start/list/get
│   ├── risk/                    ← risk score engine (additive model)
│   ├── compliance/              ← frameworks + controls
│   └── gateway/
│       ├── router.go            ← mounts all routes
│       └── middleware/          ← JWT, CORS, logger
├── pkg/
│   ├── config/config.go         ← env var config
│   ├── db/postgres.go           ← sqlx connection
│   ├── db/redis.go              ← redis client
│   ├── storage/minio.go         ← MinIO client
│   ├── models/                  ← all domain structs (tenant, user, asset, finding, scan, incident, compliance)
│   ├── response/response.go     ← JSON helpers (OK, Created, BadRequest, etc.)
│   └── logger/logger.go         ← zerolog setup
└── migrations/
    ├── 001_init.up.sql           ← full schema (all tables)
    └── 001_init.down.sql
```

### API routes implemented
```
POST /api/v1/auth/register
POST /api/v1/auth/login
GET  /api/v1/auth/me                     (JWT required for all below)

GET  /api/v1/clusters
POST /api/v1/clusters
GET  /api/v1/clusters/:id
DELETE /api/v1/clusters/:id
GET  /api/v1/clusters/:id/stats
GET  /api/v1/clusters/:clusterID/nodes
GET  /api/v1/clusters/:clusterID/namespaces
GET  /api/v1/clusters/:clusterID/pods
GET  /api/v1/pods/:podID/containers

GET  /api/v1/findings               (filter by severity,status,cluster,search; paginated)
POST /api/v1/findings
GET  /api/v1/findings/stats
GET  /api/v1/findings/:id
PUT  /api/v1/findings/:id
DELETE /api/v1/findings/:id

GET  /api/v1/scans
POST /api/v1/scans                  (triggers async scan job)
GET  /api/v1/scans/:id

POST /api/v1/risk/calculate         (additive scoring model)

GET  /api/v1/compliance/frameworks
GET  /api/v1/compliance/summary
GET  /api/v1/compliance/frameworks/:id
GET  /api/v1/compliance/frameworks/:frameworkID/controls
```

### Risk score model (spec)
```
base: critical=9, high=7, medium=5, low=3, info=1
+2  internet exposed
+3  privileged pod
+2.5 secret exposure
+1.5 no network policy
+1  public image
→ Priority: P0(≥13), P1(≥10), P2(≥7), P3(≥4), P4(<4)
```

### Build status
```bash
cd backend && go build ./...   # ✅ compiles clean
```

### Run backend (needs DB running first)
```bash
cp backend/.env.example backend/.env
cd backend && go run ./cmd/gateway   # → :8080
```

---

## Infrastructure

### docker-compose.yml (at root)
Services defined:
- `postgres` — port 5432, mounts `backend/migrations/` as init scripts
- `redis` — port 6379
- `minio` — port 9000 (API) + 9001 (web console)
- `gateway` — port 8080 (Go backend)
- `frontend` — port 3000 (Next.js)

### Start infra only (for local dev)
```bash
docker compose up -d postgres redis minio
```

### Full stack
```bash
docker compose up --build
```

---

## Database Schema

Full schema in `backend/migrations/001_init.up.sql`. Tables (all have `tenant_id` for multi-tenancy):

```
tenants           id, name, slug, plan
users             id, tenant_id, email, password_hash, name, role
clusters          id, tenant_id, name, provider, region, k8s_version, status
nodes             id, tenant_id, cluster_id, name, role, os_image
namespaces        id, tenant_id, cluster_id, name, labels(JSONB)
pods              id, tenant_id, cluster_id, namespace_id, node_id, labels(JSONB)
containers        id, tenant_id, pod_id, name, image, image_tag, image_digest
findings          id, tenant_id, severity, status, category, cve, cvss, risk_score, asset_*, remediation, source
scans             id, tenant_id, cluster_id, type, status, scanners(TEXT[])
incidents         id, tenant_id, severity, status, related_findings(TEXT[]), tags(TEXT[])
compliance_frameworks   id, tenant_id, cluster_id, score, pass/warn/fail counts
compliance_controls     id, tenant_id, framework_id, section, control_id, status
```

---

## Environment Variables

See `backend/.env.example`. Key ones:
```
DATABASE_URL=postgres://kubeguard:kubeguard@localhost:5432/kubeguard?sslmode=disable
REDIS_URL=redis://localhost:6379
MINIO_ENDPOINT=localhost:9000
JWT_SECRET=change-me-in-production
```

---

## Makefile Commands

```bash
make infra      # docker compose up postgres + redis + minio
make backend    # go run ./cmd/gateway  → :8080
make frontend   # npm run dev           → :3000
make stop       # docker compose down
make tidy       # go mod tidy
make build      # docker compose build all images
make up         # docker compose up --build (everything)
```

---

## What Is NOT Done Yet (Next Steps)

### P0 — Must do to have a working dev environment
1. **Push to GitHub** — repo not yet created (see below)
2. **Connect frontend to real API** — frontend currently uses all mock data in `frontend/src/lib/mock-data/`. Need to replace TanStack Query fetchers to call `http://localhost:8080/api/v1/...` instead of returning mock objects. Start with findings and clusters.
3. **Incidents API** — `internal/incidents/` handler not yet created (model exists, no handler/routes)

### P1 — Core features needed for MVP
4. **Discovery Service** — agent that connects to K8s API and pushes asset events. Currently assets are inserted manually via API.
5. **Scan integration** — `POST /api/v1/scans` creates a DB row but doesn't actually run Trivy/Kubescape yet. Need to call the scanner binaries and parse results into findings.
6. **Authentication UI** — frontend has no login/register pages. All pages are accessible without auth. Need `/login` and `/register` routes in Next.js and wire to `POST /api/v1/auth/login`.
7. **Graph Service** — `internal/graph/` not created. Attack path graph is currently hardcoded mock data. Plan: use Neo4j or PostgreSQL recursive CTEs.

### P2 — Polish
8. **Reports download** — MinIO client is wired but no endpoint generates/stores actual PDF/CSV reports yet
9. **Webhook integrations** — Integrations page shows cards but no backend for Slack/PagerDuty/Teams notifications
10. **Keycloak/SSO** — Settings page has SSO toggle but no real auth provider wired

---

## First Thing To Do on Ubuntu

```bash
# 1. Clone (after creating GitHub repo)
git clone https://github.com/iconalaa/kube-guard.git
cd kube-guard

# 2. Create GitHub repo and push (if not done on Windows)
gh auth login
gh repo create kube-guard --public --source=. --remote=origin --push

# 3. Start infrastructure
docker compose up -d postgres redis minio

# 4. Verify postgres is up and schema is loaded
docker compose exec postgres psql -U kubeguard -c "\dt"

# 5. Start backend
cp backend/.env.example backend/.env
cd backend && go run ./cmd/gateway &
cd ..

# 6. Test the API
curl http://localhost:8080/api/v1/health
# → {"status":"ok"}

# 7. Start frontend
cd frontend && npm install && npm run dev
# → http://localhost:3000
```

---

## Key Decisions Made (don't re-debate these)

1. **Monorepo** — `frontend/` and `backend/` live in same repo, one `git remote`
2. **No Kafka for MVP** — services communicate directly; Kafka when scale demands it
3. **No Neo4j for MVP** — attack paths use mock data now; will use PostgreSQL recursive CTEs or add Neo4j later
4. **Single Go binary** — all services (asset, finding, scan, risk, compliance) are packages in one `cmd/gateway` binary; can be split later
5. **All-mock frontend** — frontend calls mock fetchers that return static data with a fake 400ms delay; no real API calls yet
6. **Inter font** — switched from Geist (default) to Inter + JetBrains Mono to match Claude chat aesthetic

---

## Git History

| Commit | What |
|---|---|
| `d355146` | Initial commit from Create Next App (original empty Next.js scaffold) |
| *(uncommitted)* | Everything above — full frontend + backend scaffold |

**The second commit has not been made yet.** All work is in the working tree, unstaged.
