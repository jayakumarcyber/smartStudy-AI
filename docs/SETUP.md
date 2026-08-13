# SmartStudy AI — Setup Guide

---

## Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| **Node.js** | 20+ | Frontend runtime |
| **npm** | 10+ | Package manager |
| **Python** | 3.12+ | Backend runtime |
| **PostgreSQL** | 16+ | Primary database (with pgvector extension) |
| **Redis** | 7+ | Caching and session storage |
| **Tesseract OCR** | 5.x | OCR for image-based PDFs |
| **Docker** | 24+ | Containerization (optional) |
| **Docker Compose** | 2.20+ | Orchestration (optional) |

### Installing Tesseract OCR

**Windows:**
```powershell
# Download installer from https://github.com/UB-Mannheim/tesseract/wiki
# Add to PATH: C:\Program Files\Tesseract-OCR
```

**macOS:**
```bash
brew install tesseract
```

**Linux:**
```bash
sudo apt update && sudo apt install -y tesseract-ocr
```

---

## Quick Start (Docker)

The fastest way to get everything running:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-org/smartstudy-ai.git
   cd smartstudy-ai
   ```

2. **Configure environment:**
   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.local.example frontend/.env.local
   ```

3. **Edit** `backend/.env` with your actual values (at minimum API keys).

4. **Start all services:**
   ```bash
   docker compose up -d
   ```

5. **Run database migrations:**
   ```bash
   docker compose exec backend alembic upgrade head
   ```

6. **Access the app:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

---

## Manual Setup (Backend)

### 1. Create Python environment

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\Activate

# macOS / Linux
# source .venv/bin/activate
```

### 2. Install dependencies

```bash
pip install --upgrade pip
pip install -r requirements.txt
```

### 3. Configure environment variables

Copy the example env file and edit it:

```bash
cp .env.example .env
```

See the [Environment Variables Reference](#environment-variables-reference) below for all available settings.

### 4. Run database migrations

```bash
# Create the database first (if it doesn't exist):
createdb smartstudy_ai

# Enable pgvector extension:
psql -d smartstudy_ai -c "CREATE EXTENSION IF NOT EXISTS vector;"

# Run migrations:
alembic upgrade head

# (Optional) Seed initial data:
python scripts/seed.py
```

### 5. Start the backend server

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

---

## Manual Setup (Frontend)

### 1. Install dependencies

```bash
cd frontend
npm install
```

### 2. Configure environment variables

```bash
cp .env.local.example .env.local
```

### 3. Start the development server

```bash
npm run dev
```

Runs on http://localhost:3000.

### Additional commands

| Command | Purpose |
|---------|---------|
| `npm run build` | Production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript checks |
| `npm run test` | Run tests |

---

## Docker Setup (Advanced)

### Build and run individual services

```bash
# Build and start all services
docker compose up -d --build

# View logs
docker compose logs -f

# Stop all services
docker compose down

# Reset volumes (destroys all data)
docker compose down -v
```

### Production-like build

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

---

## Environment Variables Reference

### Backend (`backend/.env`)

| Variable | Default | Required | Description |
|----------|---------|----------|-------------|
| `APP_NAME` | `SmartStudy AI` | No | Application display name |
| `APP_VERSION` | `1.0.0` | No | API version |
| `DEBUG` | `false` | No | Enable debug mode |
| `LOG_LEVEL` | `INFO` | No | Logging level |
| `API_V1_PREFIX` | `/api/v1` | No | API route prefix |
| `CORS_ORIGINS` | `["http://localhost:3000"]` | No | Allowed CORS origins |
| `SECRET_KEY` | — | **Yes** | JWT signing secret (generate with `openssl rand -hex 32`) |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `15` | No | JWT access token expiry |
| `REFRESH_TOKEN_EXPIRE_DAYS` | `7` | No | Refresh token expiry |
| `DATABASE_URL` | — | **Yes** | PostgreSQL connection string: `postgresql+asyncpg://user:pass@localhost:5432/smartstudy_ai` |
| `REDIS_URL` | `redis://localhost:6379/0` | No | Redis connection string |
| `SENTRY_DSN` | — | No | Sentry error tracking DSN |
| `RATE_LIMIT_REQUESTS` | `20` | No | Max requests per window |
| `RATE_LIMIT_WINDOW_SECONDS` | `60` | No | Rate limit window |
| `OPENAI_API_KEY` | — | **Yes** | OpenAI API key |
| `OPENAI_MODEL` | `gpt-4` | No | OpenAI model name |
| `GEMINI_API_KEY` | — | No | Google Gemini API key |
| `GEMINI_MODEL` | `gemini-pro` | No | Gemini model name |
| `EMBEDDING_MODEL` | `text-embedding-ada-002` | No | Embedding model |
| `CHROMA_PERSIST_DIR` | `./chroma_db` | No | ChromaDB persistence directory |
| `AWS_ACCESS_KEY_ID` | — | No | AWS S3 access key |
| `AWS_SECRET_ACCESS_KEY` | — | No | AWS S3 secret key |
| `AWS_REGION` | `us-east-1` | No | AWS region |
| `AWS_S3_BUCKET` | — | No | S3 bucket for file storage |
| `SMTP_HOST` | — | No | SMTP server for emails |
| `SMTP_PORT` | `587` | No | SMTP port |
| `SMTP_USER` | — | No | SMTP username |
| `SMTP_PASSWORD` | — | No | SMTP password |
| `SMTP_FROM` | `noreply@smartstudy.ai` | No | Sender email address |
| `MAX_FILE_SIZE_MB` | `50` | No | Max upload file size |
| `ALLOWED_FILE_TYPES` | see .env.example | No | Accepted file extensions |
| `TESSERACT_CMD` | `tesseract` | No | Path to tesseract binary |
| `PROMETHEUS_ENABLED` | `true` | No | Enable /metrics endpoint |

