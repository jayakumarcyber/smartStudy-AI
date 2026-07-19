# SmartStudy AI

AI-powered educational platform that transforms study materials into interactive quizzes, flashcards, summaries, mind maps, presentations, and more.

## Architecture

```
smartstudy-ai/
├── frontend/          # Next.js 15 + TypeScript + Tailwind CSS
├── backend/           # FastAPI + SQLAlchemy + PostgreSQL
├── ai-services/       # LangChain, RAG, OCR, Multi-LLM
├── docker/            # Docker & Docker Compose configs
├── database/          # SQL migrations & init scripts
├── storage/           # File storage (local / S3)
├── monitoring/        # Prometheus + Grafana
├── infrastructure/    # Terraform (AWS)
├── scripts/           # Utility scripts
└── .github/           # CI/CD pipelines
```

## Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Frontend    | Next.js 15, React 19, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion |
| Backend     | FastAPI, Python 3.12, SQLAlchemy 2.0, Alembic, Pydantic v2 |
| Database    | PostgreSQL 16 + pgvector, Redis 7   |
| AI/ML       | LangChain, OpenAI GPT, Google Gemini, DeepSeek, Sentence Transformers, Tesseract OCR |
| Auth        | JWT, Refresh Tokens, RBAC           |
| Storage     | AWS S3 (compatible), local fallback |
| DevOps      | Docker, Docker Compose, Nginx, GitHub Actions, Terraform |
| Monitoring  | Prometheus, Grafana, Sentry         |

## Quick Start

### Prerequisites

- Node.js 20+
- Python 3.12+
- Docker & Docker Compose
- PostgreSQL 16 (or use Docker)

### Local Development

```bash
# Install dependencies
.\scripts\setup.ps1 -Install

# Start development servers
.\scripts\setup.ps1 -Dev
```

### Docker Production

```bash
docker compose -f docker/docker-compose.yml up -d --build
```

## Features

- **Student Portal** - Notes upload, OCR, AI summaries, quizzes, flashcards, mind maps
- **Teacher Portal** - Content management, analytics, student progress tracking
- **Admin Portal** - User management, system settings, global analytics
- **AI Chat** - Context-aware study assistant with RAG
- **Content Generation** - PPT, PDF, video summaries
- **Study Planner** - AI-powered study schedule generation
- **Analytics** - Study streaks, performance tracking, dashboards
- **Notifications** - Real-time updates and reminders
- **Search** - Full-text and semantic search across content
- **History & Bookmarks** - Track and save study progress

## API Documentation

When running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Environment Variables

Copy `.env.example` to `.env` in the `backend/` directory and configure:

```bash
cp backend/.env.example backend/.env
```

## Project Status

Under active development. Phase 1 foundation complete.
