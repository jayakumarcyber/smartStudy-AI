# SmartStudy AI — Folder Structure

```
smartstudy-ai/                          # Root project directory
├── .github/                            # GitHub config (CI/CD, templates)
├── backend/                            # Python FastAPI backend
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/                     # API route handlers (56 endpoints)
│   │   │       ├── auth.py             #   Auth routes (register, login, verify, etc.)
│   │   │       ├── users.py            #   User routes (profile, sessions, admin)
│   │   │       ├── ai.py               #   AI routes (chat, summary, quiz, etc.)
│   │   │       ├── files.py            #   File routes (upload, list, download)
│   │   │       ├── admin.py            #   Admin routes (users, audit, settings)
│   │   │       ├── teacher.py          #   Teacher routes (classes, students)
│   │   │       └── health.py           #   Health & metrics endpoints
│   │   ├── core/                       # Core application config
│   │   │   ├── config.py               #   Pydantic settings (env vars)
│   │   │   ├── database.py             #   SQLAlchemy async engine & session
│   │   │   ├── redis.py                #   Redis client setup
│   │   │   ├── security.py             #   Password hashing, JWT utils
│   │   │   └── dependencies.py         #   FastAPI dependency injection
│   │   ├── models/                     # SQLAlchemy ORM models (10 models)
│   │   │   ├── user.py                 #   User model
│   │   │   ├── session.py              #   Session model
│   │   │   ├── email_verification.py   #   EmailVerification model
│   │   │   ├── password_reset.py       #   PasswordReset model
│   │   │   ├── audit_log.py            #   AuditLog model
│   │   │   ├── document.py             #   Document model
│   │   │   ├── chunk.py                #   Chunk model (pgvector)
│   │   │   ├── chat_session.py         #   ChatSession model
│   │   │   ├── chat_message.py         #   ChatMessage model
│   │   │   └── generated_content.py    #   GeneratedContent model
│   │   ├── schemas/                    # Pydantic V2 request/response schemas
│   │   │   ├── auth.py                 #   Auth schemas
│   │   │   ├── user.py                 #   User schemas
│   │   │   ├── ai.py                   #   AI schemas
│   │   │   ├── document.py             #   Document schemas
│   │   │   ├── admin.py                #   Admin schemas
│   │   │   └── common.py               #   Shared schemas (pagination, error)
│   │   ├── repositories/               # SQLAlchemy data access layer (7 repos)
│   │   │   ├── user_repository.py      #   User data access
│   │   │   ├── session_repository.py   #   Session data access
│   │   │   ├── document_repository.py  #   Document data access
│   │   │   ├── chat_repository.py      #   Chat data access
│   │   │   ├── content_repository.py   #   Generated content data access
│   │   │   ├── audit_repository.py     #   Audit log data access
│   │   │   └── admin_repository.py     #   Admin queries & aggregations
│   │   ├── services/                   # Business logic layer (6 services)
│   │   │   ├── auth_service.py         #   Auth logic (register, verify, tokens)
│   │   │   ├── user_service.py         #   User profile & management logic
│   │   │   ├── ai_service.py           #   AI orchestration & generation
│   │   │   ├── document_service.py     #   File processing & ingestion
│   │   │   ├── chat_service.py         #   Chat session & message management
│   │   │   └── content_service.py      #   Content storage & retrieval
│   │   ├── ai/                         # AI integration modules (15 modules)
│   │   │   ├── chat.py                 #   AI chat (OpenAI, Gemini)
│   │   │   ├── streaming.py            #   SSE streaming chat
│   │   │   ├── summary.py              #   Text summarization
│   │   │   ├── quiz.py                 #   Quiz generation
│   │   │   ├── flashcards.py           #   Flashcard generation
│   │   │   ├── mindmap.py              #   Mind map generation
│   │   │   ├── presentation.py         #   PowerPoint generation
│   │   │   ├── pdf.py                  #   PDF generation
│   │   │   ├── translation.py          #   Language translation
│   │   │   ├── video.py                #   Video summary
│   │   │   ├── embedding.py            #   Text embedding (OpenAI, sentence-transformers)
│   │   │   ├── similarity.py           #   Vector similarity search
│   │   │   ├── ocr.py                  #   OCR text extraction
│   │   │   └── rag.py                  #   Retrieval-Augmented Generation pipeline
│   │   ├── middleware/                 # ASGI middleware (4)
│   │   │   ├── auth.py                 #   JWT auth middleware
│   │   │   ├── rate_limit.py           #   Redis rate limiter
│   │   │   ├── cors.py                 #   CORS middleware
│   │   │   └── security_headers.py     #   Helmet-style security headers
│   │   ├── tasks/                      # Background task definitions
│   │   └── main.py                     # FastAPI app entry point
│   ├── alembic/                        # Database migrations
│   │   ├── versions/                   #   Migration revision files
│   │   ├── env.py                      #   Alembic environment config
│   │   └── alembic.ini                 #   Alembic configuration
│   ├── scripts/                        # Utility scripts
│   │   ├── seed.py                     #   Database seed data
│   │   └── create_admin.py             #   Create initial admin user
│   ├── tests/                          # Backend test suite
│   │   ├── conftest.py                 #   Pytest fixtures & config
│   │   ├── test_auth.py                #   Auth endpoint tests
│   │   ├── test_users.py               #   User endpoint tests
│   │   ├── test_ai.py                  #   AI endpoint tests
│   │   ├── test_documents.py           #   Document endpoint tests
│   │   └── test_repositories.py        #   Repository unit tests
│   ├── requirements.txt                # Python dependencies
│   ├── Dockerfile                      # Multi-stage Docker build
│   └── .env.example                    # Backend env template
│
├── frontend/                           # Next.js 15 React frontend
│   ├── public/                         # Static assets
│   │   ├── images/                     #   Icons, logos, illustrations
│   │   └── fonts/                      #   Custom fonts
│   ├── src/
│   │   ├── app/                        # Next.js App Router pages
│   │   │   ├── (auth)/                 #   Auth route group
│   │   │   │   ├── login/
│   │   │   │   ├── register/
│   │   │   │   ├── verify-email/
│   │   │   │   ├── forgot-password/
│   │   │   │   └── reset-password/
│   │   │   ├── (dashboard)/            #   Dashboard route group (auth required)
│   │   │   │   ├── dashboard/
│   │   │   │   ├── chat/
│   │   │   │   ├── documents/
│   │   │   │   ├── generate/
│   │   │   │   │   ├── summary/
│   │   │   │   │   ├── quiz/
│   │   │   │   │   ├── flashcards/
│   │   │   │   │   ├── mindmap/
│   │   │   │   │   ├── presentation/
│   │   │   │   │   ├── pdf/
│   │   │   │   │   ├── translate/
│   │   │   │   │   └── video/
│   │   │   │   ├── teacher/            #   Teacher sub-routes
│   │   │   │   │   ├── dashboard/
│   │   │   │   │   ├── classes/
│   │   │   │   │   ├── students/
│   │   │   │   │   ├── content/
│   │   │   │   │   └── analytics/
│   │   │   │   ├── admin/              #   Admin sub-routes
│   │   │   │   │   ├── dashboard/
│   │   │   │   │   ├── users/
│   │   │   │   │   ├── audit-logs/
│   │   │   │   │   ├── settings/
│   │   │   │   │   └── analytics/
│   │   │   │   └── settings/
│   │   │   ├── layout.tsx              #   Root layout
│   │   │   ├── auth-layout.tsx         #   Auth layout (centered card)
│   │   │   └── dashboard-layout.tsx    #   Dashboard layout (sidebar + header)
│   │   ├── components/                 # React components
│   │   │   ├── ui/                     #   shadcn/ui primitives (16 components)
│   │   │   │   ├── button.tsx
│   │   │   │   ├── card.tsx
│   │   │   │   ├── input.tsx
│   │   │   │   ├── dialog.tsx
│   │   │   │   ├── select.tsx
│   │   │   │   ├── table.tsx
│   │   │   │   ├── tabs.tsx
│   │   │   │   ├── avatar.tsx
│   │   │   │   ├── badge.tsx
│   │   │   │   ├── dropdown-menu.tsx
│   │   │   │   ├── sheet.tsx
│   │   │   │   ├── toast.tsx
│   │   │   │   ├── tooltip.tsx
│   │   │   │   ├── skeleton.tsx
│   │   │   │   ├── progress.tsx
│   │   │   │   └── separator.tsx
│   │   │   ├── auth/                   #   Auth-related components
│   │   │   │   ├── login-form.tsx
│   │   │   │   ├── register-form.tsx
│   │   │   │   ├── forgot-password-form.tsx
│   │   │   │   └── oauth-buttons.tsx
│   │   │   ├── dashboard/              #   Dashboard components
│   │   │   │   ├── sidebar.tsx
│   │   │   │   ├── header.tsx
│   │   │   │   ├── stats-card.tsx
│   │   │   │   └── recent-activity.tsx
│   │   │   ├── chat/                   #   AI chat components
│   │   │   │   ├── chat-window.tsx
│   │   │   │   ├── chat-message.tsx
│   │   │   │   ├── chat-input.tsx
│   │   │   │   └── source-citation.tsx
│   │   │   ├── documents/              #   Document components
│   │   │   │   ├── upload-zone.tsx
│   │   │   │   ├── document-card.tsx
│   │   │   │   ├── document-list.tsx
│   │   │   │   └── processing-status.tsx
│   │   │   ├── generate/               #   Content generation components
│   │   │   │   ├── summary-viewer.tsx
│   │   │   │   ├── quiz-viewer.tsx
│   │   │   │   ├── flashcard-viewer.tsx
│   │   │   │   ├── mindmap-viewer.tsx
│   │   │   │   └── presentation-viewer.tsx
│   │   │   ├── guards/                 #   Route guards (4)
│   │   │   │   ├── auth-guard.tsx      #     Requires authentication
│   │   │   │   ├── admin-guard.tsx     #     Requires admin role
│   │   │   │   ├── teacher-guard.tsx   #     Requires teacher role
│   │   │   │   └── verified-guard.tsx  #     Requires email verification
│   │   │   └── shared/                 #   Shared/reusable components
│   │   │       ├── loading-spinner.tsx
│   │   │       ├── empty-state.tsx
│   │   │       ├── error-boundary.tsx
│   │   │       ├── pagination.tsx
│   │   │       └── search-input.tsx
│   │   ├── hooks/                      # Custom React hooks
│   │   │   ├── use-auth.ts
│   │   │   ├── use-chat.ts
│   │   │   ├── use-documents.ts
│   │   │   ├── use-content.ts
│   │   │   ├── use-stream.ts
│   │   │   └── use-debounce.ts
│   │   ├── lib/                        # Utility functions
│   │   │   ├── api.ts                  #   Axios instance with interceptors
│   │   │   ├── auth.ts                 #   Auth helpers
│   │   │   ├── utils.ts                #   General utilities (cn, format, etc.)
│   │   │   └── validators.ts           #   Zod schemas
│   │   ├── stores/                     # Zustand state stores
│   │   │   ├── auth-store.ts
│   │   │   ├── ui-store.ts
│   │   │   └── chat-store.ts
│   │   └── types/                      # TypeScript type definitions
│   │       ├── api.ts                  #   API response/request types
│   │       ├── user.ts
│   │       ├── document.ts
│   │       ├── chat.ts
│   │       └── content.ts
│   ├── .env.local.example              # Frontend env template
│   ├── next.config.ts                  # Next.js configuration
│   ├── tailwind.config.ts              # Tailwind CSS configuration
│   ├── tsconfig.json                   # TypeScript configuration
│   ├── package.json                    # npm dependencies & scripts
│   └── Dockerfile                      # Node alpine Docker build
│
├── infrastructure/                     # Infrastructure as code
│   ├── terraform/                      # Terraform modules
│   │   ├── modules/
│   │   │   ├── vpc/
│   │   │   ├── ecs/
│   │   │   ├── rds/
│   │   │   ├── elasticache/
│   │   │   ├── s3/
│   │   │   └── cloudfront/
│   │   └── environments/
│   │       ├── dev/
│   │       ├── staging/
│   │       └── prod/
│   ├── nginx/                          # Nginx config
│   │   ├── nginx.conf
│   │   └── includes/
│   │       ├── security-headers.conf
│   │       └── gzip.conf
│   ├── monitoring/                     # Observability config
│   │   ├── prometheus/
│   │   │   └── prometheus.yml
│   │   └── grafana/
│   │       └── dashboards/
│   └── scripts/                        # DevOps scripts
│       ├── deploy.sh
│       └── backup.sh
│
├── docker-compose.yml                  # Dev Docker Compose
├── docker-compose.prod.yml             # Production Docker Compose
├── .gitignore
├── AGENTS.md
└── README.md
```

