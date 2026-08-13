# SmartStudy AI — API Reference

Base URL: `https://api.smartstudy.ai/api/v1`

All endpoints return JSON. Authentication is via Bearer JWT token in the `Authorization` header unless stated otherwise.

---

## Authentication (`/api/v1/auth`)

### POST `/register`

Register a new user account.

**Request:**
```json
{
  "email": "user@example.com",
  "username": "johndoe",
  "password": "SecureP@ss123",
  "full_name": "John Doe"
}
```

**Response `201`:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "username": "johndoe",
  "full_name": "John Doe",
  "role": "student",
  "is_active": true,
  "is_verified": false,
  "created_at": "2026-01-01T00:00:00Z"
}
```

### POST `/login`

Authenticate with email and password.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecureP@ss123"
}
```

**Response `200`:**
```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIs...",
  "refresh_token": "a1b2c3d4...",
  "token_type": "bearer",
  "expires_in": 900,
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "johndoe",
    "full_name": "John Doe",
    "role": "student",
    "avatar_url": null
  }
}
```

### POST `/refresh`

Refresh an expired access token using a valid refresh token.

**Request:**
```json
{
  "refresh_token": "a1b2c3d4..."
}
```

**Response `200`:**
```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIs...",
  "refresh_token": "b2c3d4e5...",
  "token_type": "bearer",
  "expires_in": 900
}
```

### POST `/logout`

Revoke the current session. **Auth required.**

**Request:**
```json
{
  "refresh_token": "a1b2c3d4..."
}
```

**Response `200`:**
```json
{
  "message": "Logged out successfully"
}
```

### POST `/change-password`

Change the authenticated user's password. **Auth required.**

**Request:**
```json
{
  "current_password": "OldP@ss123",
  "new_password": "NewP@ss456"
}
```

**Response `200`:**
```json
{
  "message": "Password changed successfully"
}
```

### POST `/verify-email`

Verify email address using token sent during registration.

**Request:**
```json
{
  "token": "verification-token-string"
}
```

**Response `200`:**
```json
{
  "message": "Email verified successfully"
}
```

### POST `/resend-verification`

Resend the email verification link. **Auth required.**

**Response `200`:**
```json
{
  "message": "Verification email sent"
}
```

### POST `/forgot-password`

Request a password reset email.

**Request:**
```json
{
  "email": "user@example.com"
}
```

**Response `200`:**
```json
{
  "message": "If the email exists, a reset link has been sent"
}
```

### POST `/reset-password`

Reset password using token from email.

**Request:**
```json
{
  "token": "reset-token-string",
  "new_password": "NewP@ss456"
}
```

**Response `200`:**
```json
{
  "message": "Password reset successfully"
}
```

---

## User Management (`/api/v1/users`)

### GET `/me`

Get the authenticated user's profile. **Auth required.**

**Response `200`:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "username": "johndoe",
  "full_name": "John Doe",
  "role": "student",
  "avatar_url": "https://cdn.smartstudy.ai/avatars/uuid.png",
  "is_active": true,
  "is_verified": true,
  "preferences": {
    "theme": "dark",
    "language": "en",
    "notifications": true
  },
  "last_login": "2026-01-15T10:30:00Z",
  "created_at": "2026-01-01T00:00:00Z",
  "updated_at": "2026-01-15T10:30:00Z"
}
```

### PUT `/me`

Update the authenticated user's profile. **Auth required.**

**Request:**
```json
{
  "full_name": "John Updated",
  "username": "johnupdated",
  "avatar_url": "https://cdn.smartstudy.ai/avatars/new.png",
  "preferences": {
    "theme": "light"
  }
}
```

**Response `200`:**
```json
{
  "id": "uuid",
  "username": "johnupdated",
  "full_name": "John Updated",
  "preferences": { "theme": "light" },
  "updated_at": "2026-01-20T12:00:00Z"
}
```

### DELETE `/me`

Delete the authenticated user's account. **Auth required.**

**Response `200`:**
```json
{
  "message": "Account deleted successfully"
}
```

### GET `/me/sessions`

List all active sessions. **Auth required.**

**Response `200`:**
```json
{
  "sessions": [
    {
      "id": "uuid",
      "device_info": "Chrome 120 on Windows 11",
      "ip_address": "192.168.1.1",
      "last_activity": "2026-01-20T12:00:00Z",
      "is_current": true,
      "created_at": "2026-01-15T10:30:00Z"
    }
  ]
}
```

### DELETE `/me/sessions/{id}`

Revoke a specific session. **Auth required.**

**Response `200`:**
```json
{
  "message": "Session revoked"
}
```

### DELETE `/me/sessions`

Revoke all sessions except current. **Auth required.**

**Response `200`:**
```json
{
  "message": "All other sessions revoked"
}
```

### GET `/` (Admin only)

List all users. **Admin required.**

**Query params:** `?page=1&per_page=20&role=student&search=johndoe&is_active=true&sort=created_at&order=desc`

**Response `200`:**
```json
{
  "items": [
    {
      "id": "uuid",
      "email": "user@example.com",
      "username": "johndoe",
      "full_name": "John Doe",
      "role": "student",
      "is_active": true,
      "is_verified": true,
      "created_at": "2026-01-01T00:00:00Z"
    }
  ],
  "total": 150,
  "page": 1,
  "per_page": 20,
  "total_pages": 8
}
```

### GET `/{user_id}` (Admin only)

Get a specific user. **Admin required.**

**Response `200`:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "username": "johndoe",
  "full_name": "John Doe",
  "role": "student",
  "avatar_url": null,
  "is_active": true,
  "is_verified": true,
  "preferences": {},
  "last_login": "2026-01-15T10:30:00Z",
  "created_at": "2026-01-01T00:00:00Z",
  "updated_at": "2026-01-15T10:30:00Z"
}
```

