# SmartStudy AI — Architecture

## Architecture Overview

SmartStudy AI is a modern AI-powered educational platform built with a decoupled frontend/backend architecture. The system provides intelligent tutoring, content generation, document processing, and classroom management features.

### Technology Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 15 (React 19, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, Zustand, Zod) |
| **Backend** | FastAPI (Python 3.12, SQLAlchemy 2.0 async, Pydantic V2, Alembic) |
| **Database** | PostgreSQL 16 + pgvector extension |
| **Cache** | Redis 7 |
| **AI Services** | OpenAI, Google Gemini, LangChain, sentence-transformers, ChromaDB |
| **File Processing** | Tesseract OCR, PyPDF2, python-docx, python-pptx |
| **Infrastructure** | Docker, Docker Compose, Nginx, Terraform (AWS ECS/Fargate) |
| **Monitoring** | Prometheus, Grafana, Sentry |

---

## Architecture Diagrams

### 1. System Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        BROWSER[Browser / PWA]
    end

    subgraph "CDN / Edge"
        CDN[CloudFront / Vercel Edge]
    end

    subgraph "Reverse Proxy"
        NGINX[Nginx Reverse Proxy]
    end

    subgraph "Frontend Tier"
        NEXTJS[Next.js 15 SSR/SSG]
        UI[shadcn/ui Components]
        TANSTACK[TanStack Query Cache]
        ZUSTAND[Zustand Stores]
    end

    subgraph "Backend Tier"
        FASTAPI[FastAPI ASGI Server]
        MIDDLEWARE[Auth / Rate-Limit / CORS / Security Middleware]
        ROUTERS[API Routers: Auth, Users, AI, Files, Admin, Teacher]
        SERVICES[Services: Auth, User, AI, Document, Chat, Content]
        REPOSITORIES[SQLAlchemy Repositories]
        MODELS[10 DB Models]
    end

    subgraph "AI Engine"
        LANGCHAIN[LangChain Orchestrator]
        OPENAI[OpenAI GPT-4 / 3.5]
        GEMINI[Google Gemini Pro]
        EMBEDDINGS[sentence-transformers]
        CHROMADB[ChromaDB Vector Store]
        OCR[Tesseract OCR]
    end

    subgraph "Data Layer"
        PG[(PostgreSQL 16 + pgvector)]
        REDIS[(Redis 7 Cache + Session)]
        S3[(AWS S3 File Storage)]
    end

    subgraph "Infrastructure & Observability"
        DOCKER[Docker / ECS Fargate]
        PROM[Prometheus]
        GRAFANA[Grafana Dashboards]
        SENTRY[Sentry Error Tracking]
    end

    BROWSER --> CDN
    CDN --> NGINX
    NGINX --> NEXTJS
    NGINX --> FASTAPI
    NEXTJS --> FASTAPI
    FASTAPI --> MIDDLEWARE
    MIDDLEWARE --> ROUTERS
    ROUTERS --> SERVICES
    SERVICES --> REPOSITORIES
    SERVICES --> LANGCHAIN
    REPOSITORIES --> MODELS
    MODELS --> PG
    SERVICES --> REDIS
    SERVICES --> S3
    LANGCHAIN --> OPENAI
    LANGCHAIN --> GEMINI
    LANGCHAIN --> EMBEDDINGS
    LANGCHAIN --> CHROMADB
    LANGCHAIN --> OCR
    FASTAPI --> PROM
    PROM --> GRAFANA
    FASTAPI --> SENTRY
```

### 2. Request Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant N as Nginx
    participant FE as Next.js (SSR/SPA)
    participant API as FastAPI
    participant MW as Middleware Stack
    participant S as Services
    participant DB as PostgreSQL
    participant R as Redis
    participant AI as AI Services

    C->>N: HTTP Request
    N->>N: TLS Termination
    N->>FE: Static/Page Routes
    N->>API: /api/* Routes

    alt API Request
        API->>MW: Pass Request
        MW->>MW: Security Headers
        MW->>MW: CORS Check
        MW->>MW: Rate Limit Check
        MW->>MW: JWT Verification (if protected)
        MW->>S: Route to Service

        alt AI Request
            S->>R: Check Cache
            alt Cache Hit
                R-->>S: Cached Response
            else Cache Miss
                S->>AI: LangChain Pipeline
                AI-->>S: AI Result
                S->>R: Store in Cache
            end
        else DB Request
            S->>DB: Query via Repository
            DB-->>S: Result
        end

        S-->>MW: Response
        MW-->>API: Response
        API-->>N: JSON Response
    else Page Request
        FE->>FE: React Server Component
        FE->>API: Optional data fetch
        FE-->>N: Rendered HTML
    end

    N-->>C: HTTP Response
```

