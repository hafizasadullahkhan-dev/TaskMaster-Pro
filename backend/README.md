<div align="center">

# 🛠️ TaskMaster Pro — Backend API

### Secure, Production-Grade REST API for Task Management

[![Node.js](https://img.shields.io/badge/Node.js-20.x-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.x-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![JWT](https://img.shields.io/badge/Auth-JWT-black?style=flat-square&logo=jsonwebtokens&logoColor=white)](https://jwt.io/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker&logoColor=white)](https://www.docker.com/)

**Live API:** [taskmaster-pro.hostless.app/api/health](https://taskmaster-pro.hostless.app/api/health)

</div>

---

## 📖 Overview

TaskMaster Pro Backend is a **Node.js + Express (ESM)** REST API that powers the TaskMaster Pro frontend. It provides JWT authentication, secure password reset via email, full task CRUD, recurring task generation, and enterprise-level security middleware.

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| **JWT Authentication** | Stateless tokens with configurable expiry |
| **Password Reset** | SHA-256 hashed tokens, single-use, 15-min expiry, email delivery |
| **Session Invalidation** | `passwordChangedAt` check — old tokens rejected after reset |
| **Task Recurrence Engine** | Auto-generates next occurrence (daily/weekly/monthly/custom days) |
| **Custom XSS Sanitizer** | Express 5-compatible recursive body/params sanitizer |
| **Rate Limiting** | Per-route limiters (global, forgot-password, reset-password) |
| **Email Delivery** | Nodemailer with Gmail SMTP + premium HTML email templates |
| **Health Endpoint** | `/api/health` for uptime monitoring |
| **Docker Ready** | Multi-stage Alpine build with non-root user + healthcheck |

---

## 📁 Folder Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── db.js                # MongoDB connection
│   │   └── email.js             # Nodemailer transporter
│   ├── controllers/
│   │   ├── authController.js    # Register, Login, Forgot/Reset Password
│   │   └── taskController.js    # Task CRUD + Recurrence logic
│   ├── middleware/
│   │   ├── authMiddleware.js    # JWT protect + passwordChangedAt check
│   │   ├── errorMiddleware.js   # Global error handler
│   │   └── xssSanitizer.js      # Express 5-compatible XSS protection
│   ├── models/
│   │   ├── User.js              # User schema (hashed password + reset tokens)
│   │   └── Task.js              # Task schema (recurrence, reminders, soundType)
│   ├── routes/
│   │   ├── authRoutes.js        # /api/auth/*
│   │   └── taskRoutes.js        # /api/tasks/*
│   └── utils/
│       └── generateToken.js     # JWT signing helper
├── .dockerignore
├── .env.example
├── Dockerfile
├── package.json
├── server.js                    # Entry point
└── README.md
```

---

## 🚀 Local Setup

### Prerequisites
- Node.js 20+
- MongoDB Atlas account (free tier works)
- Gmail account with App Password (for password reset)

### 1. Install
```bash
cd backend
npm install
```

### 2. Environment Variables
Copy `.env.example` → `.env` and fill in:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/taskmaster
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:5173

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_16_char_app_password
SMTP_FROM=your_email@gmail.com
RESET_PASSWORD_EXPIRE_MINUTES=15
```

### 3. Run
```bash
# Development (with nodemon)
npm run dev

# Production
npm start
```

Server starts at `http://localhost:5000`  
Health check: `http://localhost:5000/api/health`

---

## 📡 API Reference

### Base URL
- **Local:** `http://localhost:5000/api`
- **Production:** `https://taskmaster-pro.hostless.app/api`

### Health Check
```http
GET /api/health
```
**Response:**
```json
{
  "status": "success",
  "message": "Task Manager API is running securely.",
  "timestamp": "2026-12-17T08:30:00.000Z"
}
```

---

### 🔐 Authentication Endpoints

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Hafiz Asadullah Khan",
  "email": "hafiz@example.com",
  "password": "secret123"
}
```
**Response (201):**
```json
{
  "_id": "...",
  "name": "Hafiz Asadullah Khan",
  "email": "hafiz@example.com",
  "token": "eyJhbGciOi..."
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "hafiz@example.com",
  "password": "secret123"
}
```
**Response (200):** Same as register  
**Response (401):** `{ "message": "Invalid email or password" }`

#### Forgot Password
```http
POST /api/auth/forgot-password
Content-Type: application/json

{ "email": "hafiz@example.com" }
```
**Response (200):** Generic message (email enumeration prevention)  
**Rate Limit:** 5 requests / 15 min / IP

#### Reset Password
```http
POST /api/auth/reset-password
Content-Type: application/json

{
  "token": "<from email link>",
  "password": "newSecret123"
}
```
**Response (200):** `{ "status": "success", "message": "Password reset successful..." }`  
**Response (400):** `{ "message": "Invalid or expired reset token..." }`  
**Rate Limit:** 10 requests / 15 min / IP

---

### 📋 Task Endpoints (🔒 Protected — Bearer JWT required)

All task endpoints require header:
```
Authorization: Bearer <your_jwt_token>
```

#### List Tasks
```http
GET /api/tasks
```
**Response (200):**
```json
{
  "status": "success",
  "count": 3,
  "data": [
    {
      "_id": "...",
      "title": "Complete portfolio",
      "description": "Add TaskMaster Pro",
      "status": "pending",
      "priority": "high",
      "dueDate": "2026-12-18T10:00:00.000Z",
      "completedAt": null,
      "recurrence": { "type": "custom", "days": [1, 3, 5] },
      "reminder": 15,
      "soundType": "chime",
      "user": "...",
      "createdAt": "...",
      "updatedAt": "..."
    }
  ]
}
```

#### Create Task
```http
POST /api/tasks
Content-Type: application/json

{
  "title": "Client Meeting",
  "description": "Discuss project scope",
  "priority": "high",
  "dueDate": "2026-12-18T14:00:00.000Z",
  "recurrence": { "type": "weekly", "days": [] },
  "reminder": 30,
  "soundType": "bell"
}
```

**Recurrence types:**
- `{ "type": "none", "days": [] }` — no repeat
- `{ "type": "daily", "days": [] }` — every day
- `{ "type": "weekly", "days": [] }` — every 7 days
- `{ "type": "monthly", "days": [] }` — every month
- `{ "type": "custom", "days": [1, 3, 5] }` — specific weekdays (0=Sun … 6=Sat)

#### Update Task
```http
PUT /api/tasks/:id
Content-Type: application/json

{ "status": "completed" }
```
**Behavior:**
- If `status` → `completed`: sets `completedAt`, auto-creates next recurring task (if recurrence ≠ none)
- If `status` → `pending` (reopen): clears `completedAt`
- Only task owner can update (checked via `task.user === req.user.id`)

#### Delete Task
```http
DELETE /api/tasks/:id
```
**Response (200):** `{ "status": "success", "message": "Task removed" }`

---

## 🛡️ Security Deep Dive

| Layer | Implementation |
|-------|----------------|
| **HTTP Headers** | Helmet (HSTS, X-Frame-Options, CSP) |
| **CORS** | Whitelisted origin (`CLIENT_URL` only) |
| **Rate Limiting** | Global 100/15min · Forgot 5/15min · Reset 10/15min |
| **XSS Sanitization** | Custom recursive sanitizer (`xss` lib) — Express 5 safe |
| **HPP Protection** | `hpp` middleware |
| **Payload Limit** | 10kb JSON body |
| **Password Hashing** | bcrypt, 10 salt rounds, pre-save hook |
| **Reset Token Hashing** | SHA-256 hashed before DB storage |
| **Reset Token Expiry** | 15 minutes (configurable) |
| **Reset Token Single-Use** | Cleared after use |
| **Enumeration Prevention** | Generic response for forgot-password |
| **Session Invalidation** | `passwordChangedAt` + JWT `iat` comparison |
| **Input Validation** | express-validator on all auth endpoints |
| **Ownership Check** | Task operations validate `task.user === req.user.id` |

---

## 🐳 Docker

### Build
```bash
docker build -t taskmaster-backend .
```

### Run
```bash
docker run -d \
  --name taskmaster-backend \
  -p 5000:5000 \
  --env-file .env \
  taskmaster-backend
```

### Verify
```bash
curl http://localhost:5000/api/health
```

The image uses:
- **Multi-stage build** — smaller final image
- **Alpine Linux** — minimal footprint
- **Non-root user** (`nodejs:1001`) — security best practice
- **Healthcheck** — automatic container health verification

---

## ☁️ Deployment (Hostless)

1. Push code to GitHub
2. Hostless Dashboard → **Create New App**
3. Connect repository
4. **Build System:** Docker
5. **Dockerfile Path:** `backend/Dockerfile`
6. **Port:** `5000`
7. Add all environment variables from `.env.example`
8. Deploy

**Post-deploy checklist:**
- [ ] `GET /api/health` returns success JSON
- [ ] MongoDB Atlas network access allows Hostless IPs (`0.0.0.0/0` for dynamic IPs)
- [ ] `CLIENT_URL` matches deployed frontend URL exactly (no trailing slash)
- [ ] SMTP App Password works (test Forgot Password flow)

---

## 🧪 Testing

### Manual Test (curl)
```bash
# Health
curl https://taskmaster-pro.hostless.app/api/health

# Register
curl -X POST https://taskmaster-pro.hostless.app/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","password":"secret123"}'

# Login
curl -X POST https://taskmaster-pro.hostless.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"secret123"}'

# List tasks (replace TOKEN)
curl https://taskmaster-pro.hostless.app/api/tasks \
  -H "Authorization: Bearer <TOKEN>"
```

---

## 🚨 Troubleshooting

| Error | Cause | Fix |
|-------|-------|-----|
| `Database Connection Error` | MongoDB IP not whitelisted | Atlas → Network Access → `0.0.0.0/0` |
| `535 BadCredentials` (SMTP) | Wrong Gmail password | Generate Gmail App Password (not account password) |
| `401 Unauthorized` on login | Wrong email or password | Verify credentials; use `/forgot-password` if needed |
| `404 Resource not found` | Backend not started / wrong URL | Check Hostless logs; verify `/api/health` |
| `CORS blocked` | `CLIENT_URL` mismatch | Set exact frontend URL (no trailing slash) in env |

---

## 📄 License

[MIT](../LICENSE) © 2026 Hafiz Asadullah Khan

---

<div align="center">
  <strong>TaskMaster Pro Backend</strong>
  <br /><br />
  <strong>By Hafiz Asadullah Khan</strong>
</div>