### PATCH `/{user_id}/role` (Admin only)

Change a user's role. **Admin required.**

**Request:**
```json
{
  "role": "teacher"
}
```

**Response `200`:**
```json
{
  "message": "Role updated to teacher"
}
```

### PATCH `/{user_id}/deactivate` (Admin only)

Deactivate a user. **Admin required.**

**Response `200`:**
```json
{
  "message": "User deactivated"
}
```

---

## AI Features (`/api/v1/ai`)

### POST `/chat`

Send a message to the AI and receive a response. **Auth required.**

**Request:**
```json
{
  "session_id": "uuid",
  "message": "Explain quantum computing",
  "context": {
    "note_id": "uuid",
    "include_sources": true
  }
}
```

**Response `200`:**
```json
{
  "session_id": "uuid",
  "message_id": "uuid",
  "role": "assistant",
  "content": "Quantum computing leverages qubits...",
  "sources": [
    {
      "document_id": "uuid",
      "title": "Quantum Mechanics Notes",
      "relevance": 0.95,
      "excerpt": "..."
    }
  ],
  "created_at": "2026-01-20T12:00:00Z"
}
```

### POST `/chat/stream`

Stream an AI chat response via Server-Sent Events (SSE). **Auth required.**

**Request:**
```json
{
  "session_id": "uuid",
  "message": "Explain quantum computing"
}
```

**Response `200` (SSE stream):**
```
data: {"type": "token", "content": "Quantum"}
data: {"type": "token", "content": " computing"}
data: {"type": "token", "content": " leverages"}
data: {"type": "done", "message_id": "uuid", "sources": [...]}
```

### POST `/summary`

Generate a summary of provided content. **Auth required.**

**Request:**
```json
{
  "content": "Long text to summarize...",
  "document_id": "uuid",
  "max_length": 500,
  "style": "concise"
}
```

**Response `200`:**
```json
{
  "id": "uuid",
  "title": "Summary of Document Title",
  "content_type": "summary",
  "content": {
    "summary": "Generated summary text...",
    "key_points": ["Point 1", "Point 2"],
    "word_count": 450
  },
  "created_at": "2026-01-20T12:00:00Z"
}
```

### POST `/quiz`

Generate a quiz from content. **Auth required.**

**Request:**
```json
{
  "content": "Text content or document content...",
  "document_id": "uuid",
  "num_questions": 10,
  "difficulty": "medium",
  "question_types": ["multiple_choice", "true_false"]
}
```

**Response `200`:**
```json
{
  "id": "uuid",
  "title": "Quiz - Document Title",
  "content_type": "quiz",
  "content": {
    "questions": [
      {
        "type": "multiple_choice",
        "question": "What is a qubit?",
        "options": ["A classical bit", "A quantum bit", "A byte", "A gate"],
        "correct_answer": 1,
        "explanation": "A qubit is the basic unit of quantum information..."
      }
    ]
  },
  "created_at": "2026-01-20T12:00:00Z"
}
```

### POST `/flashcards`

Generate flashcards from content. **Auth required.**

**Request:**
```json
{
  "content": "Text content...",
  "document_id": "uuid",
  "num_cards": 20
}
```

