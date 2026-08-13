# SmartStudy AI — Infrastructure & DevOps Report

## 1. Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                         Users                                │
└─────────────────────┬───────────────────────────────────────┘
                      │ HTTPS
┌─────────────────────▼───────────────────────────────────────┐
│                    CDN / CloudFront                          │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                    Nginx / Ingress                           │
│              (SSL termination, rate limiting)                │
└──────┬──────────────────────────────────┬───────────────────┘
       │ /api/*                            │ /*
┌──────▼──────┐                  ┌─────────▼──────────┐
│   Backend   │                  │     Frontend        │
│  FastAPI    │◄────────────────►│   Next.js (SSR)    │
│  :8000      │                  │   :3000             │
└──┬───┬───┬──┘                  └─────────┬───────────┘
   │   │   │                               │
   │   │   └───────────────────────────────┘
   │   │
┌──▼───▼──────┐  ┌───────────┐  ┌─────────────────┐
│  PostgreSQL  │  │   Redis    │  │   File Storage   │
│  (pgvector)  │  │  (Cache)   │  │  (Local/S3)     │
└──────────────┘  └───────────┘  └─────────────────┘
```

## 2. Infrastructure Stack

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Frontend** | Next.js 15, React 19 | SSR web application |
| **API Server** | FastAPI (Python 3.12) | REST API + AI endpoints |
| **Database** | PostgreSQL 16 + pgvector | Primary data + vector embeddings |
| **Cache** | Redis 7 | Session store, rate limiting, caching |
| **Reverse Proxy** | Nginx | SSL termination, load balancing, static serving |
| **Container Runtime** | Docker 24+ | Service isolation and deployment |
| **Orchestration** | Kubernetes / Docker Compose | Container orchestration |
| **Monitoring** | Prometheus + Grafana + Loki | Metrics, dashboards, logging |
| **CI/CD** | GitHub Actions | Automated build, test, deploy |

## 3. Scalability Design

### Horizontal Scaling
- **Backend**: Stateless design; scale via `--workers N` or K8s HPA (2-10 replicas)
- **Frontend**: Stateless; scale to 2-6 replicas via HPA
- **Database**: Read replicas for query offloading; connection pooling via PgBouncer (future)
- **Redis**: Redis Cluster mode for distributed caching (future)

### Performance Optimizations
- **Database**: Connection pooling (20 async, 10 sync), pgvector for AI embeddings
- **Caching**: Redis for session data, rate limiting state, AI response cache
- **API**: Tiered rate limiting (general 120/min, auth 10/min, AI 6/min)
- **Frontend**: Bundle optimization (lucide-react, recharts, framer-motion tree-shaking), static asset caching (1 year), image optimization (WebP), console removal in production
- **CDN**: CloudFront for static assets (future)

### Load Testing Strategy
- **Tool**: Locust (Python) / k6 (JavaScript)
- **Test scenarios**: Health check, auth, dashboard, quiz generation, AI chat, search
- **Target thresholds**: P95 < 2s, error rate < 5%, 200 concurrent users

## 4. Deployment Options

| Method | Complexity | Use Case | Startup Time |
|--------|-----------|----------|-------------|
| **Docker Compose** | Low | Development, single-server prod | ~30s |
| **Docker Compose + Monitoring** | Medium | Production with observability | ~45s |
| **Kubernetes** | High | Multi-node production | ~2min |
| **AWS ECS Fargate** | Medium | Serverless container prod | ~1min |
| **Linux bare-metal** | Low | Single-server production | ~15s |
| **Windows** | Medium | Local development | ~20s |

## 5. CI/CD Pipeline

```
Git Push → GitHub Actions
  ├── Backend Lint (Ruff + MyPy)
  ├── Backend Test (pytest + coverage) [requires Postgres service]
  ├── Frontend Lint & TypeCheck
  ├── Frontend Build
  ├── Security Scan (Trivy)
  ├── Docker Build (with build cache)
  │
  └── On main branch:
      ├── Build & Push Images → ghcr.io
      │   ├── smartstudy-backend:latest
      │   ├── smartstudy-backend:{sha}
      │   ├── smartstudy-frontend:latest
      │   └── smartstudy-frontend:{sha}
      │
      └── Deploy:
          ├── Docker: SSH → docker compose pull && up -d
          └── K8s: kubectl apply → rollout status
```

## 6. Security Measures

| Layer | Measure |
|-------|---------|
| **Transport** | TLS 1.2/1.3, HSTS, strong ciphers |
| **API** | JWT tokens, refresh token rotation, rate limiting |
| **Headers** | X-Content-Type-Options, X-Frame-Options, XSS-Protection, Permissions-Policy |
| **Input** | Request validation (Pydantic), max body size (50MB) |
| **Database** | Parameterized queries, connection encryption |
| **Secrets** | Environment variables, K8s secrets, never committed |
| **Container** | Non-root user, read-only root filesystem, Docker security scanning |
| **Dependencies** | Trivy scanning in CI, Snyk (recommended) |

## 7. Monitoring & Observability

### Metrics (Prometheus)
- Request rate, latency (P50/P95/P99), error rate
- Active users, CPU/memory per service
- Database connections, query performance
- Redis hit rate, memory usage

### Dashboards (Grafana)
- Platform Overview (health, request rate, latency, error rate)
- Resource Usage (CPU, memory, disk)
- Database Performance (connections, slow queries)
- User Activity (active users, top endpoints)

### Logging (Loki + Promtail)
- Structured JSON logging (structlog)
- Centralized log aggregation
- Request ID tracing across services
- Log retention: 30 days

### Alerts
| Alert | Condition | Severity |
|-------|-----------|----------|
| Backend Down | `up == 0` for 1m | Critical |
| High Error Rate | 5xx > 5% for 5m | Critical |
| High Latency | P95 > 2s for 5m | Warning |
| High CPU | > 80% for 5m | Warning |
| High Memory | > 1GB for 5m | Warning |
| Low Disk | < 10% free | Critical |

## 8. Database Management

### Migration Strategy
- **Tool**: Alembic with auto-generation
- **Process**: `alembic revision --autogenerate -m "description"` → review → commit → `alembic upgrade head` in CI/CD
- **Initial setup**: `init_db()` creates all tables; migrations add incremental changes

### Backup Strategy
| Type | Frequency | Retention | Method |
|------|-----------|-----------|--------|
| Full DB | Daily | 7 days | `pg_dump` → gzip |
| Weekly | Weekly | 4 weeks | Docker pgbackup |
| Monthly | Monthly | 6 months | pgbackup |

### Recovery
- Point-in-time recovery via WAL archiving (future)
- Full restore from latest backup: `scripts/restore.sh <backup-file>`

## 9. Cost Estimates (Production)

| Service | Estimated Monthly Cost |
|---------|----------------------|
| 2 x t3.medium EC2 (app) | ~$60 |
| 1 x db.t3.medium RDS (PostgreSQL) | ~$50 |
| 1 x cache.t3.micro ElastiCache (Redis) | ~$15 |
| Load Balancer | ~$20 |
| S3 (storage + CDN) | ~$10 |
| ECR (container registry) | ~$5 |
| **Total** | **~$160/month** |

## 10. Remaining Improvements

### Short-term
- [ ] Implement Redis-backed rate limiting (replace in-memory)
- [ ] Add PgBouncer for production database connection pooling
- [ ] Configure automated SSL renewal with cert-manager
- [ ] Set up WAL archiving for point-in-time recovery
- [ ] Add end-to-end tests with Playwright/Cypress

### Medium-term
- [ ] Implement blue-green deployment strategy
- [ ] Add feature flags with LaunchDarkly or Unleash
- [ ] Set up Synthetic monitoring (Checkly, Grafana Cloud)
- [ ] Implement database read replicas for query offloading
- [ ] Add distributed tracing with OpenTelemetry

### Long-term
- [ ] Migrate to microservices for AI/ML workloads
- [ ] Implement GraphQL federation for API gateway
- [ ] Multi-region deployment for global users
- [ ] Auto-scaling based on custom metrics (queue depth, AI latency)
- [ ] Chaos engineering experiments with Litmus/Gremlin
