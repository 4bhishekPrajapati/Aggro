# Aggro — Version 1 (v1.0)

A single-class web app for assignment & lab deadlines and class chat. Built mobile-ready: the Android app (planned) will reuse the same REST API and JWT auth with no backend changes.

**Status:** Version 1 is live.

| | |
|---|---|
| **Web app** | https://web-six-nu-86.vercel.app |
| **API** | `https://<your-render-service>.onrender.com` *(replace with your Render URL)* |
| **Health check** | `/api/v1/health` |

---

## Features (v1.0)

- **Auth:** email/password signup & login, plus Google Sign-In. JWT token returned to the client and sent as `Authorization: Bearer <token>`.
- **One class, two roles:** everyone logs in. `ADMIN_EMAILS` only bootstraps the first admins at signup; after that the database role is the source of truth and admins manage roles in the app.
  - **Members:** view the deadline feed (`assignment` and `lab` cards sorted by due date) and send/read class chat.
  - **Admins:** add, edit, and delete deadlines; delete any chat message; open the **Members** tab to promote/demote other users. Emails listed in `ADMIN_EMAILS` are **permanent admins** and cannot be demoted.
- **Deadlines:** title, optional subject & description, `type` (`assignment` | `lab`), required `dueDate`; filter by type.
- **Done tracking:** each student can tick a task as done (stored per user in `completedBy`; the feed returns only your own `completed` flag).
- **Class chat:** single shared room, last 100 messages loaded, new messages fetched via polling (`GET /api/v1/messages?after=<id>` every 3s), message limit 1000 chars.
- **UI/UX:** simple white UI by default; dark mode toggle in the profile menu; logout confirmation popup.
- **Health endpoint:** `GET /api/v1/health` returns `{ "status": "ok" }` for uptime monitors / keep-alive pings.

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 19, Vite 8 |
| Backend | Node.js, Express 5 |
| Database | MongoDB Atlas + Mongoose 9 (`Aggro` database) |
| Auth | JWT + bcrypt + Google Identity Services (`google-auth-library`) |
| Hosting | Web → Vercel · API → Render (Web Service) · DB → MongoDB Atlas (M0) |

## Repository Structure

```
Aggro/
├── backend/                 # Express REST API
│   ├── src/
│   │   ├── controllers/     # user, post, message logic
│   │   ├── middlewares/     # requireAuth, requireAdmin
│   │   ├── models/          # User, Post, Message
│   │   ├── routes/          # /users, /posts, /messages
│   │   ├── db/              # MongoDB connection
│   │   ├── app.js           # Express app + /health
│   │   ├── index.js         # server start
│   │   └── constants.js     # DB_NAME = "Aggro"
│   ├── .env                 # not committed
│   └── package.json
├── web/                     # React + Vite frontend
│   ├── src/
│   │   ├── components/      # AuthScreen, Deadlines, Chat, Header, ...
│   │   ├── api.js           # fetch wrapper (Bearer token, VITE_API_URL)
│   │   └── ...
│   ├── .env                 # not committed
│   ├── vite.config.js       # local /api proxy → localhost:6000
│   └── package.json
├── start-dev.bat            # starts backend + web locally (Windows)
└── README.md
```

## Run Locally

Requirements: Node.js 20+, npm, a MongoDB Atlas cluster, a Google OAuth Web Client ID.

```bash
# 1. Backend
cd backend
npm install
# create backend/.env (see variables below)
npm run dev          # http://localhost:6000

# 2. Frontend (new terminal)
cd web
npm install
# create web/.env with VITE_GOOGLE_CLIENT_ID
npm run start        # http://localhost:5173
```

Or double-click `start-dev.bat` on Windows to launch both.

### Backend environment variables (`backend/.env`)

| Variable | Example / Purpose |
|---|---|
| `PORT` | `6000` |
| `MONGODB_URI` | Atlas connection string `mongodb+srv://...` |
| `CORS_ORIGIN` | Comma-separated allowed web origins (local: `http://localhost:5173`) |
| `GOOGLE_CLIENT_ID` | Google OAuth Web Client ID |
| `JWT_SECRET` | Long random secret string |
| `JWT_EXPIRES_IN` | `7d` |
| `ADMIN_EMAILS` | Comma-separated emails that get admin role |

