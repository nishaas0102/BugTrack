# BugTrack Backend

Express + MongoDB API for BugTrack bug tracking application.

## Setup

```bash
npm install
cp .env.example .env   # then edit values
npm run seed           # optional: load sample data
npm run dev            # start with nodemon
```

## Dev Credentials (seed script only)

| Role      | Email                  | Password      |
|-----------|------------------------|---------------|
| Admin     | admin@bugtrack.com     | password123   |
| Developer | developer@bugtrack.com | password123   |
| Tester    | tester@bugtrack.com    | password123   |

> These are development-only credentials. Change them in production.

## API Overview

| Method | Endpoint | Role |
|--------|----------|------|
| POST   | /api/auth/register | Public |
| POST   | /api/auth/login | Public |
| GET    | /api/auth/me | Any |
| GET    | /api/projects | Any |
| POST   | /api/projects | Admin |
| GET    | /api/projects/:id | Member/Admin |
| PUT    | /api/projects/:id | Admin |
| DELETE | /api/projects/:id | Admin |
| POST   | /api/projects/:id/members | Admin |
| DELETE | /api/projects/:id/members/:userId | Admin |
| GET    | /api/projects/:projectId/bugs | Any |
| POST   | /api/projects/:projectId/bugs | Admin/Tester |
| GET    | /api/bugs/my/assigned | Any |
| GET    | /api/bugs/:id | Any |
| PUT    | /api/bugs/:id | Any (role-limited) |
| DELETE | /api/bugs/:id | Admin |
| GET    | /api/bugs/:bugId/comments | Any |
| POST   | /api/bugs/:bugId/comments | Any |
| GET    | /api/dashboard/stats | Any |