## File & Directory Counts

| Directory | Approx. Files | Purpose |
|-----------|--------------|---------|
| `backend/` | ~70 | Python FastAPI backend server |
| `backend/app/api/v1/` | 7 | API route handler modules |
| `backend/app/core/` | 5 | Framework configuration & utilities |
| `backend/app/models/` | 10 | SQLAlchemy ORM database models |
| `backend/app/schemas/` | 6 | Pydantic V2 validation schemas |
| `backend/app/repositories/` | 7 | Data access layer with SQLAlchemy |
| `backend/app/services/` | 6 | Business logic service modules |
| `backend/app/ai/` | 14 | AI integration modules |
| `backend/app/middleware/` | 4 | ASGI middleware components |
| `backend/tests/` | ~10 | Pytest test files |
| `frontend/` | ~90 | Next.js 15 React application |
| `frontend/src/app/` | ~25 | App Router page components |
| `frontend/src/components/` | ~35 | React UI, feature, and guard components |
| `frontend/src/hooks/` | ~6 | Custom React hooks |
| `frontend/src/stores/` | 3 | Zustand state stores |
| `frontend/src/types/` | 5 | TypeScript type definitions |
| `infrastructure/` | ~20 | Terraform, Nginx, monitoring configs |
| **Total** | **~200** | |
