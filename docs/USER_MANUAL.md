# SmartStudy AI — User Manual

---

## Getting Started

### Registration

1. Navigate to the **Sign Up** page.
2. Enter your **email address**, **username**, **full name**, and a **password** (minimum 8 characters, must include uppercase, lowercase, number, and special character).
3. Click **Create Account**.
4. A verification email will be sent to your inbox.

### Email Verification

1. Check your email inbox for the verification message from `noreply@smartstudy.ai`.
2. Click the **Verify Email** button in the email.
3. You will be redirected to the login page with a success message.
4. **Note:** Some features are restricted until your email is verified. Check your spam folder if you don't see the email.

### Login

1. Enter your registered **email address** and **password**.
2. Click **Sign In**.
3. You will be redirected to your dashboard.
4. Check **Remember Me** to stay logged in across sessions.

### Password Reset

1. Click **Forgot Password** on the login page.
2. Enter your email address and click **Send Reset Link**.
3. Open the reset email and click the link.
4. Enter your new password and confirm.

---

## Student Features

### Dashboard

The student dashboard provides an overview of your learning activity:

- **Recent Documents** — Quick access to recently uploaded and processed files.
- **Active Chats** — Continue AI conversations.
- **Recent Content** — View recently generated summaries, quizzes, and flashcards.
- **Quick Actions** — Upload a document, start a chat, or generate content.

### AI Chat

The AI tutor can answer questions based on your uploaded documents:

1. Click **AI Chat** in the sidebar.
2. Start a new chat or select an existing session.
3. Type your question or request in the chat input.
4. The AI will respond with context-aware answers, citing specific sources from your documents when relevant.
5. Use **Streaming Mode** for real-time response generation.

**Features:**
- Document-aware conversations
- Source citations with relevance scores
- Follow-up questions
- Chat history across sessions

### Summaries

Generate concise summaries of your documents:

1. Open a document or select one from your library.
2. Click **Generate Summary**.
3. Choose the **length** (concise, balanced, detailed) and **style** (bullet points, paragraphs, key points).
4. The AI will extract the most important information.
5. Save, download, or share the summary.

### Quizzes

Create practice quizzes from your learning materials:

1. Select a document or paste content.
2. Click **Generate Quiz**.
3. Configure the quiz:
   - **Number of questions** (5–50)
   - **Difficulty** (easy, medium, hard, mixed)
   - **Question types** (multiple choice, true/false, short answer)
4. The quiz is generated instantly.
5. Take the quiz interactively and review your answers with explanations.

### Flashcards

Create digital flashcards for review:

1. Select a document or paste content.
2. Click **Generate Flashcards**.
3. Choose the **number of cards** (5–100).
4. Review cards in the flashcard viewer with flip animation.
5. Use the **Study Mode** to review cards you're struggling with.

### Mind Maps

Visualize relationships between concepts:

1. Select a document or paste content.
2. Click **Generate Mind Map**.
3. An interactive mind map is generated with:
   - Central topic as root
   - Main concepts as branches
   - Details as sub-branches
4. Zoom and pan to explore the map.
5. Collapse/expand branches to focus on specific areas.
6. Export as an image or share with classmates.

### Presentations (PPT)

Generate PowerPoint presentations from your content:

1. Select a document or paste content.
2. Click **Generate Presentation**.
3. Configure:
   - **Title** and optional subtitle
   - **Number of slides** (5–20)
   - **Template style** (modern, classic, minimal)
4. Preview the slide outline.
5. Download as `.pptx` file.

### PDFs

Generate formatted PDF study guides:

1. Select a document or paste content.
2. Click **Generate PDF**.
3. Choose the **format**:
   - **Study Guide** — structured notes with headings
   - **Cheat Sheet** — condensed key points
   - **Lecture Notes** — structured for classroom use
4. Download the generated PDF.

### Translations

Translate content between languages:

1. Paste text or select a document.
2. Click **Translate**.
3. Select the **source language** (auto-detect available) and **target language**.
4. The translation preserves academic terminology and context.
5. Supported languages: English, Spanish, French, German, Italian, Portuguese, Chinese, Japanese, Korean, Arabic, Hindi, Russian, Dutch, and more.

### Video Summaries

Get summaries from video lecture transcripts:

1. Paste a video transcript or upload a transcript file.
2. Click **Generate Video Summary**.
3. The AI will:
   - Identify chapter breaks with timestamps
   - Summarize each chapter
   - Extract key points and terminology
   - Provide an overall summary
4. Navigate chapters via timestamp links.

### Notes (Documents)

Your document library stores all uploaded files:

1. Click **Documents** in the sidebar.
2. Upload new documents via the **Upload** button.
3. Supported formats: PDF, DOCX, PPTX, TXT, PNG, JPG.
4. Documents are automatically processed: text extraction, OCR, chunking, and embedding.
5. Browse, search, and filter your document collection.
6. Each document shows its processing status, file size, and type.

### Settings

Access your account settings:

- **Profile** — Update name, username, avatar
- **Password** — Change your password
- **Preferences** — Theme (light/dark/system), language, notifications
- **Sessions** — View and manage active login sessions, revoke unknown sessions
- **Delete Account** — Permanently delete your account and all data

---

## Teacher Features

### Dashboard

The teacher dashboard provides classroom analytics:

- **Class Overview** — Active classes and student counts
- **Recent Activity** — Latest student submissions and content shares
- **Content Stats** — Total generated content across classes
- **Quick Actions** — Create class, invite students, share content

### Classes

Manage your classroom groups:

**Create a class:**
1. Click **Classes** in the sidebar.
2. Click **Create Class**.
3. Enter a **class name** and optional **description**.
4. Students can be added via invitation links or email invites.

**Manage a class:**
- View enrolled students
- Remove students
- Share content with the entire class at once
- Delete a class (does not delete student accounts)

### Content Management

Create and organize educational content:

- **My Content** — All generated summaries, quizzes, flashcards, and presentations in one place
- **Organize by class** — Filter content by associated class
- **Share** — Send content to specific students or entire classes with optional messages

### Student Management

Track student progress:

1. Click **Students** in the sidebar.
2. View all students across your classes.
3. Filter by class or search by name.
4. See each student's:
   - Joined date
   - Class enrollment
   - Activity level

**Invite students:**
1. Click **Invite Student**.
2. Enter the student's **email address**.
3. Select the **class** to enroll them in.
4. Add an optional **message**.
5. The student receives an email invitation.

### Analytics

View teaching analytics:

- **Content Generated** — Total summaries, quizzes, flashcards created
- **Student Engagement** — Active students, content completion rates
- **Popular Content** — Most accessed and shared materials
- **Activity Trends** — Daily/weekly usage patterns

---

## Admin Features

### Dashboard

The admin dashboard provides system-wide oversight:

- **User Metrics** — Total users, active today, new registrations
- **System Usage** — Total documents, AI requests, storage used
- **User Distribution** — Breakdown by role (student, teacher, admin)
- **Recent Registrations** — Latest sign-ups
- **System Health** — Database and Redis status

### User Management

Full control over all user accounts:

1. Click **Users** in the sidebar.
2. View all users with search, filter (by role, status, verification), and sort capabilities.
3. Click a user to view their full profile.
4. Actions:
   - **Edit** — Update name, email, profile details
   - **Change Role** — Promote to teacher/admin or demote
   - **Deactivate** — Suspend a user's access (they cannot log in)
   - **Activate** — Restore access for a deactivated user

### Roles

Three system roles:

| Role | Permissions |
|------|-------------|
| **Student** | Upload documents, chat with AI, generate content, manage own profile |
| **Teacher** | All student permissions plus manage classes, invite students, share content, view teaching analytics |
| **Admin** | All teacher permissions plus manage all users, change roles, view audit logs, configure system settings |

### Audit Logs

Track all security-sensitive operations:

1. Click **Audit Logs** in the sidebar.
2. Review a chronological list of actions with:
   - **Timestamp** — When the action occurred
   - **User** — Who performed the action
   - **Action** — What was done (e.g., user deleted, role changed)
   - **Resource** — What was affected
   - **Status** — Success or failure
   - **IP Address** — Origin of the request
3. Filter by user, action type, date range, or status.
4. Logs are immutable and retained for compliance purposes.

### Settings

Configure global system settings:

| Setting | Description |
|---------|-------------|
| **Registration** | Enable/disable new user registration |
| **Email Verification** | Require email verification for all new users |
| **Max File Size** | Maximum upload file size (MB) |
| **Allowed File Types** | Accepted file extensions for upload |
| **AI Rate Limit** | Max AI requests per user per day |
| **Session Timeout** | Minutes before session expiration |
| **Maintenance Mode** | Disable access for system maintenance |
| **Features** | Toggle individual AI features on/off |

### Analytics

View system-wide analytics:

- **Registration Trend** — New users over time
- **Active Users** — Daily active user counts
- **AI Usage** — Total AI requests by type and day
- **Document Uploads** — Upload volume and storage usage
- **API Performance** — Average response time, error rate
- **Export** — Download analytics data as CSV
