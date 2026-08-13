# SmartStudy AI — Database Schema

**Database:** PostgreSQL 16 with pgvector extension  
**ORM:** SQLAlchemy 2.0 (async)  
**Migrations:** Alembic

---

## Entity Relationship Summary

| # | Table | Purpose |
|---|-------|---------|
| 1 | `users` | Core user accounts (students, teachers, admins) |
| 2 | `sessions` | Login session tracking and refresh token storage |
| 3 | `email_verifications` | Email verification tokens |
| 4 | `password_resets` | Password reset tokens |
| 5 | `audit_logs` | Audit trail for admin and sensitive actions |
| 6 | `documents` | Uploaded documents (PDF, DOCX, PPTX, etc.) |
| 7 | `chunks` | Document text chunks with pgvector embeddings |
| 8 | `chat_sessions` | AI chat conversation sessions |
| 9 | `chat_messages` | Individual chat messages within sessions |
| 10 | `generated_content` | AI-generated content (summaries, quizzes, etc.) |
| 11 | `alembic_version` | Alembic migration tracking |

---

## Table Definitions

### Table: `users`

Core user account storage. Supports three roles: `student`, `teacher`, `admin`.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `UUID` | `PK`, `default: gen_random_uuid()` | Unique identifier |
| `email` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | User's email address |
| `username` | `VARCHAR(100)` | `NOT NULL`, `UNIQUE` | Unique username |
| `hashed_password` | `VARCHAR(255)` | `NOT NULL` | bcrypt hashed password |
| `full_name` | `VARCHAR(255)` | `NOT NULL` | Display name |
| `role` | `VARCHAR(20)` | `NOT NULL`, `DEFAULT: 'student'` | `student`, `teacher`, or `admin` |
| `avatar_url` | `VARCHAR(500)` | `NULLABLE` | S3 URL to avatar image |
| `is_active` | `BOOLEAN` | `NOT NULL`, `DEFAULT: TRUE` | Whether account is active |
| `is_verified` | `BOOLEAN` | `NOT NULL`, `DEFAULT: FALSE` | Email verified? |
| `last_login` | `TIMESTAMPTZ` | `NULLABLE` | Last successful login timestamp |
| `refresh_token` | `VARCHAR(500)` | `NULLABLE` | Current valid refresh token |
| `preferences` | `JSONB` | `NULLABLE`, `DEFAULT: '{}'` | User preferences (theme, language, etc.) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT: NOW()` | Record creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT: NOW()` | Record update timestamp |

**Indexes:**
```sql
CREATE UNIQUE INDEX idx_users_email ON users (email);
CREATE UNIQUE INDEX idx_users_username ON users (username);
CREATE INDEX idx_users_role ON users (role);
CREATE INDEX idx_users_is_active ON users (is_active);
CREATE INDEX idx_users_is_verified ON users (is_verified);
CREATE INDEX idx_users_created_at ON users (created_at);
```

---

### Table: `sessions`

Tracks authenticated sessions for refresh token rotation and activity monitoring.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `UUID` | `PK`, `default: gen_random_uuid()` | Unique identifier |
| `user_id` | `UUID` | `FK → users(id) ON DELETE CASCADE`, `NOT NULL` | Owning user |
| `refresh_token_hash` | `VARCHAR(255)` | `NOT NULL` | SHA-256 hash of refresh token |
| `device_info` | `VARCHAR(500)` | `NULLABLE` | Device description (e.g., "Chrome 120 on Windows 11") |
| `ip_address` | `VARCHAR(45)` | `NULLABLE` | Client IP address (supports IPv6) |
| `user_agent` | `TEXT` | `NULLABLE` | Full User-Agent string |
| `last_activity` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT: NOW()` | Last request timestamp |
| `is_revoked` | `BOOLEAN` | `NOT NULL`, `DEFAULT: FALSE` | Session revoked? |
| `expires_at` | `TIMESTAMPTZ` | `NOT NULL` | Session expiry |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT: NOW()` | Record creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT: NOW()` | Record update timestamp |

**Indexes:**
```sql
CREATE INDEX idx_sessions_user_id ON sessions (user_id);
CREATE INDEX idx_sessions_refresh_token_hash ON sessions (refresh_token_hash);
CREATE INDEX idx_sessions_is_revoked ON sessions (is_revoked);
CREATE INDEX idx_sessions_expires_at ON sessions (expires_at);
```

---

### Table: `email_verifications`

One-time email verification tokens.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `UUID` | `PK`, `default: gen_random_uuid()` | Unique identifier |
| `user_id` | `UUID` | `FK → users(id) ON DELETE CASCADE`, `NOT NULL` | User to verify |
| `token` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | Secure random token |
| `expires_at` | `TIMESTAMPTZ` | `NOT NULL` | Token expiry (24h from creation) |
| `verified_at` | `TIMESTAMPTZ` | `NULLABLE` | When email was verified |
| `is_used` | `BOOLEAN` | `NOT NULL`, `DEFAULT: FALSE` | Token already consumed |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT: NOW()` | Record creation timestamp |

