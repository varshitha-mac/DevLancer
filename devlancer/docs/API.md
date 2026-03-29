# DevLancer API Documentation

Base URL: `http://localhost:8080`

All authenticated endpoints require header: `Authorization: Bearer <token>`

---

## Auth (no token required)

### POST /api/auth/register

Register a new user.

**Request body:**
```json
{
  "email": "user@example.com",
  "password": "min 6 chars",
  "name": "Full Name",
  "role": "ADMIN | REQUESTER | CONTRIBUTOR"
}
```

**Response:** `AuthResponse` (token, userId, email, name, role)

---

### POST /api/auth/login

**Request body:**
```json
{
  "email": "user@example.com",
  "password": "password"
}
```

**Response:** `AuthResponse`

---

### POST /api/auth/forgot-password

Request a password reset OTP (6 digits). Returns a generic success message to prevent user enumeration.

**Request body:**
```json
{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "message": "If an account with that email exists, a 6-digit OTP has been sent."
}
```

---

### POST /api/auth/resend-otp

Resend the password reset OTP. Subject to cooldown/rate limiting.

**Request body:**
```json
{
  "email": "user@example.com"
}
```

---

### POST /api/auth/reset-password

Reset password using email + 6-digit OTP.

**Request body:**
```json
{
  "email": "user@example.com",
  "otp": "123456",
  "newPassword": "min 6 chars"
}
```

**Response:**
```json
{
  "message": "Password has been reset successfully. You can now log in."
}
```

**Errors:** Invalid/expired OTP returns 400.

---

### POST /api/auth/change-password

Change password for the logged-in user. **Requires auth.**

**Request body:**
```json
{
  "currentPassword": "current",
  "newPassword": "min 6 chars",
  "confirmPassword": "must match newPassword"
}
```

**Response:**
```json
{
  "message": "Password changed successfully."
}
```

**Errors:** Wrong current password, mismatch, or same password returns 400.

---

## Tasks

### GET /api/tasks

List tasks with optional search and filters. Requires auth.

**Query params:** `search`, `type` (TASK | INTERNSHIP), `status`, `page` (default 0), `size` (default 10)

**Response:** Spring Page of `TaskResponse`

---

### GET /api/tasks/{id}

Get a single task by ID. Requires auth.

**Response:** `TaskResponse`

---

### POST /api/tasks

Create a task or internship. Requires auth (REQUESTER or ADMIN).

**Request body:**
```json
{
  "title": "string",
  "description": "string (optional)",
  "type": "TASK | INTERNSHIP",
  "skillsRequired": "string (optional, comma-separated)",
  "estimatedTime": "string (required)"
}
```

**Response:** `TaskResponse`

---

### PUT /api/tasks/{id}

Update task or internship details (title/description/type/skills/estimatedTime). Requires auth (task requester or admin).  
Only available listings can be edited.

---

### POST /api/tasks/{id}/submit

Submit project work with screenshots. Requires auth (assigned contributor).

- Content-Type: `multipart/form-data`
- Required form part: `screenshots` (one or more JPG/JPEG/PNG files, each < 5MB)
- Optional form part: `notes`

On success, task status moves to `SUBMITTED`.

---

### GET /api/tasks/{id}/submission

Get submission notes and screenshot paths for a task (requester, assigned contributor, or admin).

---

### PUT /api/tasks/{id}/status

Update task status (state machine). Requires auth (requester or contributor as per workflow).

**Request body:**
```json
{
  "status": "AVAILABLE | IN_PROGRESS | SUBMITTED | COMPLETED | VERIFIED"
}
```

Valid transitions: AVAILABLE → IN_PROGRESS → SUBMITTED → COMPLETED → VERIFIED (and SUBMITTED → AVAILABLE for reopen).

**Response:** `TaskResponse`

---

### GET /api/tasks/my

List tasks where current user is requester or contributor. Requires auth.

**Response:** List of `TaskResponse`

---

### GET /api/tasks/portfolio/{userId}

List completed/verified tasks for a contributor (for portfolio). Requires auth.

**Response:** List of `TaskResponse`

---

## Applications

### POST /api/applications/apply

Apply to a task. Requires auth (CONTRIBUTOR). Returns 400 if already applied (duplicate prevention enforced server-side).

