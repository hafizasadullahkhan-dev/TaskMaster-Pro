<div align="center">

# 🚀 TaskMaster Pro

### Production-Grade Full-Stack Task Management Platform

**A modern, secure, and mobile-first SaaS application** with real-time notifications, recurring tasks, password reset via email, calendar history, and enterprise-level security.

[![Node.js](https://img.shields.io/badge/Node.js-20.x-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.x-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Tailwind](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![JWT](https://img.shields.io/badge/Auth-JWT-black?style=flat-square&logo=jsonwebtokens&logoColor=white)](https://jwt.io/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

**Live Demo:** [taskmaster-pro-brown.vercel.app](https://taskmaster-pro-brown.vercel.app)  
**API Health:** [taskmaster-pro.hostless.app/api/health](https://taskmaster-pro.hostless.app/api/health)

</div>

---

## ✨ Features

| Category | Features |
|----------|----------|
| **🔐 Authentication** | JWT auth, bcrypt hashing, show/hide password toggle, password reset via email with SHA-256 hashed tokens, session invalidation on password change |
| **📋 Task Management** | Full CRUD, priorities, status tracking, completion timestamps, task reopening, in-place editing |
| **🔁 Recurring Tasks** | Daily, Weekly, Monthly, and **Custom Days** (Mon/Wed/Fri) — auto-generates next occurrence on completion |
| **🔔 Smart Notifications** | Continuous gentle ringtone alerts (dismiss / snooze 5m), advance reminders (5m–1h), 3 selectable sounds + completion melody |
| **📅 Calendar & History** | Month-view calendar, day-wise task history, completion timestamps |
| **📱 Mobile-First UI** | Fully responsive, touch-friendly controls, hamburger menu, form-first mobile layout |
| **🛡️ Security** | Helmet, CORS whitelist, rate limiting, custom XSS sanitizer, HPP, payload limits, express-validator |
| **⚡ Real-Time UX** | Optimistic updates, smart grouping (Overdue/Today/Tomorrow/Upcoming), Web Audio API sounds |

---

## 📸 Screenshots
<img width="1281" height="781" alt="Screenshot 2026-12-18 081127" src="https://github.com/user-attachments/assets/f607db15-3469-42ff-a640-be24e40ec20d" />

### 🔐 Authentication

| Login | Signup |
|-------|--------|
| ![Login](screenshots/login.png) | ![Signup](screenshots/signup.png) |
| *Split-screen login with show/hide password toggle* | *Create account with inline validation* |

### 📊 Dashboard

| Desktop View | Mobile View |
|--------------|-------------|
| ![Dashboard Desktop](screenshots/dashboard-desktop.png) | ![Dashboard Mobile](screenshots/dashboard-mobile.png) |
| *Task form + smart grouped task list* | *Form-first mobile layout with touch-friendly controls* |

### ✏️ Task Management

| Create Task | Edit Task |
|-------------|-----------|
| ![Create Task](screenshots/create-task.png) | ![Edit Task](screenshots/edit-task.png) |
| *Recurrence, reminder, sound selector, date-time picker* | *In-place editing with indigo highlight* |

### 🔔 Smart Notifications

| Alert Modal (Due) | Alert with Snooze |
|-------------------|-------------------|
| ![Alert Modal](screenshots/alert-modal.png) | ![Alert Snooze](screenshots/alert-snooze.png) |
| *Continuous gentle ringtone + dismiss button* | *Dismiss or snooze 5 minutes* |

### 📅 Calendar & History

| Month Calendar | Day History |
|----------------|-------------|
| ![Calendar](screenshots/calendar.png) | ![Day History](screenshots/calendar-history.png) |
| *Month view with task dots* | *Selected date task history* |

### 🔐 Password Reset Flow

| Forgot Password | Reset Password |
|-----------------|----------------|
| ![Forgot Password](screenshots/forgot-password.png) | ![Reset Password](screenshots/reset-password.png) |
| *Email reset request* | *New password with confirm + show/hide toggle* |

> **💡 Note:** Screenshots are located in `screenshots/` folder at the project root. To add your own, save images with the matching filenames or update the paths above.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                       FRONTEND (Vercel)                     │
│  React 18 · Vite 5 · Tailwind v4 · Context API · Axios      │
│  ┌───────────────┬───────────────┬───────────────────────┐  │
│  │ AuthContext   │ useTaskNotif. │ Web Audio Sound Eng.  │  │
│  │ (JWT state)   │ (1s loop)     │ (Chime/Bell/Beep/Ring)│  │
│  └───────────────┴───────────────┴───────────────────────┘  │
└────────────────────────────┬────────────────────────────────┘
                             │ HTTPS · JSON · Bearer JWT
┌────────────────────────────▼────────────────────────────────┐
│                    BACKEND (Hostless)                       │
│  Node.js 20 (ESM) · Express 4 · Mongoose · Nodemailer       │
│  ┌────────────┬────────────┬─────────────┬───────────────┐  │
│  │ Controllers│ Middleware │ Validators  │ Rate Limiters │  │
│  └────────────┴────────────┴─────────────┴───────────────┘  │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────┐
│                   MongoDB Atlas (Cloud)                     │
│  Collections: users · tasks                                 │
│  Hashed passwords · Hashed reset tokens · Indexed queries   │
└─────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

### Backend
- **Runtime:** Node.js 20 (ESM)
- **Framework:** Express 4
- **Database:** MongoDB Atlas + Mongoose
- **Auth:** JWT + bcryptjs
- **Validation:** express-validator
- **Email:** Nodemailer (Gmail SMTP / App Password)
- **Security:** helmet · cors · express-rate-limit · hpp · custom XSS sanitizer

### Frontend
- **Framework:** React 18 + Vite 5
- **Styling:** Tailwind CSS v4
- **State:** Context API
- **Routing:** React Router v6
- **HTTP:** Axios (interceptors for auto-token & 401 handling)
- **Audio:** Web Audio API (zero-dependency)
- **Font:** Plus Jakarta Sans

### DevOps
- **Containers:** Docker + docker-compose
- **Frontend Hosting:** Vercel
- **Backend Hosting:** Hostless
- **Database:** MongoDB Atlas

---

## 📁 Project Structure

```
TaskMaster Pro/
│
├── backend/
│   ├── src/
│   │   ├── config/          # db.js · email.js
│   │   ├── controllers/     # authController.js · taskController.js
│   │   ├── middleware/      # authMiddleware · errorMiddleware · xssSanitizer
│   │   ├── models/          # User.js · Task.js
│   │   ├── routes/          # authRoutes.js · taskRoutes.js
│   │   └── utils/           # generateToken.js
│   ├── .dockerignore
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/              # favicon.svg
│   ├── src/
│   │   ├── api/             # axios.js (interceptors)
│   │   ├── components/      # AlertModal · Navbar · PasswordInput · TaskCard
│   │   ├── context/         # AuthContext.jsx
│   │   ├── hooks/           # useTaskNotifications.js
│   │   ├── pages/           # Login · Signup · ForgotPassword · ResetPassword · Dashboard · CalendarPage
│   │   ├── utils/           # playSound.js
│   │   ├── App.jsx · index.css · main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
│
├── screenshots/             # README screenshots
├── .gitignore
├── LICENSE
├── README.md
└── docker-compose.yml
```

---

## 🚀 Quick Start (Local)

### Prerequisites
- Node.js 20+
- MongoDB Atlas account
- Gmail account with App Password

### 1. Clone & Install
```bash
git clone https://github.com/hafizasadullahkhan-dev/TaskMaster-Pro.git
cd TaskMaster-Pro

# Backend
cd backend && npm install

# Frontend (new terminal)
cd frontend && npm install
```

### 2. Environment Variables

**`backend/.env`**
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

**`frontend/.env`**
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Run
```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

- Frontend → `http://localhost:5173`
- Backend → `http://localhost:5000/api/health`

---

## 🐳 Docker

```bash
# Build & run backend
docker build -t taskmaster-backend ./backend
docker run -d --name taskmaster-backend -p 5000:5000 --env-file ./backend/.env taskmaster-backend

# Or use docker-compose
docker-compose up -d --build
```

---

## 🛡️ Security Features

| Layer | Protection |
|-------|------------|
| **HTTP Headers** | Helmet — HSTS, X-Frame-Options, CSP, X-Content-Type-Options |
| **CORS** | Whitelisted `CLIENT_URL` only |
| **Rate Limiting** | Global 100/15m · Forgot password 5/15m · Reset 10/15m |
| **XSS Protection** | Custom recursive sanitizer |
| **HPP** | HTTP parameter pollution protection |
| **Payload Limit** | 10kb max body — DoS prevention |
| **Password Storage** | bcrypt (10 rounds) |
| **Reset Tokens** | 256-bit random → SHA-256 hashed → single-use → 15 min expiry |
| **Enumeration Prevention** | Generic response on forgot-password |
| **Session Invalidation** | `passwordChangedAt` check rejects old JWTs |
| **Input Validation** | express-validator on all endpoints |

---

## 📡 API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Create account |
| `POST` | `/api/auth/login` | Sign in → JWT |
| `POST` | `/api/auth/forgot-password` | Request reset link |
| `POST` | `/api/auth/reset-password` | Reset with token |
| `GET` | `/api/tasks` | List tasks (auth required) |
| `POST` | `/api/tasks` | Create task |
| `PUT` | `/api/tasks/:id` | Update task |
| `DELETE` | `/api/tasks/:id` | Delete task |
| `GET` | `/api/health` | Health check |

Full API documentation → see [backend/README.md](backend/README.md)

---

## ☁️ Deployment

### Frontend → Vercel
- **Root Directory:** `frontend`
- **Framework:** Vite
- **Env:** `VITE_API_URL=https://taskmaster-pro.hostless.app/api`

### Backend → Hostless
- **Build System:** Docker
- **Dockerfile:** `backend/Dockerfile`
- **Env:** All variables from `backend/.env.example`
- **PORT:** `5000`

### MongoDB Atlas
- Whitelist `0.0.0.0/0` (or specific IPs in production)
- Strong database user password

---

## 📸 Live Demo Flow

1. **Signup** → Create account with email
2. **Dashboard** → Add task with due date, priority, reminder, recurrence
3. **Alerts** → Due time par gentle continuous ringtone + modal (dismiss/snooze)
4. **Complete** → 3-note success melody
5. **Calendar** → Month view with day-wise task history
6. **Forgot Password** → Receive email → Reset with secure token

---

## 🤝 Contributing

Pull requests are welcome. For major changes, open an issue first to discuss.

---

## 📄 License

[MIT](LICENSE) © 2026 Hafiz Asadullah Khan

---

## 👨‍💻 Author

**Hafiz Asadullah Khan**  
Full-Stack Developer · MERN Specialist · Security-First

- GitHub: [@hafizasadullahkhan-dev](https://github.com/hafizasadullahkhan-dev)
- LinkedIn: [hafizasadullahkhan](https://www.linkedin.com/in/hafiz-asadullah-khan-dev-302052455/)
- Portfolio: [hafizasadullahkhan.dev](https://hafizasadullahkhan.dev)

---

<div align="center">
  <sub>Built with ❤️ for production-ready, secure web applications</sub>
  <br /><br />
  <strong>By Hafiz Asadullah Khan</strong>
</div>
