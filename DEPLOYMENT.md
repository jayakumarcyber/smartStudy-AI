# SmartStudy AI - Deployment Guide

## Prerequisites

- **Node.js** 20+ and **npm**
- **Python** 3.12+
- **PostgreSQL** 16+ (with pgvector) or SQLite (dev only)
- **Redis** 7+ (optional, for rate limiting)
- **Docker** and **Docker Compose** (for containerized deployment)
- **Tesseract OCR** (for document OCR)

---

## Quick Start (Development)

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate    # Windows
source venv/bin/activate # Linux
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:3000` and proxies API requests to the backend.

---

## Environment Configuration

### Backend (`backend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `APP_ENV` | Environment mode | `development` |
| `DEBUG` | Debug mode | `false` |
| `SECRET_KEY` | App secret key | *required* |
| `DATABASE_URL` | Async database URL | `sqlite+aiosqlite:///./smartstudy.db` |
| `DATABASE_SYNC_URL` | Sync database URL | `sqlite:///./smartstudy.db` |
| `JWT_SECRET_KEY` | JWT signing key | *required* |
| `JWT_ACCESS_TOKEN_EXPIRE_MINUTES` | Access token TTL | `15` |
| `JWT_REFRESH_TOKEN_EXPIRE_DAYS` | Refresh token TTL | `7` |
| `CORS_ORIGINS` | Allowed CORS origins | `["http://localhost:3000"]` |
| `REDIS_URL` | Redis connection URL | `redis://localhost:6379/0` |
| `OPENAI_API_KEY` | OpenAI API key | *(empty)* |
| `SENTRY_DSN` | Sentry error tracking | *(empty)* |
| `SMTP_HOST` | Email SMTP host | `smtp.sendgrid.net` |

### Frontend (`frontend/.env.local`)

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | *(empty = same origin proxy)* |

---

## Docker Deployment (Production)

### 1. Clone and Configure

```bash
git clone <repo-url> smartstudy-ai
cd smartstudy-ai
```

### 2. Generate Secrets

```bash
python -c "import secrets; print(f'SECRET_KEY={secrets.token_urlsafe(64)}')"
python -c "import secrets; print(f'JWT_SECRET_KEY={secrets.token_urlsafe(64)}')"
```

Update `backend/.env` with these values.

### 3. SSL Certificates

Place your SSL certificate and key in `docker/ssl/`:
```
docker/ssl/cert.pem
docker/ssl/key.pem
```

For development, generate self-signed certificates:
```bash
mkdir -p docker/ssl
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout docker/ssl/key.pem \
  -out docker/ssl/cert.pem \
  -subj "/CN=localhost"
```

### 4. Build and Start

```bash
cd docker
docker compose build
docker compose up -d
```

### 5. Access the Application

- **Frontend**: https://localhost (or your domain)
- **API Docs**: https://localhost/docs (dev only)
- **Prometheus**: http://localhost:9090
- **Grafana**: http://localhost:3001 (admin/admin)

### 6. Verify

```bash
# Check all containers are running
docker compose ps

# Check health endpoint
curl https://localhost/health

# Test API
curl -X POST https://localhost/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","username":"test","password":"Test1234#!","full_name":"Test User","role":"student"}'
```

---

## Windows Deployment (Production)

### 1. Prerequisites

- Install **Python 3.12+** from python.org
- Install **Node.js 20+** from nodejs.org
- Install **PostgreSQL 16+** with pgvector extension
- Install **Redis 7+** (optional)
- Install **Tesseract OCR** from GitHub releases
- Install **Nginx** from nginx.org (for reverse proxy)

### 2. Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt

# Copy and configure production env
copy .env.production .env
# Edit .env with your settings

# Start with waitress (production ASGI server)
pip install waitress
waitress-serve --host=0.0.0.0 --port=8000 app.main:app
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run build

# Serve with process manager
npm install -g pm2
pm2 start npm --name "smartstudy-frontend" -- start
pm2 save
```

### 4. Nginx Reverse Proxy

Copy `docker/nginx.conf` to your Nginx config directory and adjust paths.

### 5. Run as Windows Services

```powershell
# Install NSSM (Non-Sucking Service Manager)
winget install nssm