**Indexes:**
```sql
CREATE UNIQUE INDEX idx_email_verifications_token ON email_verifications (token);
CREATE INDEX idx_email_verifications_user_id ON email_verifications (user_id);
CREATE INDEX idx_email_verifications_expires_at ON email_verifications (expires_at);
```

---

### Table: `password_resets`

One-time password reset tokens.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `UUID` | `PK`, `default: gen_random_uuid()` | Unique identifier |
| `user_id` | `UUID` | `FK → users(id) ON DELETE CASCADE`, `NOT NULL` | User requesting reset |
| `token` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | Secure random token |
| `expires_at` | `TIMESTAMPTZ` | `NOT NULL` | Token expiry (1h from creation) |
| `used_at` | `TIMESTAMPTZ` | `NULLABLE` | When token was used |
| `is_used` | `BOOLEAN` | `NOT NULL`, `DEFAULT: FALSE` | Token already consumed |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT: NOW()` | Record creation timestamp |

**Indexes:**
```sql
CREATE UNIQUE INDEX idx_password_resets_token ON password_resets (token);
CREATE INDEX idx_password_resets_user_id ON password_resets (user_id);
CREATE INDEX idx_password_resets_expires_at ON password_resets (expires_at);
```

---

### Table: `audit_logs`

Immutable audit trail for security-sensitive operations.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `UUID` | `PK`, `default: gen_random_uuid()` | Unique identifier |
| `user_id` | `UUID` | `FK → users(id) ON DELETE SET NULL`, `NULLABLE` | Acting user (null for anonymous) |
| `action` | `VARCHAR(100)` | `NOT NULL` | Action performed (e.g., `user.deleted`, `role.changed`) |
| `resource` | `VARCHAR(100)` | `NOT NULL` | Resource type (e.g., `users`, `documents`) |
| `resource_id` | `VARCHAR(255)` | `NULLABLE` | Affected resource identifier |
| `details` | `JSONB` | `NULLABLE` | Additional context |
| `ip_address` | `VARCHAR(45)` | `NULLABLE` | Request IP address |
| `user_agent` | `TEXT` | `NULLABLE` | Request User-Agent |
| `status` | `VARCHAR(20)` | `NOT NULL` | `success` or `failure` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT: NOW()` | Record creation timestamp |

**Indexes:**
```sql
CREATE INDEX idx_audit_logs_user_id ON audit_logs (user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs (action);
CREATE INDEX idx_audit_logs_resource ON audit_logs (resource);
CREATE INDEX idx_audit_logs_status ON audit_logs (status);
CREATE INDEX idx_audit_logs_created_at ON audit_logs (created_at);
```

---

### Table: `documents`

User-uploaded documents that have been processed and ingested.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `UUID` | `PK`, `default: gen_random_uuid()` | Unique identifier |
| `user_id` | `UUID` | `FK → users(id) ON DELETE CASCADE`, `NOT NULL` | Owning user |
| `title` | `VARCHAR(255)` | `NOT NULL` | User-visible title |
| `file_type` | `VARCHAR(20)` | `NOT NULL` | Extension: `pdf`, `docx`, `pptx`, `txt`, `png`, `jpg` |
| `file_size` | `BIGINT` | `NOT NULL` | File size in bytes |
| `file_path` | `VARCHAR(500)` | `NOT NULL` | S3 key or local path |
| `original_filename` | `VARCHAR(255)` | `NOT NULL` | Original uploaded filename |
| `content_text` | `TEXT` | `NULLABLE` | Extracted full text content |
| `content_json` | `JSONB` | `NULLABLE` | Structured content (tables, metadata) |
| `status` | `VARCHAR(20)` | `NOT NULL`, `DEFAULT: 'processing'` | `processing`, `completed`, or `failed` |
| `error_message` | `TEXT` | `NULLABLE` | Error details if status is `failed` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT: NOW()` | Record creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT: NOW()` | Record update timestamp |

**Indexes:**
```sql
CREATE INDEX idx_documents_user_id ON documents (user_id);
CREATE INDEX idx_documents_file_type ON documents (file_type);
CREATE INDEX idx_documents_status ON documents (status);
CREATE INDEX idx_documents_created_at ON documents (created_at);
```

---

### Table: `chunks`

Document text chunks with pgvector embeddings for semantic search.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `UUID` | `PK`, `default: gen_random_uuid()` | Unique identifier |
| `document_id` | `UUID` | `FK → documents(id) ON DELETE CASCADE`, `NOT NULL` | Parent document |
| `chunk_index` | `INTEGER` | `NOT NULL` | Zero-based chunk position |
| `content` | `TEXT` | `NOT NULL` | Chunk text content |
| `embedding` | `VECTOR(1536)` | `NULLABLE` | OpenAI text-embedding-ada-002 vector |
| `metadata` | `JSONB` | `NULLABLE` | Chunk metadata (page number, section, etc.) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT: NOW()` | Record creation timestamp |

**Indexes:**
```sql
CREATE INDEX idx_chunks_document_id ON chunks (document_id);
CREATE INDEX idx_chunks_document_id_chunk_index ON chunks (document_id, chunk_index);
CREATE INDEX idx_chunks_embedding ON chunks USING ivfflat (embedding vector_cosine_ops)
    WITH (lists = 100);