### Frontend (`frontend/.env.local`)

| Variable | Default | Required | Description |
|----------|---------|----------|-------------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000/api/v1` | No | Backend API base URL |
| `NEXT_PUBLIC_WS_URL` | `ws://localhost:8000/ws` | No | WebSocket URL for streaming |
| `NEXT_PUBLIC_SENTRY_DSN` | — | No | Sentry DSN for frontend errors |
| `NEXT_PUBLIC_GA_ID` | — | No | Google Analytics ID |

---

## Verifying the Setup

1. **Check backend health:**
   ```bash
   curl http://localhost:8000/api/v1/health
   ```
   Expected response: `{"status": "healthy", "database": "connected", "redis": "connected"}`

2. **Register a user:**
   ```bash
   curl -X POST http://localhost:8000/api/v1/auth/register \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","username":"testuser","password":"TestP@ss123","full_name":"Test User"}'
   ```

3. **Open the frontend** at http://localhost:3000 and verify the login page loads.

---

## Common Issues & Troubleshooting

### Database connection failed

**Error:** `could not connect to server: Connection refused`

**Solutions:**
- Verify PostgreSQL is running: `pg_isready`
- Check `DATABASE_URL` in `.env` for correct host, port, and credentials
- Ensure the database `smartstudy_ai` exists: `createdb smartstudy_ai`
- Check pgvector extension: `psql -d smartstudy_ai -c "CREATE EXTENSION IF NOT EXISTS vector;"`

### Redis connection failed

**Error:** `Error 111 connecting to localhost:6379. Connection refused`

**Solutions:**
- Start Redis: `redis-server` (or `sudo systemctl start redis` on Linux)
- Verify Redis is running: `redis-cli ping` should return `PONG`
- Check `REDIS_URL` in `.env`

### Module not found / Import errors

**Solutions:**
- Ensure you activated the virtual environment
- Reinstall dependencies: `pip install -r requirements.txt`
- Verify Python version: `python --version` (must be 3.12+)

### Tesseract OCR not found

**Error:** `pytesseract.pytesseract.TesseractNotFoundError`

**Solutions:**
- Install Tesseract OCR (see [Prerequisites](#prerequisites))
- Set the path in `.env`: `TESSERACT_CMD=C:\Program Files\Tesseract-OCR\tesseract.exe`
- Verify it's on your PATH: `tesseract --version`

### Alembic migration errors

**Error:** `FAILED: Target database is not up to date`

**Solutions:**
- Ensure database is created and pgvector is installed
- Run: `alembic upgrade head`
- If still failing, check the migration files: `alembic history`

### npm install fails

**Solutions:**
- Clear npm cache: `npm cache clean --force`
- Delete `node_modules` and `package-lock.json`, then retry
- Verify Node.js version: `node --version` (must be 20+)

### Port already in use

**Error:** `listen tcp :8000: bind: address already in use`

**Solutions:**
- Find and kill the process: `lsof -i :8000` then `kill -9 <PID>`
- Or change the port in `.env` / startup command

### Docker container exits immediately

**Solutions:**
- Check logs: `docker compose logs backend`
- Ensure all required environment variables are set
- Verify database and Redis containers are healthy

### File upload fails

**Solutions:**
- Check file size is under the `MAX_FILE_SIZE_MB` limit
- Verify Tesseract is installed for OCR processing
- Check S3 credentials if using cloud storage
- Verify the `ALLOWED_FILE_TYPES` includes your file extension