**Response `200`:**
```json
{
  "id": "uuid",
  "title": "Flashcards - Document Title",
  "content_type": "flashcard",
  "content": {
    "cards": [
      {
        "front": "What is a qubit?",
        "back": "A quantum bit, the basic unit of quantum information.",
        "hint": "Think quantum"
      }
    ]
  },
  "created_at": "2026-01-20T12:00:00Z"
}
```

### POST `/mindmap`

Generate a mind map from content. **Auth required.**

**Request:**
```json
{
  "content": "Text content...",
  "document_id": "uuid"
}
```

**Response `200`:**
```json
{
  "id": "uuid",
  "title": "Mind Map - Document Title",
  "content_type": "mindmap",
  "content": {
    "nodes": [
      {
        "id": "root",
        "label": "Quantum Computing",
        "children": [
          {
            "id": "child1",
            "label": "Qubits",
            "children": [
              { "id": "gc1", "label": "Superposition" },
              { "id": "gc2", "label": "Entanglement" }
            ]
          }
        ]
      }
    ]
  },
  "created_at": "2026-01-20T12:00:00Z"
}
```

### POST `/presentation`

Generate a PowerPoint presentation. **Auth required.**

**Request:**
```json
{
  "content": "Text content...",
  "document_id": "uuid",
  "title": "Quantum Computing Intro",
  "slides": 10,
  "template": "modern"
}
```

**Response `200`:**
```json
{
  "id": "uuid",
  "title": "Quantum Computing Intro",
  "content_type": "presentation",
  "content": {
    "slides": [
      { "title": "Introduction", "content": "...", "layout": "title_slide" }
    ]
  },
  "file_path": "generated/ppt/uuid.pptx",
  "download_url": "/api/v1/files/download/generated/ppt/uuid.pptx",
  "created_at": "2026-01-20T12:00:00Z"
}
```

### POST `/pdf`

Generate a PDF document from content. **Auth required.**

**Request:**
```json
{
  "content": "Text content...",
  "document_id": "uuid",
  "title": "Study Notes - Quantum Computing",
  "format": "study_guide"
}
```

**Response `200`:**
```json
{
  "id": "uuid",
  "title": "Study Notes - Quantum Computing",
  "content_type": "pdf",
  "content": {},
  "file_path": "generated/pdf/uuid.pdf",
  "download_url": "/api/v1/files/download/generated/pdf/uuid.pdf",
  "created_at": "2026-01-20T12:00:00Z"
}
```

### POST `/translate`

Translate text to a target language. **Auth required.**

**Request:**
```json
{
  "text": "Hello, how are you?",
  "source_language": "en",
  "target_language": "es"
}
```

**Response `200`:**
```json
{
  "translated_text": "Hola, ¿cómo estás?",
  "source_language": "en",
  "target_language": "es",
  "confidence": 0.98
}
```

### POST `/video`

Generate a video summary with transcript analysis. **Auth required.**

**Request:**
```json
{
  "transcript": "Full video transcript text...",
  "title": "Lecture 1: Quantum Computing",
  "format": "chapter_summary"
}
```

**Response `200`:**
```json
{
  "id": "uuid",
  "title": "Video Summary - Lecture 1",
  "content_type": "video_summary",
  "content": {
    "chapters": [
      {
        "timestamp": "00:00",
        "title": "Introduction",
        "summary": "...",
        "key_points": ["..."]
      }
    ],
    "overall_summary": "..."
  },
  "created_at": "2026-01-20T12:00:00Z"
}
```

---

## Files (`/api/v1/files`)

### POST `/upload`

Upload a file for processing. **Auth required.**

**Request:** `multipart/form-data`
| Field | Type |
|-------|------|
| file | File (PDF, DOCX, PPTX, TXT, PNG, JPG) |
| title | string (optional) |

**Response `200`:**
```json
{
  "id": "uuid",
  "title": "My Document",
  "file_type": "pdf",
  "file_size": 1_500_000,
  "original_filename": "lecture_notes.pdf",
  "status": "processing",
  "created_at": "2026-01-20T12:00:00Z"
}
```

### GET `/`

List the user's documents. **Auth required.**

**Query params:** `?page=1&per_page=20&file_type=pdf&status=completed&search=quantum&sort=created_at&order=desc`