**Request body:**
```json
{
  "taskId": 1,
  "coverMessage": "string (optional)"
}
```

**Response:** `ApplicationResponse`

---

### PUT /api/applications/{id}/status

Accept or reject an application. Requires auth (requester of the task).

**Request body:**
```json
{
  "status": "ACCEPTED | REJECTED"
}
```

**Response:** `ApplicationResponse`

---

### GET /api/applications/task/{taskId}

List applications for a task. Requires auth (requester of the task).

**Response:** List of `ApplicationResponse`

---

### GET /api/applications/my

List current user's applications with optional filters. Requires auth.

**Query params:**
- `type` (optional): `TASK | INTERNSHIP` — filter by task type
- `status` (optional): `PENDING | ACCEPTED | REJECTED` — filter by application status

**Response:** List of `ApplicationResponse`

---

### GET /api/applications/has-applied/{taskId}

Check if the current user has already applied to a specific task. Requires auth.

**Response:** `true | false`

---

## Dashboard

### GET /api/dashboard/stats

Aggregated stats for current user, role-aware. Requires auth.

**Response (Contributor):**
```json
{
  "totalTasksCompleted": 0,
  "verifiedTasksCompleted": 0,
  "activeTasks": 0,
  "totalApplications": 0,
  "pendingApplications": 0,
  "createdTasksCount": 0,
  "createdInternshipsCount": 0,
  "totalApplicantsReceived": 0,
  "createdItems": null
}
```

**Response (Requester):**
```json
{
  "totalTasksCompleted": 0,
  "verifiedTasksCompleted": 0,
  "activeTasks": 0,
  "totalApplications": 0,
  "pendingApplications": 0,
  "createdTasksCount": 2,
  "createdInternshipsCount": 1,
  "totalApplicantsReceived": 5,
  "createdItems": [
    {
      "id": 1,
      "title": "Task title",
      "type": "TASK",
      "status": "AVAILABLE",
      "createdAt": "2025-01-01T00:00:00Z",
      "applicationCount": 3,
      "estimatedTime": "2 weeks"
    }
  ]
}
```

---

## Notifications

### GET /api/notifications

List notifications for current user. Requires auth.

**Query params:** `limit` (default 20)

**Response:** List of `NotificationResponse` (id, message, read, createdAt, relatedTaskId)

---

### PUT /api/notifications/{id}/read

Mark a notification as read. Requires auth.

**Response:** 204 No Content

---

### GET /api/notifications/unread-count

Get count of unread notifications. Requires auth.

**Response:** number

---

## Chatbot

### POST /api/chatbot/message

Send a message to the DevLancer assistant. The chatbot only answers DevLancer-related questions. Requires auth.

**Request body:**
```json
{
  "message": "How do I apply for an internship?"
}
```

**Response:**
```json
{
  "reply": "To apply for a task or internship: ..."
}
```

---

## Certificates / Badges

### GET /api/certificates/my

Get certificates/badges tied to verification outcomes.

- Contributor account: certificates earned
- Requester/Admin account: certificates from tasks they verified

**Response:** List of `CertificateBadgeResponse`

---

## DTOs (summary)

- **AuthResponse:** token, userId, email, name, role
- **TaskResponse:** id, title, description, type, status, requesterId, requesterName, contributorId, contributorName, skillsRequired, estimatedTime, createdAt, updatedAt, applicationCount
- **ApplicationResponse:** id, taskId, taskTitle, taskType, requesterName, contributorId, contributorName, contributorEmail, status, coverMessage, appliedAt
- **NotificationResponse:** id, message, read, createdAt, relatedTaskId
- **DashboardStats:** totalTasksCompleted, verifiedTasksCompleted, activeTasks, successRate, totalApplications, pendingApplications, createdTasksCount, createdInternshipsCount, totalApplicantsReceived, createdItems
- **ProjectSubmissionResponse:** id, taskId, contributorId, contributorName, notes, submittedAt, screenshots
- **CertificateBadgeResponse:** id, taskId, taskTitle, contributorName, requesterName, badgeTitle, certificateMessage, kudosMessage, issuedAt
- **ChatbotResponse:** reply

Errors return JSON: `{ "error": "message" }` or `{ "error": "Validation failed", "details": { "field": "message" } }` with status 400/401.