### Frontend environment variables (`web/.env`)

| Variable | Purpose |
|---|---|
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth Web Client ID |
| `VITE_API_URL` | Production API base URL, e.g. `https://<service>.onrender.com` (omit for local dev — Vite proxies `/api` to `localhost:6000`) |

## API Reference (v1)

Base URL: `/api/v1` · All responses are JSON `{ success, data }` or `{ success: false, message }`.
Protected routes need `Authorization: Bearer <token>`.

### Health
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/health` | none | `200 { "status": "ok" }` |

### Users
| Method | Path | Auth | Body / Notes |
|---|---|---|---|
| POST | `/users/register` | none | `{ name, email, password }` → `{ user, token }` |
| POST | `/users/login` | none | `{ email, password }` → `{ user, token }` |
| POST | `/users/google` | none | `{ credential }` (Google ID token) → `{ user, token }` |
| GET | `/users/me` | user | Current user |
| GET | `/users` | admin | List all users |
| PATCH | `/users/:id/role` | admin | `{ role: "admin" \| "member" }` (cannot change own role; `ADMIN_EMAILS` users cannot be demoted) |

### Deadlines (Posts)
| Method | Path | Auth | Body / Notes |
|---|---|---|---|
| GET | `/posts` | user | Optional `?type=assignment\|lab`; sorted by `dueDate` |
| POST | `/posts` | admin | `{ type, title, subject?, description?, dueDate }` |
| PATCH | `/posts/:id` | admin | Any subset of fields |
| PATCH | `/posts/:id/done` | user | `{ done: true \| false }` — mark the task done/undone for yourself |
| DELETE | `/posts/:id` | admin | Removes the deadline |

### Chat (Messages)
| Method | Path | Auth | Body / Notes |
|---|---|---|---|
| GET | `/messages` | user | Last 100 messages, oldest first |
| GET | `/messages?after=<id>` | user | Only messages newer than `<id>` (polling) |
| POST | `/messages` | user | `{ text }` (1–1000 chars) |
| DELETE | `/messages/:id` | admin | Removes the message |

## Deployment

### Backend — Render (Web Service)
- Repo: same GitHub repo · **Root Directory:** `backend`
- Build Command: `npm install` · Start Command: `npm start` · Health Check Path: `/api/v1/health`
- Environment variables: `MONGODB_URI`, `GOOGLE_CLIENT_ID`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `ADMIN_EMAILS`, `CORS_ORIGIN` (production Vercel origin). `PORT` is provided by Render.
- MongoDB Atlas → Network Access → `0.0.0.0/0` (Render IPs are dynamic).

### Frontend — Vercel
- Repo: same GitHub repo · **Root Directory:** `web`
- Framework: Vite · Build Command: `npm run build` · Output Directory: `dist`
- Environment variables: `VITE_GOOGLE_CLIENT_ID`, `VITE_API_URL` (Render URL, no trailing slash)
- Redeploy after changing environment variables.

### Integrations
- **Google Cloud Console:** add the Vercel origin (`https://web-six-nu-86.vercel.app`) to the OAuth Web Client's **Authorized JavaScript origins**.
- **Render:** set `CORS_ORIGIN` to the exact Vercel origin (no trailing slash).
- **UptimeRobot:** monitor `https://<service>.onrender.com/api/v1/health` every 5 minutes to keep the free Render service from sleeping (15 min idle spin-down).

## Version History

### v1.0 — Initial Release
- First public deployment of the Aggro web app (Vercel) and REST API (Render + MongoDB Atlas).
- Email/password + Google authentication with JWT; `ADMIN_EMAILS` bootstraps admins at signup.
- In-app **Members** tab: admins promote/demote other users (database role is the source of truth after signup).
- Assignment/lab deadline feed with admin create/edit/delete and type filter.
- Single-room class chat with polling, admin delete, and message limit.
- White-by-default UI, dark mode in profile menu, logout confirmation.
- `/api/v1/health` endpoint + keep-alive setup.
- Android app planned for a future version using the same API.
