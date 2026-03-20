# Blood Sync Pro — Full Stack Application

A complete blood donation management platform connecting donors and hospitals.

## Project Structure

```
blood-sync-pro/
├── backend/          Node.js + Express + MongoDB REST API
├── frontend/         React + TypeScript + Vite SPA
└── README.md
```

---

## Setup & Run

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

---

### Backend

```bash
cd backend
npm install
```

Edit `.env` — the only two values you MUST change:
```
MONGO_URI=mongodb://localhost:27017/bloodsyncpro   # or your Atlas URI
JWT_SECRET=replace_with_any_long_random_string
```

```bash
# Start dev server (port 5000)
npm run dev

# Optional: seed demo data
npm run seed
```

**All backend `.env` variables:**
```
MONGO_URI=mongodb://localhost:27017/bloodsyncpro
JWT_SECRET=your_secret_here
JWT_EXPIRES_IN=7d
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
UPLOAD_DIR=src/uploads
```

---

### Frontend

```bash
cd frontend
npm install
```

`.env` is pre-configured for local dev — no changes needed if backend runs on port 5000:
```
VITE_API_BASE_URL=http://localhost:5000
```

```bash
npm run dev   # starts on http://localhost:5173
```

---

## API Reference

### Auth  `/api/auth`
| Method | Path | Description |
|--------|------|-------------|
| POST | `/signup` | Register — body: `{ name, email, password, role: "donor"\|"hospital" }` |
| POST | `/login` | Login — body: `{ email, password }` → returns `{ token, user }` |
| GET | `/me` | Get current user + profile (requires JWT) |

### Donor  `/api/donor`  *(JWT + donor role)*
| Method | Path | Description |
|--------|------|-------------|
| GET | `/profile` | Fetch donor profile |
| PUT | `/profile` | Update profile |
| POST | `/upload-documents` | Upload `idProof` / `medicalCertificate` (multipart) |
| GET | `/dashboard` | Dashboard stats, recent donations, notifications |
| GET | `/requests` | Blood requests matching donor's blood group |
| POST | `/respond/:requestId` | Respond to a request |
| GET | `/donations` | Full donation history |
| GET | `/certificates` | Certificate URLs |
| GET | `/analytics` | Monthly donation analytics |

### Hospital  `/api/hospital`  *(JWT + hospital role)*
| Method | Path | Description |
|--------|------|-------------|
| GET | `/profile` | Fetch hospital profile |
| PUT | `/profile` | Update profile |
| GET | `/dashboard` | Dashboard stats |
| POST | `/request` | Create blood request |
| GET | `/requests` | List requests (filter: `?status=&bloodGroup=&urgency=`) |
| GET | `/request/:id` | Request detail with matched/responded donors |
| PUT | `/request/:id/status` | Update status |
| GET | `/donors/pending` | Donors awaiting verification |
| PUT | `/donors/:donorId/verify` | Verify/reject donor |
| GET | `/donors/verified` | Verified donors (filter: `?bloodGroup=&city=&availability=`) |
| GET | `/analytics` | Request & donor analytics |

### Notifications  `/api/notifications`  *(any valid JWT)*
| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | All notifications (`?unreadOnly=true`) |
| PUT | `/:id/read` | Mark one as read |
| PUT | `/read-all` | Mark all as read |

---

## Frontend Architecture

```
src/
├── lib/
│   └── apiClient.ts          ← fetch wrapper, JWT injection, 401 handling
├── services/
│   ├── authService.ts        ← /api/auth/*
│   ├── donorService.ts       ← /api/donor/*
│   ├── hospitalService.ts    ← /api/hospital/*
│   └── notificationService.ts ← /api/notifications/*
├── contexts/
│   ├── AuthContext.tsx       ← auth state, login/signup/logout
│   └── NotificationContext.tsx ← live notifications from backend
├── components/
│   ├── RoleRedirect.tsx      ← post-login role-based redirect
│   ├── DonationAnalytics.tsx ← charts from /api/donor/analytics
│   └── EmergencyRequests.tsx ← live requests from /api/donor/requests
└── pages/
    ├── Login.tsx             ← calls backend auth
    ├── Signup.tsx            ← role-aware signup + redirect
    ├── DonorDashboard.tsx    ← /api/donor/dashboard + donations
    ├── Dashboard.tsx         ← /api/hospital/* (requests, donors, analytics)
    ├── Profile.tsx           ← update profile + upload documents
    └── Notifications.tsx     ← live from backend with refresh
```

**Auth token** is stored in `localStorage` as `bsp_token`.  
**Role redirects:** donor → `/donor-dashboard`, hospital → `/dashboard`.

---

## Test Accounts (after running `npm run seed`)

| Role | Email | Password |
|------|-------|----------|
| Donor | donor@test.com | Test@1234 |
| Hospital | hospital@test.com | Test@1234 |

Admin login is localStorage-only (no backend): `admin@bloodsync.com` / `Admin@1234`