### 3. Data Model Relationships

```mermaid
erDiagram
    Users ||--o{ Sessions : has
    Users ||--o{ EmailVerifications : has
    Users ||--o{ PasswordResets : has
    Users ||--o{ AuditLogs : performs
    Users ||--o{ Documents : owns
    Users ||--o{ ChatSessions : owns
    Users ||--o{ GeneratedContent : generates

    Documents ||--o{ Chunks : contains
    Documents ||--o{ ChatSessions : references

    ChatSessions ||--o{ ChatMessages : contains

    Users {
        uuid id PK
        string email UK
        string username UK
        string hashed_password
        string full_name
        enum role "student|teacher|admin"
        string avatar_url "nullable"
        boolean is_active
        boolean is_verified
        datetime last_login "nullable"
        string refresh_token "nullable"
        json preferences "nullable"
        datetime created_at
        datetime updated_at
    }

    Sessions {
        uuid id PK
        uuid user_id FK
        string refresh_token_hash
        string device_info
        string ip_address
        string user_agent
        datetime last_activity
        boolean is_revoked
        datetime expires_at
        datetime created_at
        datetime updated_at
    }

    EmailVerifications {
        uuid id PK
        uuid user_id FK
        string token UK
        datetime expires_at
        datetime verified_at "nullable"
        boolean is_used
        datetime created_at
    }

    PasswordResets {
        uuid id PK
        uuid user_id FK
        string token UK
        datetime expires_at
        datetime used_at "nullable"
        boolean is_used
        datetime created_at
    }

    AuditLogs {
        uuid id PK
        uuid user_id FK "nullable"
        string action
        string resource
        string resource_id
        json details "nullable"
        string ip_address
        string user_agent
        string status
        datetime created_at
    }

    Documents {
        uuid id PK
        uuid user_id FK
        string title
        string file_type
        integer file_size
        string file_path
        string original_filename
        text content_text "nullable"
        json content_json "nullable"
        enum status "processing|completed|failed"
        string error_message "nullable"
        datetime created_at
        datetime updated_at
    }

    Chunks {
        uuid id PK
        uuid document_id FK
        integer chunk_index
        text content
        vector embedding "pgvector"
        json metadata "nullable"
        datetime created_at
    }

    ChatSessions {
        uuid id PK
        uuid user_id FK
        uuid note_id FK "nullable"
        string title
        json context "nullable"
        boolean is_active
        datetime created_at
        datetime updated_at
    }

    ChatMessages {
        uuid id PK
        uuid session_id FK
        string role "user|assistant|system"
        text content
        json sources "nullable"
        datetime created_at
    }

    GeneratedContent {
        uuid id PK
        uuid user_id FK
        uuid note_id FK "nullable"
        string content_type "summary|quiz|flashcard|mindmap|presentation|pdf"
        string title
        json content
        json parameters "nullable"
        string file_path "nullable"
        datetime created_at
    }
```