```

---

### Table: `chat_sessions`

AI chat conversation sessions, optionally linked to a document.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `UUID` | `PK`, `default: gen_random_uuid()` | Unique identifier |
| `user_id` | `UUID` | `FK → users(id) ON DELETE CASCADE`, `NOT NULL` | Session owner |
| `note_id` | `UUID` | `FK → documents(id) ON DELETE SET NULL`, `NULLABLE` | Linked document context |
| `title` | `VARCHAR(255)` | `NOT NULL` | Session title (auto-generated or user-set) |
| `context` | `JSONB` | `NULLABLE`, `DEFAULT: '{}'` | Session context (model, temperature, etc.) |
| `is_active` | `BOOLEAN` | `NOT NULL`, `DEFAULT: TRUE` | Session still accepting messages? |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT: NOW()` | Record creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT: NOW()` | Record update timestamp |

**Indexes:**
```sql
CREATE INDEX idx_chat_sessions_user_id ON chat_sessions (user_id);
CREATE INDEX idx_chat_sessions_note_id ON chat_sessions (note_id);
CREATE INDEX idx_chat_sessions_is_active ON chat_sessions (is_active);
CREATE INDEX idx_chat_sessions_created_at ON chat_sessions (created_at);
```

---

### Table: `chat_messages`

Individual messages within a chat session.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `UUID` | `PK`, `default: gen_random_uuid()` | Unique identifier |
| `session_id` | `UUID` | `FK → chat_sessions(id) ON DELETE CASCADE`, `NOT NULL` | Parent session |
| `role` | `VARCHAR(20)` | `NOT NULL` | `user`, `assistant`, or `system` |
| `content` | `TEXT` | `NOT NULL` | Message content |
| `sources` | `JSONB` | `NULLABLE` | Retrieved document sources with relevance scores |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT: NOW()` | Record creation timestamp |

**Indexes:**
```sql
CREATE INDEX idx_chat_messages_session_id ON chat_messages (session_id);
CREATE INDEX idx_chat_messages_session_id_created_at ON chat_messages (session_id, created_at);
```

---

### Table: `generated_content`

All AI-generated educational content.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `UUID` | `PK`, `default: gen_random_uuid()` | Unique identifier |
| `user_id` | `UUID` | `FK → users(id) ON DELETE CASCADE`, `NOT NULL` | Content owner |
| `note_id` | `UUID` | `FK → documents(id) ON DELETE SET NULL`, `NULLABLE` | Source document |
| `content_type` | `VARCHAR(30)` | `NOT NULL` | `summary`, `quiz`, `flashcard`, `mindmap`, `presentation`, `pdf` |
| `title` | `VARCHAR(255)` | `NOT NULL` | Content title |
| `content` | `JSONB` | `NOT NULL` | Structured content data |
| `parameters` | `JSONB` | `NULLABLE`, `DEFAULT: '{}'` | Generation parameters (model, temperature, etc.) |
| `file_path` | `VARCHAR(500)` | `NULLABLE` | Path to generated file (PPTs, PDFs) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT: NOW()` | Record creation timestamp |

**Indexes:**
```sql
CREATE INDEX idx_generated_content_user_id ON generated_content (user_id);
CREATE INDEX idx_generated_content_note_id ON generated_content (note_id);
CREATE INDEX idx_generated_content_content_type ON generated_content (content_type);
CREATE INDEX idx_generated_content_created_at ON generated_content (created_at);
```

---

### Table: `alembic_version`

Alembic migration version tracking.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `version_num` | `VARCHAR(32)` | `PK`, `NOT NULL` | Migration revision ID |

---

## Relationships Summary

```
users ──1:N── sessions
users ──1:N── email_verifications
users ──1:N── password_resets
users ──1:N── audit_logs
users ──1:N── documents
users ──1:N── chat_sessions
users ──1:N── generated_content

documents ──1:N── chunks
documents ──1:N── chat_sessions (via note_id)

chat_sessions ──1:N── chat_messages
```

## Cascade Rules

| Parent | Child | On Delete |
|--------|-------|-----------|
| users | sessions | CASCADE |
| users | email_verifications | CASCADE |
| users | password_resets | CASCADE |
| users | audit_logs | SET NULL |
| users | documents | CASCADE |
| users | chat_sessions | CASCADE |
| users | generated_content | CASCADE |
| documents | chunks | CASCADE |
| documents | chat_sessions | SET NULL |
| documents | generated_content | SET NULL |
| chat_sessions | chat_messages | CASCADE |