**Response `200`:**
```json
{
  "items": [
    {
      "id": "uuid",
      "title": "Lecture Notes",
      "file_type": "pdf",
      "file_size": 2_000_000,
      "status": "completed",
      "created_at": "2026-01-20T12:00:00Z"
    }
  ],
  "total": 42,
  "page": 1,
  "per_page": 20,
  "total_pages": 3
}
```

### GET `/{id}`

Get document details. **Auth required.**

**Response `200`:**
```json
{
  "id": "uuid",
  "user_id": "uuid",
  "title": "Lecture Notes",
  "file_type": "pdf",
  "file_size": 2_000_000,
  "file_path": "uploads/uuid/original.pdf",
  "content_text": "Extracted text content...",
  "content_json": { "pages": 5, "tables": 2 },
  "status": "completed",
  "error_message": null,
  "chunks_count": 15,
  "created_at": "2026-01-20T12:00:00Z",
  "updated_at": "2026-01-20T12:05:00Z"
}
```

### DELETE `/{id}`

Delete a document and its chunks. **Auth required.**

**Response `200`:**
```json
{
  "message": "Document deleted"
}
```

### GET `/download/{path}`

Download a generated file. **Auth required.**

**Response `200`:** Binary file stream with `Content-Disposition: attachment`.

---

## Admin (`/api/v1/admin`)

### GET `/dashboard`

Get admin dashboard statistics. **Admin required.**

**Response `200`:**
```json
{
  "total_users": 1500,
  "active_users_today": 342,
  "total_documents": 5200,
  "total_ai_requests": 45000,
  "users_by_role": { "student": 1200, "teacher": 250, "admin": 50 },
  "storage_used_mb": 25600,
  "recent_registrations": 45
}
```

### GET `/users`

List all users with filters. **Admin required.**

**Query params:** `?page=1&per_page=20&role=student&search=johndoe&is_active=true&is_verified=false&sort=created_at&order=desc`

**Response `200`:**
```json
{
  "items": [],
  "total": 1500,
  "page": 1,
  "per_page": 20,
  "total_pages": 75
}
```

### GET `/users/{id}`

Get user details by ID. **Admin required.**

**Response `200`:** Full user object (same as `GET /api/v1/users/{user_id}`).

### PATCH `/users/{id}`

Update a user's profile. **Admin required.**

**Request:**
```json
{
  "full_name": "Updated Name",
  "email": "newemail@example.com",
  "is_active": true,
  "is_verified": true
}
```

**Response `200`:** Updated user object.

### PATCH `/users/{id}/role`

Change a user's role. **Admin required.**

**Request:**
```json
{
  "role": "teacher"
}
```

**Response `200`:**
```json
{
  "message": "Role updated to teacher"
}
```

### POST `/users/{id}/deactivate`

Deactivate a user account. **Admin required.**

**Response `200`:**
```json
{
  "message": "User deactivated"
}
```

### POST `/users/{id}/activate`

Activate a deactivated user account. **Admin required.**

**Response `200`:**
```json
{
  "message": "User activated"
}
```

### GET `/audit-logs`

Retrieve audit logs. **Admin required.**

**Query params:** `?page=1&per_page=20&user_id=uuid&action=user.deleted&resource=users&status=success&from=2026-01-01&to=2026-01-20`

**Response `200`:**
```json
{
  "items": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "action": "user.deleted",
      "resource": "users",
      "resource_id": "uuid",
      "details": { "reason": "user request" },
      "ip_address": "192.168.1.1",
      "user_agent": "Mozilla/5.0...",
      "status": "success",
      "created_at": "2026-01-20T12:00:00Z"
    }
  ],
  "total": 1200,
  "page": 1,
  "per_page": 20,
  "total_pages": 60
}
```

### GET `/analytics`

Get system-wide analytics. **Admin required.**

**Query params:** `?from=2026-01-01&to=2026-01-20&granularity=day`

**Response `200`:**
```json
{
  "registrations": [{ "date": "2026-01-01", "count": 12 }],
  "active_users": [{ "date": "2026-01-01", "count": 200 }],
  "ai_requests": [{ "date": "2026-01-01", "count": 1500 }],
  "documents_uploaded": [{ "date": "2026-01-01", "count": 80 }],
  "api_requests": [{ "date": "2026-01-01", "count": 8000 }],
  "avg_response_time_ms": [{ "date": "2026-01-01", "value": 245 }],
  "error_rate": [{ "date": "2026-01-01", "value": 0.02 }]
}
```

### GET `/settings`

Get system settings. **Admin required.**