# Register services
nssm install SmartStudyBackend "C:\path\to\venv\Scripts\python.exe" "-m uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4"
nssm install SmartStudyFrontend "C:\Program Files\nodejs\node.exe" "C:\path\to\frontend\node_modules\.bin\next" "start -p 3000"

# Start services
nssm start SmartStudyBackend
nssm start SmartStudyFrontend
```

---

## Linux Deployment (Production)

### 1. Prerequisites

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install -y python3.12 python3.12-venv nodejs npm postgresql postgresql-client redis-server tesseract-ocr nginx

# Enable PostgreSQL and Redis
sudo systemctl enable postgresql redis-server
sudo systemctl start postgresql redis-server
```

### 2. Backend Service (systemd)

Create `/etc/systemd/system/smartstudy-backend.service`:

```ini
[Unit]
Description=SmartStudy AI Backend
After=network.target postgresql.service redis-server.service

[Service]
Type=simple
User=smartstudy
WorkingDirectory=/opt/smartstudy-ai/backend
EnvironmentFile=/opt/smartstudy-ai/backend/.env
ExecStart=/opt/smartstudy-ai/backend/venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

### 3. Frontend Service (systemd)

Create `/etc/systemd/system/smartstudy-frontend.service`:

```ini
[Unit]
Description=SmartStudy AI Frontend
After=network.target

[Type=simple]
User=smartstudy
WorkingDirectory=/opt/smartstudy-ai/frontend
ExecStart=/usr/bin/node /opt/smartstudy-ai/frontend/node_modules/.bin/next start -p 3000
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

### 4. Enable Services

```bash
sudo systemctl daemon-reload
sudo systemctl enable smartstudy-backend smartstudy-frontend
sudo systemctl start smartstudy-backend smartstudy-frontend
```

---

## Database Migrations

```bash
cd backend
alembic upgrade head
```

To create a new migration:
```bash
alembic revision --autogenerate -m "description"
alembic upgrade head
```

---

## Security Checklist

- [ ] `SECRET_KEY` changed from default
- [ ] `JWT_SECRET_KEY` changed from default
- [ ] `DEBUG=false` in production
- [ ] `APP_ENV=production` in production
- [ ] HTTPS configured with valid SSL certificate
- [ ] CORS origins restricted to known domains
- [ ] PostgreSQL password set and secure
- [ ] Redis password set (if exposed)
- [ ] File upload size limits configured
- [ ] Rate limiting enabled
- [ ] API documentation disabled in production (`docs_url=None`)
- [ ] Monitoring and logging configured
- [ ] Regular database backups configured
- [ ] Secrets rotated periodically

---

## Database Indexes

The following indexes are created automatically:

| Table | Index | Type |
|-------|-------|------|
| `users` | `ix_users_email` | UNIQUE |
| `users` | `ix_users_username` | UNIQUE |
| `users` | `ix_users_role` | |
| `users` | `ix_users_is_active` | |
| `sessions` | `ix_sessions_user_id` | |
| `sessions` | `ix_sessions_is_revoked` | |
| `documents` | `ix_documents_user_id` | |
| `documents` | `ix_documents_is_active` | |
| `audit_logs` | `ix_audit_logs_user_id` | |
| `audit_logs` | `ix_audit_logs_action` | |

---

## Performance Optimization

### Backend

- Uvicorn with multiple workers (`--workers 4`)
- Connection pooling (pool_size=20, max_overflow=10)
- Gzip compression
- Database query optimization with indexes
- Redis caching for rate limiting

### Frontend

- Static page generation (35 static pages)
- Optimized bundle splitting
- Tree-shaking via `optimizePackageImports`
- Gzip compression via Nginx

---

## Monitoring

### Prometheus Metrics

Available at `GET /metrics` (backend):
- Python garbage collection stats
- Request duration (via uvicorn)
- Custom application metrics

### Grafana Dashboards

Deploy with Docker Compose (included). Default login: `admin`/`admin`.

### Structured Logging

All logs are in JSON format (`LOG_FORMAT=json`) and include:
- Request ID
- HTTP method and path
- Status code
- Duration (ms)
- Client IP

### Error Tracking

Configure Sentry by setting `SENTRY_DSN` in `.env`:
```
SENTRY_DSN=https://your-dsn@oXXXX.ingest.sentry.io/XXXXX
```
