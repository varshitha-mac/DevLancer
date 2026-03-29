# DevLancer — Peer-to-Peer Micro-Internship & Task Management Ecosystem

A full-stack platform that automates the lifecycle of technical micro-tasks and campus internships: contributors build verified portfolios, requesters post and manage tasks, and workflow tracking ensures accountability.

---

## Tech stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 18, Vite, TailwindCSS, Framer Motion, Recharts, React Router, Axios, React Hot Toast |
| Backend  | Spring Boot 3.2, Spring Security, JWT, Spring Data JPA, Hibernate, PostgreSQL |
| Database | PostgreSQL 17                       |

---

## Architecture (high-level)

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (Vite + React)                   │
│  Pages: Landing, Login, Signup, Dashboard, Marketplace,           │
│         Task Details, Create Task, Portfolio, Admin               │
│  Context: Auth, Theme  │  API client (Axios + JWT)                 │
└───────────────────────────────┬──────────────────────────────────┘
                                │ HTTP / REST
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                         BACKEND (Spring Boot)                     │
│  Controllers → Services → Repositories                            │
│  Security: JWT filter, BCrypt, role-based access                  │
└───────────────────────────────┬──────────────────────────────────┘
                                │ JDBC
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      PostgreSQL ()                    │
│  users, tasks, applications, task_history, notifications         │
└─────────────────────────────────────────────────────────────────┘
```

---

## Project structure

```
devlancer/
├── frontend/                 # React + Vite app
│   ├── src/
│   │   ├── components/       # Layout, Sidebar, ProtectedRoute, LoadingSkeleton
│   │   ├── context/          # AuthContext, ThemeContext
│   │   ├── pages/            # Landing, Login, Signup, Dashboard, Marketplace, etc.
│   │   ├── services/         # api.js (Axios + endpoints)
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── backend/                  # Spring Boot app
│   ├── src/main/java/com/devlancer/
│   │   ├── config/           # WebConfig (CORS), GlobalExceptionHandler
│   │   ├── controller/      # Auth, Task, Application, Dashboard, Notification
│   │   ├── dto/              # Request/response DTOs
│   │   ├── entity/           # User, Task, Application, TaskHistory, Notification, enums
│   │   ├── repository/       # JPA repositories
│   │   ├── security/         # JwtUtil, JwtAuthenticationFilter, UserPrincipal, SecurityConfig
│   │   ├── service/          # Auth, Task, Application, Dashboard, Notification, TaskStatusValidator
│   │   └── DevlancerApplication.java
│   ├── src/main/resources/
│   │   └── application.properties
│   └── pom.xml
├── database/
│   ├── schema.sql            # Table definitions
│   └── seed.sql              # Demo data
├── docs/
│   └── API.md                # API documentation
└── README.md
```

---

## Setup and run

### Prerequisites

- **Node.js** 18+ and npm
- **Java** 17+
- **Maven** 3.8+
- **PostgreSQL** 17 (running locally or remote)

### 1. Database setup

1. Start PostgreSQL.
2. Create the database:
   ```sql
   CREATE DATABASE YOUR_DB;
   ```
3. Set datasource values (environment variables recommended):
   - `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/YOUR_DB`
   - `SPRING_DATASOURCE_USERNAME=postgres`
   - `SPRING_DATASOURCE_PASSWORD=YOUR_PASSWORD`

   With `spring.jpa.hibernate.ddl-auto=update`, the backend will create or update tables on startup. A **SeedDataRunner** seeds demo users and data when the database is empty (all demo passwords: **password123**). Optionally you can run `database/schema.sql` and `database/seed.sql` yourself and use `ddl-auto=validate` instead.

### 2. Run backend

```bash
cd backend
mvn spring-boot:run
```

Backend runs at **http://localhost:8080**.

### 3. Run frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:5173**.

### 4. Use the app

- Open **http://localhost:5173** in a browser.
- Use the test credentials below to log in.

---

## Test credentials (seed data)

Password for all demo users: **password123**

| Role        | Email                 | Name            |
|------------|------------------------|-----------------|
| Admin      | admin@devlancer.com    | Admin User      |
| Requester  | alice@company.com      | Alice Requester |
| Requester  | bob@startup.io         | Bob Manager     |
| Requester  | carol@tech.com         | Carol Lead      |
| Contributor| dave@student.com       | Dave Student    |
| Contributor| eve@dev.com            | Eve Developer   |
| Contributor| frank@coder.io         | Frank Coder     |
| Contributor| grace@learner.com      | Grace Learner   |
| Contributor| henry@dev.com          | Henry Dev       |

---

## Task status workflow

State machine (valid transitions):

- **AVAILABLE** → IN_PROGRESS (when an application is accepted)
- **IN_PROGRESS** → SUBMITTED (contributor marks work submitted)
- **SUBMITTED** → COMPLETED (requester marks complete) or AVAILABLE (reopen)
- **COMPLETED** → VERIFIED (admin/system verification)
- **VERIFIED** — terminal

---

## API overview

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`
- **Tasks:** `GET/POST /api/tasks`, `GET /api/tasks/{id}`, `PUT /api/tasks/{id}/status`, `GET /api/tasks/my`, `GET /api/tasks/portfolio/{userId}`
- **Applications:** `POST /api/applications/apply`, `PUT /api/applications/{id}/status`, `GET /api/applications/task/{taskId}`, `GET /api/applications/my`
- **Dashboard:** `GET /api/dashboard/stats`
- **Notifications:** `GET /api/notifications`, `PUT /api/notifications/{id}/read`, `GET /api/notifications/unread-count`

Full request/response details: see **docs/API.md**.

---

## Features implemented

- JWT auth and role-based access (ADMIN, REQUESTER, CONTRIBUTOR)
- Task/internship marketplace with search and filters
- Create task, apply, accept/reject applicants
- Task status state machine with validation
- Dashboard with stats and Recharts
- Portfolio page (completed tasks + skills)
- Notifications (list, mark read, unread count)
- Dark/light theme, glassmorphism-style UI, Framer Motion, loading skeletons, toasts, protected routes, global auth/theme context

---

## License

MIT (or as you prefer).
