<div align="center">

# 🎨 TaskMaster Pro — Frontend

### Modern, Mobile-First React UI with Real-Time Notifications

[![React](https://img.shields.io/badge/React-18.x-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![React Router](https://img.shields.io/badge/React%20Router-6.x-CA4245?style=flat-square&logo=reactrouter&logoColor=white)](https://reactrouter.com/)
[![Vercel](https://img.shields.io/badge/Hosted%20on-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)](https://vercel.com/)

**Live Demo:** [taskmaster-pro-brown.vercel.app](https://taskmaster-pro-brown.vercel.app)

</div>

---

## 📖 Overview

TaskMaster Pro Frontend is a **React 18 + Vite** Single Page Application (SPA) that delivers a premium, mobile-first experience for managing tasks. It features real-time notification alerts with Web Audio API sounds, a month-view calendar, recurring task support, and comprehensive authentication flows.

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| **Authentication UI** | Signup, Login, Forgot Password, Reset Password — split-screen premium design |
| **Show/Hide Password** | Eye-toggle button (reusable `PasswordInput` component) |
| **Dashboard** | Create/Edit/Delete tasks, smart grouping (Overdue/Today/Tomorrow/Upcoming) |
| **Real-Time Alerts** | Continuous gentle ringtone + modal with Dismiss / Snooze 5m |
| **Custom Sounds** | Chime, Bell, Beep, Completion melody — Web Audio API (no audio files) |
| **Calendar View** | Month grid, day-wise task history, selected-date detail panel |
| **Recurrence Support** | Daily, Weekly, Monthly, Custom Days selector |
| **Mobile-First UI** | Hamburger menu, touch-friendly buttons, form-first mobile layout |
| **Optimistic Updates** | Instant UI reflection on task create/update/delete |
| **Axios Interceptors** | Auto JWT attach + 401 auto-logout + redirect |

---

## 📁 Folder Structure

```
frontend/
├── public/
│   └── favicon.svg              # Custom brand icon
├── src/
│   ├── api/
│   │   └── axios.js             # Axios instance + interceptors
│   ├── assets/
│   ├── components/
│   │   ├── AlertModal.jsx       # Continuous alert modal (Dismiss / Snooze)
│   │   ├── Navbar.jsx           # Responsive navbar + hamburger menu
│   │   ├── PasswordInput.jsx    # Show/hide toggle input
│   │   └── TaskCard.jsx         # Task card with Edit/Done/Reopen/Delete
│   ├── context/
│   │   └── AuthContext.jsx      # Global auth state (user, token, login/logout)
│   ├── hooks/
│   │   └── useTaskNotifications.js  # 1s loop + audio unlock + active alerts
│   ├── pages/
│   │   ├── CalendarPage.jsx     # Month calendar + day history
│   │   ├── Dashboard.jsx        # Main task manager
│   │   ├── ForgotPassword.jsx   # Email reset request
│   │   ├── Login.jsx
│   │   ├── ResetPassword.jsx    # New password form
│   │   └── Signup.jsx
│   ├── utils/
│   │   └── playSound.js         # Web Audio API sounds + ringtone
│   ├── App.jsx                  # Router + protected routes
│   ├── index.css                # Tailwind + custom styles
│   └── main.jsx                 # Entry point
├── .env.example
├── index.html
├── package.json
├── vercel.json                  # SPA rewrites + security headers
└── vite.config.js               # Vite + Tailwind v4 plugin
```

---

## 🚀 Local Setup

### Prerequisites
- Node.js 20+
- Running backend API (see `../backend/README.md`)

### 1. Install
```bash
cd frontend
npm install
```

### 2. Environment Variables

**`.env`** (copy from `.env.example`):
```env
VITE_API_URL=http://localhost:5000/api
```

> **⚠️ Important:** `VITE_` prefix zaroori hai taake Vite variable ko browser mein expose kare. `/api` end mein lazmi hai.

### 3. Run
```bash
npm run dev
```

Open → `http://localhost:5173`

### 4. Build
```bash
npm run build       # Production build → dist/
npm run preview     # Preview production build locally
```

---

## 🧩 Components Deep Dive

### `PasswordInput.jsx`
Reusable component with show/hide toggle and accessibility labels.
```jsx
<PasswordInput
  value={password}
  onChange={(e) => setPassword(e.target.value)}
  placeholder="••••••••"
  autoComplete="current-password"
/>
```

### `TaskCard.jsx`
Smart card with:
- Priority badge (color-coded)
- Due date badge (Today / Overdue / Future)
- Completed timestamp badge
- Recurrence indicator (`🔄 Repeats on Mon, Wed, Fri`)
- Reminder indicator (`🔔 15 mins before`)
- Action buttons (Edit / Done / Reopen / Delete)
- **Mobile-friendly:** Buttons always visible on mobile (no hover needed)

### `AlertModal.jsx`
Full-screen modal for active alerts:
- Lists all due/reminder tasks
- **Dismiss** → stops sound, won't re-fire today
- **Snooze 5m** → stops sound, re-fires in 5 minutes
- **Dismiss All** → clears all alerts

### `useTaskNotifications.js`
Custom hook managing:
- 1-second check loop (exact-time accuracy)
- Audio unlock on first user interaction (browser autoplay policy)
- Continuous ringtone until dismiss
- `localStorage` persistence (dismissed date per alert key)

---

## 🎵 Sound System (Zero-Dependency)

All sounds generated via **Web Audio API** — no MP3 files required.

| Sound | Trigger | Behavior |
|-------|---------|----------|
| **Chime** | Due time / Reminder | 2-note gentle chime, 3.5s gap, continuous |
| **Bell** | Due time / Reminder | Triangle wave, warmer |
| **Beep** | Due time / Reminder | Digital double-beep |
| **Complete** | Task done | Rising 3-note melody (A4 → C#5 → E5) |

**Why no MP3 files:**
- Zero bandwidth
- Fully programmatic (change frequency = change sound)
- No external CDN dependency
- Portfolio standout

---

## 🔐 Auth Flow

```
Unauthenticated → /login or /signup
        │
        ▼ (successful auth)
AuthContext sets: user, token → localStorage
        │
        ▼
ProtectedRoute → Dashboard
        │
        ▼ (token expires or 401)
Axios interceptor → auto-logout → /login
```

### Protected Routes
`App.jsx` wraps Dashboard and Calendar in `<ProtectedRoute>`:
```jsx
<ProtectedRoute>
  <Dashboard />
</ProtectedRoute>
```
Direct URL access bina login → auto-redirect to `/login`.

---

## 📱 Mobile-First Design Decisions

| Decision | Reason |
|----------|--------|
| Form-first on mobile (`order-1`) | User pehle naya task add kare |
| Buttons always visible on mobile | Hover doesn't exist on touchscreens |
| Hamburger navbar | Space saving |
| Stacked form fields on mobile | Easy touch targets |
| Compact calendar cells | Fits small screens |
| Scrollable tab bar | Prevents overflow |

---

## ☁️ Deployment (Vercel)

### Steps
1. Push to GitHub
2. Vercel → **New Project** → Import repo
3. **Root Directory:** `frontend` ⚠️ (required for monorepo)
4. **Framework:** Vite (auto-detect)
5. **Environment Variables:**
   ```
   VITE_API_URL=https://taskmaster-pro.hostless.app/api
   ```
6. **Deploy**

### `vercel.json` — Why Required

Contains:
```json
{
  "rewrites": [
    { "source": "/((?!api/.*).*)", "destination": "/index.html" }
  ],
  "headers": [ ... ]
}
```

**Rewrites:** Fixes 404 on direct route access (`/login`, `/calendar`, `/reset-password/xyz`). Vercel ko batata hai ke SPA routing client-side handle hota hai.

**Headers:** Adds security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`) + long-term cache for assets.

---

## 🧪 Testing Checklist

| Test | Expected |
|------|----------|
| Direct URL `/login` | Opens login page (no 404) |
| Refresh on any route | Page reloads correctly |
| Signup new user | Dashboard par redirect |
| Login with wrong password | 401 error message |
| Create task | Task appears instantly (optimistic) |
| Complete task | Success sound + moves to History |
| Reopen task | Moves back to pending |
| Due alert | Modal + continuous ringtone |
| Dismiss alert | Sound stops, no re-fire today |
| Snooze 5m | Re-alerts after 5 minutes |
| Show/hide password | Eye icon toggles visibility |
| Forgot password | Email received with reset link |
| Mobile view | Hamburger menu, stacked form |

---

## 🚨 Troubleshooting

| Error | Cause | Fix |
|-------|-------|-----|
| `404 on /login` (direct URL) | `vercel.json` missing / wrong root | Add `frontend/vercel.json` + Root Directory = `frontend` |
| `CORS blocked` | Backend `CLIENT_URL` mismatch | Set exact Vercel URL in backend env (no trailing slash) |
| `ERR_CONNECTION_REFUSED` | `VITE_API_URL` wrong / backend down | Verify `VITE_API_URL` + check backend `/api/health` |
| `Sound not playing` | Browser autoplay policy | User must click page once before audio plays |
| `No sound on background tab` | Chrome timer throttling | Keep tab active; production → use Notification API + Service Worker |
| `Casing error in VS Code` | Windows case-insensitive FS | Two-step rename (`Dashboard.jsx` → `temp.jsx` → `Dashboard.jsx`) |

---

## 📦 Build Output

```bash
npm run build
```

Generates optimized bundle in `dist/`:
- Code splitting via Vite
- Tailwind CSS purged (only used classes)
- Minified JS/CSS
- Hashed filenames for cache-busting

---

## 📄 License

[MIT](../LICENSE) © 2026 Hafiz Asadullah Khan

---

<div align="center">
  <strong>TaskMaster Pro Frontend</strong>
  <br /><br />
  <strong>By Hafiz Asadullah Khan</strong>
</div>