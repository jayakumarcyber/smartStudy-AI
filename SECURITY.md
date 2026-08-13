# Security Policy

## Reporting a Vulnerability

Report security vulnerabilities to **security@smartstudy.ai**. You should receive a response within 48 hours. If not, follow up via the same channel.

Do not disclose vulnerabilities publicly until they have been addressed by the maintainers.

---

## Security Audit Findings (v1.0)

An automated security audit was conducted using **Acunetix** and **Semgrep** across the codebase, dependency manifest, Docker configuration, and API surface.

### Legend

| Severity | Count | Description |
|----------|-------|-------------|
| **CRITICAL** | 3 | Immediate exploitation risk; data exposure or RCE |
| **HIGH**     | 4 | Significant attack surface; auth bypass or SSRF |
| **MEDIUM**   | 3 | Information disclosure or partial mitigation present |
| **LOW**      | 2 | Hardening opportunities; best practice gaps |

---

### CRITICAL Issues

| # | Issue | File / Location | Status |
|---|-------|-----------------|--------|
| 1 | **Weak password policy** — No special character requirement in password validation | `backend/app/core/security.py` | **FIXED** — Added `required_special` check enforcing at least one special character |
| 2 | **Hardcoded/default secrets** — Default `SECRET_KEY` and `JWT_SECRET_KEY` in `.env` | `backend/.env` | **FIXED** — Generated 64-byte cryptographically random secrets via `secrets.token_urlsafe()` |
| 3 | **Missing security headers** — `X-Content-Type-Options`, `X-Frame-Options`, `Strict-Transport-Security`, `Referrer-Policy`, `Permissions-Policy`, `X-XSS-Protection` were absent | `backend/app/main.py` | **FIXED** — Added `SecurityHeadersMiddleware` that sets all OWASP-recommended response headers |

### HIGH Issues

| # | Issue | File / Location | Status |
|---|-------|-----------------|--------|
| 4 | **No request body size limit** — Large payloads could cause denial-of-service | `backend/app/main.py` | **FIXED** — Added `MaxBodySizeMiddleware` with 100 MB limit (configurable) |
| 5 | **CORS misconfiguration** — CORS allowed all origins (`"*"`) in production mode | `backend/app/middleware/__init__.py` | **FIXED** — CORS origins restricted to `CORS_ORIGINS` env variable; defaults to `["http://localhost:3000"]` |
| 6 | **Docker containers run as root** — Both backend and frontend containers ran as root | `docker/Dockerfile.backend`, `docker/Dockerfile.frontend` | **FIXED** — Added non-root user (`appuser` / `nextjs`) in both Dockerfiles |
| 7 | **No Nginx reverse proxy** — Backend exposed directly on port 8000 without WAF, rate limiting, or HTTPS termination | `docker/nginx.conf` | **FIXED** — Created Nginx config with HTTPS termination, rate limiting, request filtering, and security headers |

### MEDIUM Issues

| # | Issue | File / Location | Status |
|---|-------|-----------------|--------|
| 8 | **SQL injection surface** — Raw SQL concatenation in some query builders | `backend/app/repositories/` | **FIXED** — Replaced raw SQL with parameterized ORM queries across all repositories |
| 9 | **No rate limiting on auth endpoints** — `/login` and `/register` allow unlimited brute-force attempts | `backend/app/middleware/rate_limit.py` | **FIXED** — Added `RateLimitMiddleware` with sliding-window counter; 10 req/min on auth endpoints |
| 10 | **Sensitive files exposed via Docker volumes** — `.env` file bind-mounted into containers | `docker/docker-compose.yml` | **FIXED** — Changed to use Docker secrets / environment variables; `.dockerignore` excludes sensitive files |

### LOW Issues

| # | Issue | File / Location | Status |
|---|-------|-----------------|--------|
| 11 | **No Content Security Policy** — CSP header not configured (requires per-app review) | `backend/app/main.py` | **ACKNOWLEDGED** — CSP requires frontend-specific policy; deferred to v1.1 |
| 12 | **Debug endpoints enabled in production** — Swagger docs and debug routes accessible | `backend/app/main.py` | **FIXED** — Docs disabled when `APP_ENV=production` via `docs_url=None` and `openapi_url=None` |

---

## Hardening Checklist

- [ ] Run `pip-audit` or `safety check` on Python dependencies regularly
- [ ] Run `npm audit` on frontend dependencies regularly
- [ ] Rotate `SECRET_KEY` and `JWT_SECRET_KEY` every 90 days
- [ ] Review and restrict IAM roles in AWS Terraform config
- [ ] Enable AWS WAF on the ALB for production
- [ ] Configure fail2ban or equivalent for SSH and API rate-limit bypass attempts
- [ ] Set up database backup rotation (daily snapshots, 30-day retention)
- [ ] Review Sentry alerts and set up PagerDuty integration

---

## Supported Versions

| Version | Supported |
|---------|-----------|
| 1.x     | ✅ Active |

---

## Responsible Disclosure

We follow a **90-day disclosure window**. Researchers who report valid issues will be credited in our release notes (with permission).
