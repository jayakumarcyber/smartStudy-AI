# SmartStudy AI Deployment Guide

## Table of Contents
1. [Windows Deployment](#windows-deployment)
2. [Linux Deployment](#linux-deployment)
3. [Docker Deployment](#docker-deployment)
4. [Kubernetes Deployment](#kubernetes-deployment)
5. [Cloud Deployment (AWS)](#cloud-deployment-aws)
6. [Post-Deployment Checklist](#post-deployment-checklist)

---

## Windows Deployment

### Prerequisites
- Python 3.12+
- Node.js 20+
- PostgreSQL 16 with pgvector extension
- Redis 7+

### Quick Start
```powershell
# Clone and setup
git clone <repo-url> smartstudy-ai
cd smartstudy-ai
powershell -ExecutionPolicy Bypass -File scripts/setup.ps1 -Install

# Configure environment
copy backend\.env.example backend\.env
# Edit backend\.env with your settings

# Start development servers
powershell -ExecutionPolicy Bypass -File scripts/setup.ps1 -Dev
```

### Production Mode
```powershell
# Build frontend
cd frontend
npm run build

# Start backend
cd backend
python -m venv venv
venv\Scripts\Activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4

# Start frontend (separate terminal)
cd frontend
npm start
```

### Windows Service Setup
Use NSSM (Non-Sucking Service Manager) to run as Windows services:
```powershell
nssm install SmartStudyBackend "C:\Python312\python.exe" "-m uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4" --appdir "C:\smartstudy-ai\backend"
nssm install SmartStudyFrontend "C:\Program Files\nodejs\npx.cmd" "next start" --appdir "C:\smartstudy-ai\frontend"
```

---

## Linux Deployment

### Prerequisites
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install -y python3.12 python3.12-venv python3-pip nodejs npm postgresql postgresql-client redis-server

# Install pgvector
git clone https://github.com/pgvector/pgvector.git
cd pgvector
make
sudo make install
```

### Quick Start
```bash
# Clone and setup
git clone <repo-url> smartstudy-ai
cd smartstudy-ai
chmod +x scripts/*.sh

# Development mode
bash scripts/start-production.sh

# Production mode
cp backend/.env.production backend/.env
# Edit backend/.env
bash scripts/start-production.sh --prod
```

### Systemd Services

**backend.service** (`/etc/systemd/system/smartstudy-backend.service`):
```ini
[Unit]
Description=SmartStudy AI Backend
After=network.target postgresql.service redis-server.service

[Service]
Type=simple
User=smartstudy
WorkingDirectory=/opt/smartstudy-ai/backend
Environment=PATH=/opt/smartstudy-ai/backend/venv/bin
ExecStart=/opt/smartstudy-ai/backend/venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 4 --limit-max-requests 10000
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

**frontend.service** (`/etc/systemd/system/smartstudy-frontend.service`):
```ini
[Unit]
Description=SmartStudy AI Frontend
After=network.target

[Service]
Type=simple
User=smartstudy
WorkingDirectory=/opt/smartstudy-ai/frontend
ExecStart=/usr/bin/npx next start
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Enable services:
```bash
sudo systemctl enable smartstudy-backend smartstudy-frontend
sudo systemctl start smartstudy-backend smartstudy-frontend
```

---

## Docker Deployment

### Development
```bash
docker compose -f docker/docker-compose.dev.yml up -d --build
```

### Production
```bash
# Set required environment variables
export POSTGRES_PASSWORD=$(openssl rand -base64 32)
export REDIS_PASSWORD=$(openssl rand -base64 32)
export SECRET_KEY=$(python3 -c "import secrets; print(secrets.token_urlsafe(64))")
export JWT_SECRET_KEY=$(python3 -c "import secrets; print(secrets.token_urlsafe(64))")

# Deploy
docker compose -f docker/docker-compose.prod.yml up -d --build

# Check status
docker compose -f docker/docker-compose.prod.yml ps
docker compose -f docker/docker-compose.prod.yml logs -f
```

### Production with Monitoring
```bash
docker compose -f docker/docker-compose.prod.yml -f monitoring/docker-compose.monitoring.yml up -d --build
```

### Useful Commands
```bash
# View logs
docker compose logs -f backend
docker compose logs -f frontend

# Scale backend
docker compose -f docker/docker-compose.prod.yml up -d --scale backend=5

# Database backup
docker exec smartstudy-postgres pg_dump -U postgres smartstudy_ai | gzip > backup.sql.gz

# Database restore
gunzip -c backup.sql.gz | docker exec -i smartstudy-postgres psql -U postgres smartstudy_ai

# Run migrations
docker exec smartstudy-backend alembic upgrade head
```

---

## Kubernetes Deployment

### Prerequisites
- kubectl configured
- cert-manager installed
- nginx-ingress controller installed

### Deploy
```bash
# Create namespace and secrets
kubectl create namespace smartstudy

# Create secrets (replace values)
kubectl create secret generic smartstudy-secrets \
  --namespace smartstudy \
  --from-literal=postgres-password='your-password' \
  --from-literal=redis-password='your-password' \
  --from-literal=database-url='postgresql+asyncpg://postgres:password@smartstudy-postgres:5432/smartstudy_ai' \
  --from-literal=database-sync-url='postgresql://postgres:password@smartstudy-postgres:5432/smartstudy_ai' \
  --from-literal=redis-url='redis://:password@smartstudy-redis:6379/0' \
  --from-literal=secret-key='your-secret-key' \
  --from-literal=jwt-secret='your-jwt-secret'

# Apply all manifests
kubectl apply -f k8s/

# Check deployment status
kubectl get pods -n smartstudy -w
kubectl get svc -n smartstudy
kubectl get hpa -n smartstudy
kubectl get ingress -n smartstudy

# Scale manually
kubectl scale deployment/smartstudy-backend -n smartstudy --replicas=5
kubectl scale deployment/smartstudy-frontend -n smartstudy --replicas=3
```

### Rollback
```bash
# Rollback to previous revision
kubectl rollout undo deployment/smartstudy-backend -n smartstudy

# Rollback to specific revision
kubectl rollout undo deployment/smartstudy-backend -n smartstudy --to-revision=2

# Check rollout history
kubectl rollout history deployment/smartstudy-backend -n smartstudy
```

---

## Cloud Deployment (AWS)

### Using Terraform
```bash
cd infrastructure
terraform init
terraform plan -var="environment=production"
terraform apply -var="environment=production"
```

### Manual AWS Setup
1. **ECS with Fargate**: Deploy using the Terraform configuration in `infrastructure/main.tf`
2. **RDS PostgreSQL**: Create with pgvector extension enabled
3. **ElastiCache Redis**: Create Redis cluster
4. **ALB**: Configure with HTTPS via ACM
5. **CloudFront**: CDN for frontend static assets
6. **S3**: Media/file storage
7. **Route53**: DNS configuration
8. **ECR**: Container image registry

---

## Post-Deployment Checklist

- [ ] Health endpoint returns 200: `curl http://localhost:8000/health`
- [ ] Frontend loads: `curl http://localhost:3000`
- [ ] Database migrations applied
- [ ] SSL certificates valid
- [ ] Rate limiting configured
- [ ] Logging and monitoring active
- [ ] Database backups configured (cron)
- [ ] Environment variables secured
- [ ] CORS configured for production domain
- [ ] Security headers verified
- [ ] Prometheus metrics available: `curl http://localhost:8000/metrics`
- [ ] Grafana dashboard accessible
- [ ] Email/SMTP configured (development: Mailpit on :8025)
