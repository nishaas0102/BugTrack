# BugTrack 🐞

A full-stack MERN bug tracking and project management application for small software development teams.

![Tech Stack](https://img.shields.io/badge/MERN-Stack-green) ![License](https://img.shields.io/badge/license-MIT-blue)

## Features

- 🔐 JWT Authentication with role-based access control (Admin / Developer / Tester)
- 📁 Project management with team members and GitHub repo links
- 🐛 Full bug lifecycle: Open → In Progress → Resolved → Closed / Reopened
- 💬 Comments on bugs
- 🔍 Search & filter bugs (title, status, priority, assignee)
- 📊 Dashboard with statistics and charts (Recharts)
- 👥 Admin panel for managing projects and members
- 📱 Fully responsive design

## Tech Stack

| Layer    | Technology |
|----------|-----------|
| Frontend | React 18, Vite, React Router, Axios, Recharts |
| Backend  | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth     | JWT, bcryptjs |

## Folder Structure

```
BugTrack/
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── context/       # Auth context
│   │   ├── services/      # API service layer
│   │   ├── layouts/       # Dashboard layout
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
└── backend/
    ├── src/
    │   ├── config/        # Database connection
    │   ├── controllers/   # Route controllers
    │   ├── middleware/    # Auth & error middleware
    │   ├── models/        # Mongoose models
    │   ├── routes/        # Express routes
    │   ├── utils/         # Seed script
    │   └── server.js
    └── package.json
```

## Installation & Setup

### Prerequisites
- Node.js (v18+)
- MongoDB running locally (or a MongoDB Atlas URI)

### 1. Clone & install backend

```bash
cd backend
npm install
cp .env.example .env    # edit MONGO_URI if needed
```

Default `.env`:
```
MONGO_URI=mongodb://localhost:27017/bugtrack
JWT_SECRET=your_super_secret_jwt_key_change_this
PORT=5000
CLIENT_URL=http://localhost:5173
```

### 2. Seed sample data (optional but recommended)

```bash
npm run seed
```

### 3. Start backend

```bash
npm run dev
```
API runs on http://localhost:5000

### 4. Install & start frontend (new terminal)

```bash
cd frontend
npm install
npm run dev
```
App runs on http://localhost:5173

## Sample Development Credentials

> ⚠️ These are **development-only** credentials created by the seed script. Change them in production.

| Role      | Email                  | Password      |
|-----------|------------------------|---------------|
| Admin     | admin@bugtrack.com     | password123   |
| Developer | developer@bugtrack.com | password123   |
| Tester    | tester@bugtrack.com    | password123   |

## User Roles & Permissions

| Action | Admin | Developer | Tester |
|--------|:-----:|:---------:|:------:|
| Create/edit/delete projects | ✅ | ❌ | ❌ |
| Add/remove members | ✅ | ❌ | ❌ |
| Create bugs | ✅ | ❌ | ✅ |
| Assign bugs | ✅ | ❌ | ❌ |
| Move to In Progress / Resolved | ✅ | ✅ | ✅ |
| Close verified bugs | ✅ | ❌ | ✅ |
| Reopen resolved bugs | ✅ | ✅ | ✅ |
| Add comments | ✅ | ✅ | ✅ |

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/me | Get current user |
| GET | /api/projects | List projects |
| POST | /api/projects | Create project (admin) |
| GET/PUT/DELETE | /api/projects/:id | Project operations |
| POST/DELETE | /api/projects/:id/members[/:userId] | Manage members |
| GET/POST | /api/projects/:projectId/bugs | List/create bugs |
| GET | /api/bugs/my/assigned | My assigned bugs |
| GET/PUT/DELETE | /api/bugs/:id | Bug operations |
| GET/POST | /api/bugs/:bugId/comments | Comments |
| GET | /api/dashboard/stats | Dashboard stats |

## Future Improvements (V2 Ideas)

- 📎 File attachments on bugs
- 📧 Email notifications for assignments & mentions
- 🏷️ Labels/tags for bugs
- 📈 Sprint/roadmap planning board (Kanban)
- 🔔 In-app notification center
- 🌙 Dark mode toggle
- 📊 More advanced reporting & export (CSV/PDF)
- 🔗 GitHub webhook integration (auto-create bugs from issues)

## License

MIT

## 🆕 Landing Page

BugTrack now ships with a beautiful marketing landing page at `/` — featuring a hero section with floating bug cards, features grid, 4-step workflow, and CTA. Unauthenticated users see the landing page; authenticated users can jump straight to the dashboard.