**Response `200`:**
```json
{
  "allow_registration": true,
  "require_email_verification": true,
  "max_file_size_mb": 50,
  "allowed_file_types": ["pdf", "docx", "pptx", "txt", "png", "jpg"],
  "ai_rate_limit_per_user": 100,
  "session_timeout_minutes": 60,
  "maintenance_mode": false,
  "features": {
    "chat": true,
    "summary": true,
    "quiz": true,
    "flashcards": true,
    "mindmap": true,
    "presentation": true,
    "pdf_generation": true,
    "translation": true,
    "video_summary": true
  }
}
```

---

## Teacher (`/api/v1/teacher`)

### GET `/dashboard`

Get teacher's dashboard statistics. **Teacher required.**

**Response `200`:**
```json
{
  "total_students": 45,
  "total_classes": 3,
  "total_documents": 28,
  "recent_activity": 12,
  "students_by_class": [
    { "class_id": "uuid", "class_name": "Physics 101", "count": 20 }
  ]
}
```

### GET `/activity`

Get teacher's recent activity feed. **Teacher required.**

**Response `200`:**
```json
{
  "activities": [
    {
      "type": "content_shared",
      "description": "Shared Quantum Mechanics notes with Physics 101",
      "created_at": "2026-01-20T12:00:00Z"
    }
  ]
}
```

### GET `/classes`

List the teacher's classes. **Teacher required.**

**Response `200`:**
```json
{
  "classes": [
    {
      "id": "uuid",
      "name": "Physics 101",
      "description": "Introductory physics course",
      "student_count": 20,
      "created_at": "2026-01-01T00:00:00Z"
    }
  ]
}
```

### POST `/classes`

Create a new class. **Teacher required.**

**Request:**
```json
{
  "name": "Physics 101",
  "description": "Introductory physics course"
}
```

**Response `201`:**
```json
{
  "id": "uuid",
  "name": "Physics 101",
  "description": "Introductory physics course",
  "student_count": 0,
  "created_at": "2026-01-20T12:00:00Z"
}
```

### DELETE `/classes/{id}`

Delete a class and its enrollments. **Teacher required.**

**Response `200`:**
```json
{
  "message": "Class deleted"
}
```

### GET `/students`

List teacher's students. **Teacher required.**

**Query params:** `?class_id=uuid&search=johndoe`

**Response `200`:**
```json
{
  "students": [
    {
      "id": "uuid",
      "full_name": "John Doe",
      "email": "john@example.com",
      "class_name": "Physics 101",
      "joined_at": "2026-01-10T00:00:00Z"
    }
  ]
}
```

### POST `/invite`

Invite a student to join via email. **Teacher required.**

**Request:**
```json
{
  "email": "student@example.com",
  "class_id": "uuid",
  "message": "Join my Physics 101 class!"
}
```

**Response `200`:**
```json
{
  "message": "Invitation sent to student@example.com"
}
```

### GET `/analytics`

Get teacher-specific analytics. **Teacher required.**

**Response `200`:**
```json
{
  "content_generated": { "summaries": 45, "quizzes": 30, "flashcards": 60 },
  "student_engagement": { "active_students": 35, "completion_rate": 0.78 },
  "popular_content": []
}
```

### POST `/share`

Share content with students or classes. **Teacher required.**

**Request:**
```json
{
  "content_id": "uuid",
  "content_type": "quiz",
  "class_ids": ["uuid"],
  "message": "Review this quiz before the exam"
}
```

**Response `200`:**
```json
{
  "message": "Content shared with 20 students"
}
```

---

## Health & Metrics

### GET `/health`

Health check endpoint. **No auth required.**

**Response `200`:**
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "uptime_seconds": 3600,
  "database": "connected",
  "redis": "connected",
  "timestamp": "2026-01-20T12:00:00Z"
}
```

### GET `/metrics`

Prometheus metrics endpoint. **No auth required.**

**Response `200`:** Plaintext Prometheus metrics.

---

## Error Codes

| Code | Description |
|------|-------------|
| **400** | Bad Request — invalid input, validation error |
| **401** | Unauthorized — missing or invalid JWT token |
| **403** | Forbidden — insufficient permissions |
| **404** | Not Found — resource does not exist |
| **409** | Conflict — duplicate email/username, already verified |
| **422** | Unprocessable Entity — Pydantic validation error schema |
| **429** | Too Many Requests — rate limit exceeded |
| **500** | Internal Server Error — unexpected server failure |

### Standard Error Response

```json
{
  "detail": "Error message describing the issue",
  "error_code": "VALIDATION_ERROR",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```
