# ET Aviation University Learning Hub — Professional Presentation

## 1. Overview

The **ET Aviation University Learning Hub** is a secure, professional, industrial-grade learning and
examination platform built for ET Aviation University. It provides students, instructors, managers and
administrators with a unified environment for:

- Sharing and consuming study materials (PDF, Word, PowerPoint, images, **video**, text, markdown)
- Collaborative secure chat and group discussions
- Question banks and adaptive practice / mock examinations
- Curriculum-based courses with progress tracking and graduation finals
- Announcements, notifications and personalized dashboards

The platform is designed to integrate safely with the university's existing systems without introducing
security risk, and enforces strong role-based access control (RBAC) for both external and internal threats.

## 2. Branding & Visual Identity

The visual identity is inspired by the **Ethiopian flag**:

- **Green** — primary actions, success, growth
- **Yellow (Gold)** — accents, highlights, school-final preparation
- **Red** — alerts, critical states, rejection
- **Modern light blue** — secondary buttons and interactive highlights (drawn from the flag's emblem)

The UI uses glassmorphism panels, smooth micro-animations, and a **branded plane loader** (aircraft
icon with runway progress bar) as the signature loading indicator.

### Screenshots

#### Landing Page
![Landing Page](images/landing.jpeg)

#### Login
![Login](images/login.jpeg)

#### Student Dashboard
![Dashboard](images/dashboard.jpeg)

#### Curricula Tracks
![Curricula](images/curricula.jpeg)

#### Study Materials
![Materials](images/materials.jpeg)

#### Admin Console
![Admin Console](images/admin.jpeg)

## 3. Security Architecture

### 3.1 Authentication

- Web-Crypto **PBKDF2** (100,000 iterations, SHA-256) password hashing
- Cryptographically random 32-byte session tokens
- `HttpOnly`, `Secure` (production), `SameSite=Lax` session cookies
- Automatic session expiry (30 days) and revocation on logout
- Suspended accounts are denied at the authentication layer

### 3.2 Authorization (RBAC)

Three well-defined roles:

| Role | Capabilities |
|------|--------------|
| **MEMBER (Student/Learner)** | Browse approved materials, enroll in curricula, take exams within attempt limits, participate in groups/chat, manage own uploads & bookmarks |
| **MANAGER (Instructor)** | All MEMBER capabilities + moderate content, create/edit curricula & exams, manage attempt overrides, view student progress |
| **ADMIN (Administrator)** | All MANAGER capabilities + user role management, system settings, storage governance, audit logs, system wipe |

Every API route enforces `requireAuth` / `requireRole`. Insider threats are mitigated by scoping
queries to the authenticated user and role.

### 3.3 Transport & Headers

- HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`
- Strict `Content-Security-Policy`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` disabling camera/mic/geolocation/payment
- `poweredByHeader: false`

### 3.4 Rate Limiting

Auth endpoints (`/api/auth/login`, `/api/auth/register`) are rate-limited per IP (20 req/min).

### 3.5 Input Validation & Injection Prevention

- All database access uses **parameterized queries** (no SQL injection)
- Zod-style validation on auth forms; server-side validation on all mutations
- File uploads restricted by MIME type allow-list and extension
- Bundle-index parsing validated; no path traversal (storage keys are server-generated)

### 3.6 File & Content Security

- Private materials gated by ownership/role
- Pending (unmoderated) materials hidden from non-owners
- Content-Security-Policy prevents inline script injection from uploaded content

### 3.7 Auditability

- `audit_logs` table records sensitive actions (system wipe, attempt resets/grants)
- Manager actions record actor identity

## 4. Role-Based Experiences

### MEMBER (Student)
- Personalized dashboard with uploads, bookmarks, exam attempts
- Course enrollment with progress bars and completion tracking
- Beautiful reading environment for all material types including **video playback**
- Attempt-aware exam launching with clear remaining-attempts display

### MANAGER (Instructor)
- Content moderation queue
- Curriculum & exam authoring with module/material/exam linking
- Attempt management: grant extra attempts, reset attempts, view per-student progress
- Targeted announcements

### ADMIN (Administrator)
- User role management
- System settings toggles
- Storage governance
- Audit trail

## 5. Feature Set (Industrial Level)

### Core
- **Study Materials**: multi-format upload, versioning, FTS5 full-text search, AI study packs
- **Video Upload & Sharing**: MP4/WebM/MOV/AVI support with in-browser player
- **Examinations**: immutable question snapshots, randomized questions/answers, timed sessions, scoring
- **Curricula / Courses**: modules, materials, quizzes, safety/service/school finals, graduation
- **Secure Chat & Groups**: study groups, direct messaging, unread tracking
- **Community Posts**: anonymous posting, likes, views
- **Announcements**: pinned, targeted, expiring broadcasts
- **Notifications**: targeted by aircraft/airline/course/subject/user
- **Bookmarks & Library**
- **AI Grounding**: grounded question generation from materials

### Enhanced / New
- **Attempt Management**: per-exam and per-course attempt limits with instructor override & reset
- **Video support** end-to-end (upload, storage, playback)
- **Audit logging** for sensitive operations
- **Security headers & rate limiting**
- **Branded plane loader** as signature loading UX

### Omitted / Consolidated
- Removed redundant color palette; unified to Ethiopian-flag tri-color + light blue
- Consolidated navigation into role-aware sidebar

## 6. Attempt Management

- Exams and curricula support `max_attempts` (0 = unlimited)
- Instructors/managers can grant `extra_attempts` and reset a learner's attempts
- Learners see remaining attempts; blocked with a clear message when exhausted
- All overrides are audit-logged

Endpoints:
- `GET/POST /api/exams/[id]/attempts`
- `GET/POST /api/curricula/[id]/attempts`

## 7. Documentation & Deployment

- Local dev: `npm run dev`
- DB migration: `npm run db:migrate:local`
- Seed: `npm run db:seed:local`
- Tests: `npm run test`

## 8. Conclusion

The ET Aviation University Learning Hub delivers a professional, secure, and feature-rich platform
tailored to aviation training, with Ethiopian-flag-inspired identity, branded loading UX, strong
role separation, and industrial-grade security suitable for integration with university systems.