### 4. Authentication Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant FE as Next.js
    participant API as FastAPI
    participant DB as PostgreSQL
    participant R as Redis

    C->>FE: POST /api/v1/auth/register
    FE->>API: POST /auth/register
    API->>DB: Create User (hashed bcrypt)
    API->>DB: Create EmailVerification Token
    API->>API: Send Verification Email
    API-->>FE: 201 Created
    FE-->>C: Redirect to verify-email

    C->>FE: GET /verify-email?token=xxx
    FE->>API: POST /auth/verify-email
    API->>DB: Mark Email as Verified
    API-->>FE: 200 OK

    C->>FE: POST /api/v1/auth/login
    FE->>API: POST /auth/login
    API->>DB: Verify Credentials
    API->>DB: Verify Email
    API->>DB: Create Session
    API->>R: Cache Session
    API-->>FE: { access_token, refresh_token }
    FE->>FE: Store tokens (httpOnly cookie)
    FE-->>C: Redirect to dashboard

    C->>FE: Access Protected Route
    FE->>API: Request with Bearer JWT
    API->>API: Validate JWT Signature
    API->>R: Check Session Valid
    alt Token Expired
        FE->>API: POST /auth/refresh
        API->>DB: Verify Refresh Token
        API->>DB: Rotate Refresh Token
        API-->>FE: New access_token + refresh_token
    end
    API-->>FE: 200 OK

    C->>FE: POST /api/v1/auth/logout
    FE->>API: POST /auth/logout
    API->>DB: Revoke Session
    API->>R: Remove From Cache
    API->>FE: Clear cookies
    FE-->>C: Redirect to login
```

---

## Component Breakdown

### Frontend

| Category | Details |
|----------|---------|
| **Route Groups** | `(auth)`, `(dashboard)`, `(admin)`, `(teacher)` |
| **UI Components** | 16 shadcn/ui primitives (Button, Card, Input, Dialog, Select, Table, Tabs, etc.) |
| **Route Guards** | `AuthGuard`, `AdminGuard`, `TeacherGuard`, `VerifiedGuard` |
| **Layouts** | `RootLayout`, `AuthLayout`, `DashboardLayout` |
| **State Management** | Zustand for client state, TanStack Query for server state |
| **Validation** | Zod schemas on all forms, shared types with backend |
| **HTTP Client** | Axios with interceptors for token refresh |

### Backend

| Category | Count |
|----------|-------|
| **API Endpoints** | 56 (Auth: 9, Users: 8, AI: 12, Files: 5, Admin: 12, Teacher: 8, Health: 2) |
| **Database Models** | 10 (`User`, `Session`, `EmailVerification`, `PasswordReset`, `AuditLog`, `Document`, `Chunk`, `ChatSession`, `ChatMessage`, `GeneratedContent`) |
| **Repositories** | 7 (UserRepository, SessionRepository, DocumentRepository, ChatRepository, ContentRepository, AuditRepository, AdminRepository) |
| **Services** | 6 (AuthService, UserService, AIService, DocumentService, ChatService, ContentService) |
| **AI Modules** | 15 (Chat, Streaming, Summary, Quiz, Flashcards, MindMap, Presentation, PDF, Translation, Video, Embedding, Similarity, OCR, QuestionAnswering, TextToSpeech) |
| **Middleware** | 4 (AuthMiddleware, RateLimitMiddleware, CORSMiddleware, SecurityHeadersMiddleware) |

### Infrastructure

| Component | Technology |
|-----------|------------|
| **Containerization** | Docker multi-stage builds (Python slim image, Node alpine) |
| **Orchestration** | Docker Compose (dev), AWS ECS/Fargate (prod) |
| **Provisioning** | Terraform modules for VPC, ECS, RDS, ElastiCache, S3, CloudFront |
| **CI/CD** | GitHub Actions (lint, test, build, deploy) |
| **Monitoring** | Prometheus metrics endpoint, Grafana dashboards, Sentry error tracking |

---

## Security Design

| Concern | Implementation |
|---------|----------------|
| **Password Storage** | bcrypt (12 rounds) via `passlib` |
| **Access Tokens** | JWT RS256 (15 min expiry) |
| **Refresh Tokens** | Opaque 256-bit random tokens (7 day rotation) |
| **Session Management** | Server-side sessions in Redis + PostgreSQL, device fingerprinting |
| **Rate Limiting** | Redis-based sliding window (20 req/s general, 5 req/s auth) |
| **CORS** | Whitelist of allowed origins, strict methods/headers |
| **Security Headers** | Helmet-style: HSTS, X-Content-Type-Options, X-Frame-Options, CSP |
| **Max Body Size** | 50 MB limit on file uploads |
| **SQL Injection** | SQLAlchemy parameterized queries throughout |
| **Input Validation** | Pydantic V2 schemas on all endpoints |
| **Audit Logging** | All admin actions and sensitive operations logged |
| **Email Verification** | Required before accessing core features, token expiry 24h |
