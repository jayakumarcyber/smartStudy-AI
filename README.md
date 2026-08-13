# SmartStudy AI 🎓

> AI-Powered Educational Platform — Learn Smarter, Not Harder

[![Python](https://img.shields.io/badge/Python-3.12-blue)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-success)](https://fastapi.tiangolo.com)
[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue)](https://postgresql.org)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)
[![Tests](https://img.shields.io/badge/Tests-42%2F42-passing-success)](backend/tests)

## Features ✨

- 🤖 **AI Chat** — Interactive AI assistant for learning
- 📝 **Smart Summaries** — Generate concise summaries from any content
- 🧪 **Quiz Generator** — Create custom quizzes from notes
- 🃏 **Flashcards** — Generate study flashcards automatically
- 🗺️ **Mind Maps** — Visualize concepts with AI-generated mind maps
- 📊 **Presentations** — Convert notes into PPT presentations
- 📄 **PDF Generation** — Export content as professional PDFs
- 🌍 **Translation** — Translate content across multiple languages
- 🎥 **Video Summaries** — Generate video content summaries
- 👨‍🏫 **Teacher Portal** — Manage classes, students, and content
- 👑 **Admin Dashboard** — User management, analytics, audit logs
- 🔒 **Enterprise Security** — JWT auth, rate limiting, audit trails

## Tech Stack 🛠️

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 15, React 19, TypeScript, Tailwind CSS, shadcn/ui |
| **Backend** | FastAPI, Python 3.12, SQLAlchemy 2.0, Pydantic V2 |
| **Database** | PostgreSQL 16 + pgvector, Redis 7 |
| **AI/ML** | OpenAI, Google Gemini, LangChain, sentence-transformers, ChromaDB |
| **Auth** | JWT, bcrypt, session management, rate limiting |
| **Storage** | Local filesystem, S3-compatible (boto3) |
| **DevOps** | Docker, Docker Compose, Nginx, Terraform (AWS ECS) |
| **Monitoring** | Prometheus, Grafana, Sentry, structured logging |

## Quick Start 🚀

### Prerequisites
- Node.js 20+, Python 3.12+, Docker & Docker Compose

### Using Docker (Recommended)
```bash
git clone <repo-url> smartstudy-ai
cd smartstudy-ai
cd docker && docker compose up -d
# Frontend: http://localhost:3000
# API: http://localhost:8000
```

### Manual Setup
```bash
# Backend
cd backend
python -m venv venv && source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# Frontend
cd frontend
npm install
npm run dev
# http://localhost:3000
```

## Project Structure 📁
```
smartstudy-ai/
├── backend/          # FastAPI backend (56 endpoints, 10 models)
│   ├── app/api/v1/   # API routes (auth, users, ai, files, admin, teacher)
│   ├── app/core/     # Config, DB, security, dependencies
│   ├── app/models/   # SQLAlchemy models (11 tables)
│   ├── app/services/ # Business logic
│   └── tests/        # 42 tests (auth, users, extended)
├── frontend/         # Next.js 15 (33 pages, 16 UI components)
│   └── src/app/      # Route groups: (auth), (dashboard), (teacher), (admin)
├── docker/           # Docker Compose, multi-stage builds, Nginx config
├── infrastructure/   # Terraform (AWS ECS/Fargate)
├── monitoring/       # Prometheus, Grafana dashboard
├── docs/             # Architecture, API, DB schema, setup guide, user manual
├── scripts/          # Production startup scripts (PS1 + SH)
└── ai-services/      # Standalone AI modules
```

## API Overview 🔌

**56 endpoints** across 8 routers. Full docs at `docs/API.md`

| Router | Prefix | Endpoints |
|--------|--------|-----------|
| Auth | `/api/v1/auth` | Register, Login, Logout, Refresh, Change Password, Email Verify, Password Reset |
| Users | `/api/v1/users` | Profile CRUD, Sessions, Admin user management |
| AI | `/api/v1/ai` | Chat, Summary, Quiz, Flashcards, Mind Map, PPT, PDF, Translate, Video |
| Files | `/api/v1/files` | Upload, List, Get, Delete, Download |
| Admin | `/api/v1/admin` | Dashboard, Users, Audit Logs, Analytics, Settings |
| Teacher | `/api/v1/teacher` | Dashboard, Classes, Students, Analytics, Share |
| Analytics | `/api/v1/analytics` | Dashboard stats |
| History | `/api/v1/history` | User history |

## Testing ✅

```bash
cd backend && python -m pytest tests/ -v
# 42 tests — all passing
```

## Security 🔒

- [x] Password hashing (bcrypt)
- [x] JWT access + refresh tokens with rotation
- [x] Session management & revocation
- [x] Rate limiting (10 req/min on auth)
- [x] CORS restricted origins
- [x] Security headers (HSTS, XFO, CSP, etc.)
- [x] Request body size limits (100MB)
- [x] SQL injection prevention (parameterized queries)
- [x] Audit logging for all actions
- [x] Non-root Docker containers
- [x] SSL/TLS via Nginx
- [x] API docs disabled in production

## License 📄

MIT — see [LICENSE](LICENSE) for details.
