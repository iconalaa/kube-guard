-- Tenants (multi-tenancy root)
CREATE TABLE tenants (
    id         TEXT PRIMARY KEY,
    name       TEXT NOT NULL,
    slug       TEXT NOT NULL UNIQUE,
    plan       TEXT NOT NULL DEFAULT 'free',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Users
CREATE TABLE users (
    id            TEXT PRIMARY KEY,
    tenant_id     TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    name          TEXT NOT NULL,
    role          TEXT NOT NULL DEFAULT 'engineer',
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_users_tenant ON users(tenant_id);
CREATE INDEX idx_users_email  ON users(email);

-- Clusters
CREATE TABLE clusters (
    id          TEXT PRIMARY KEY,
    tenant_id   TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name        TEXT NOT NULL,
    provider    TEXT NOT NULL DEFAULT 'on-prem',
    region      TEXT NOT NULL DEFAULT '',
    k8s_version TEXT NOT NULL DEFAULT '',
    status      TEXT NOT NULL DEFAULT 'unknown',
    node_count  INT  NOT NULL DEFAULT 0,
    last_seen   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_clusters_tenant ON clusters(tenant_id);

-- Nodes
CREATE TABLE nodes (
    id              TEXT PRIMARY KEY,
    tenant_id       TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    cluster_id      TEXT NOT NULL REFERENCES clusters(id) ON DELETE CASCADE,
    name            TEXT NOT NULL,
    status          TEXT NOT NULL DEFAULT 'unknown',
    role            TEXT NOT NULL DEFAULT 'worker',
    os_image        TEXT NOT NULL DEFAULT '',
    kubelet_version TEXT NOT NULL DEFAULT '',
    cpu_capacity    TEXT NOT NULL DEFAULT '',
    mem_capacity    TEXT NOT NULL DEFAULT '',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_nodes_cluster ON nodes(cluster_id);

-- Namespaces
CREATE TABLE namespaces (
    id         TEXT PRIMARY KEY,
    tenant_id  TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    cluster_id TEXT NOT NULL REFERENCES clusters(id) ON DELETE CASCADE,
    name       TEXT NOT NULL,
    status     TEXT NOT NULL DEFAULT 'active',
    labels     JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_namespaces_cluster ON namespaces(cluster_id);

-- Pods
CREATE TABLE pods (
    id           TEXT PRIMARY KEY,
    tenant_id    TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    cluster_id   TEXT NOT NULL REFERENCES clusters(id) ON DELETE CASCADE,
    namespace_id TEXT REFERENCES namespaces(id) ON DELETE SET NULL,
    node_id      TEXT REFERENCES nodes(id) ON DELETE SET NULL,
    name         TEXT NOT NULL,
    status       TEXT NOT NULL DEFAULT 'unknown',
    labels       JSONB NOT NULL DEFAULT '{}',
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_pods_cluster   ON pods(cluster_id);
CREATE INDEX idx_pods_namespace ON pods(namespace_id);

-- Containers
CREATE TABLE containers (
    id           TEXT PRIMARY KEY,
    tenant_id    TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    pod_id       TEXT NOT NULL REFERENCES pods(id) ON DELETE CASCADE,
    name         TEXT NOT NULL,
    image        TEXT NOT NULL,
    image_tag    TEXT NOT NULL DEFAULT 'latest',
    image_digest TEXT NOT NULL DEFAULT '',
    status       TEXT NOT NULL DEFAULT 'running',
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_containers_pod ON containers(pod_id);

-- Findings
CREATE TABLE findings (
    id          TEXT PRIMARY KEY,
    tenant_id   TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    title       TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    severity    TEXT NOT NULL,
    status      TEXT NOT NULL DEFAULT 'open',
    category    TEXT NOT NULL,
    cve         TEXT,
    cvss        NUMERIC(4,1),
    risk_score  INT  NOT NULL DEFAULT 0,
    asset_id    TEXT NOT NULL,
    asset_type  TEXT NOT NULL,
    asset_name  TEXT NOT NULL,
    cluster_id  TEXT NOT NULL REFERENCES clusters(id) ON DELETE CASCADE,
    namespace   TEXT,
    assigned_to TEXT REFERENCES users(id) ON DELETE SET NULL,
    remediation TEXT NOT NULL DEFAULT '',
    source      TEXT NOT NULL DEFAULT 'manual',
    first_seen  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_seen   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at TIMESTAMPTZ,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_findings_tenant   ON findings(tenant_id);
CREATE INDEX idx_findings_severity ON findings(severity);
CREATE INDEX idx_findings_status   ON findings(status);
CREATE INDEX idx_findings_cluster  ON findings(cluster_id);

-- Scans
CREATE TABLE scans (
    id            TEXT PRIMARY KEY,
    tenant_id     TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    cluster_id    TEXT NOT NULL REFERENCES clusters(id) ON DELETE CASCADE,
    type          TEXT NOT NULL DEFAULT 'full',
    status        TEXT NOT NULL DEFAULT 'pending',
    scanners      TEXT[] NOT NULL DEFAULT '{}',
    total_items   INT NOT NULL DEFAULT 0,
    scanned_items INT NOT NULL DEFAULT 0,
    findings_new  INT NOT NULL DEFAULT 0,
    error         TEXT,
    started_at    TIMESTAMPTZ,
    completed_at  TIMESTAMPTZ,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by    TEXT NOT NULL
);
CREATE INDEX idx_scans_tenant  ON scans(tenant_id);
CREATE INDEX idx_scans_cluster ON scans(cluster_id);

-- Incidents
CREATE TABLE incidents (
    id               TEXT PRIMARY KEY,
    tenant_id        TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    title            TEXT NOT NULL,
    description      TEXT NOT NULL DEFAULT '',
    severity         TEXT NOT NULL,
    status           TEXT NOT NULL DEFAULT 'active',
    cluster_id       TEXT NOT NULL REFERENCES clusters(id) ON DELETE CASCADE,
    assigned_to      TEXT REFERENCES users(id) ON DELETE SET NULL,
    related_findings TEXT[] NOT NULL DEFAULT '{}',
    tags             TEXT[] NOT NULL DEFAULT '{}',
    resolved_at      TIMESTAMPTZ,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_incidents_tenant ON incidents(tenant_id);

-- Compliance frameworks
CREATE TABLE compliance_frameworks (
    id               TEXT PRIMARY KEY,
    tenant_id        TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    cluster_id       TEXT NOT NULL REFERENCES clusters(id) ON DELETE CASCADE,
    name             TEXT NOT NULL,
    version          TEXT NOT NULL DEFAULT '',
    score            INT  NOT NULL DEFAULT 0,
    total_controls   INT  NOT NULL DEFAULT 0,
    passed_controls  INT  NOT NULL DEFAULT 0,
    warn_controls    INT  NOT NULL DEFAULT 0,
    failed_controls  INT  NOT NULL DEFAULT 0,
    last_assessed    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Compliance controls
CREATE TABLE compliance_controls (
    id                TEXT PRIMARY KEY,
    tenant_id         TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    framework_id      TEXT NOT NULL REFERENCES compliance_frameworks(id) ON DELETE CASCADE,
    section           TEXT NOT NULL,
    control_id        TEXT NOT NULL,
    title             TEXT NOT NULL,
    description       TEXT NOT NULL DEFAULT '',
    status            TEXT NOT NULL DEFAULT 'not_applicable',
    remediation_steps TEXT NOT NULL DEFAULT '',
    checked_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_controls_framework ON compliance_controls(framework_id);
