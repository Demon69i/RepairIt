# RepairIt — Local Repair & Home Service Booking Platform

A full-stack web app connecting customers with verified local technicians (electricians, plumbers, AC service, carpenters, painters, appliance repair). Built with **React (Vite)**, **Node.js/Express**, and a **JSON file** as the database — no external database server required.

## Features

- Role-based accounts: **Customer**, **Technician**, **Admin**
- JWT authentication (register/login)
- Technician verification workflow (admin approves new technicians)
- Service category browsing
- Booking creation with date/time slot, address, and problem description
- Optional preferred-technician selection, or open request any verified technician can accept
- Live booking status lifecycle: `Requested → Accepted → In Progress → Completed` (or `Cancelled`)
- Rating & review system after a completed job (auto-updates technician's average rating)
- Admin panel: verify technicians, view/remove users, view all bookings

## Project structure

```
RepairIt/
├── backend/
│   ├── data/            ← JSON "database" files (users, services, bookings, reviews)
│   ├── middleware/       ← JWT auth middleware
│   ├── routes/           ← auth, users, services, bookings, reviews
│   ├── utils/db.js       ← safe JSON read/write helper
│   ├── server.js
│   ├── .env
│   └── package.json
└── frontend/
    ├── src/
    │   ├── pages/         ← Home, Login, Register, Services, BookService,
    │   │                     CustomerDashboard, TechnicianDashboard, AdminPanel
    │   ├── components/    ← Navbar, BookingTicket, ReviewModal, ProtectedRoute
    │   ├── context/        ← AuthContext (global user state)
    │   ├── api.js          ← axios instance with JWT interceptor
    │   └── App.jsx
    ├── vite.config.js      ← dev proxy: /api → http://localhost:5000
    └── package.json
```

## Setup & run

### 1. Backend

```bash
cd backend
npm install
npm start        # or: npm run dev  (with nodemon auto-restart)
```

Backend runs at **http://localhost:5000**. A JWT secret and port are already set in `backend/.env` — change `JWT_SECRET` before any real deployment.

### 2. Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:5173** and proxies all `/api/*` calls to the backend automatically (see `vite.config.js`).

### 3. Log in

A seeded admin account is ready to use:

<<<<<<< HEAD
- **Email:** `admin@gmail.com`
=======
- **Email:** `admin@repairit.com`
>>>>>>> 240b436ea9a0e972798b792f60f0cc163a93f1e0
- **Password:** `admin123`

Or register as a new **customer** or **technician** from the app.

## How the JSON "database" works

`backend/data/*.json` holds all app data as plain JSON arrays. `backend/utils/db.js` provides `readData`, `writeData`, and a queued `updateData` helper so concurrent requests don't corrupt the files (writes go to a temp file, then atomically replace the original). This is fine for a lab/demo project; swap it for MongoDB/MySQL later without touching route logic much, since all persistence goes through `utils/db.js`.

## Notes for your report / viva

- **Backend:** Express, REST API, JWT auth, bcrypt password hashing, role-based middleware (`authenticate`, `authorize`)
- **Frontend:** React 18, React Router v6, Context API for auth state, Axios with request interceptor for auto-attaching JWT
- **Data flow:** Customer creates booking → appears as an open request to matching technicians → technician accepts → status progresses → customer reviews after completion → technician's rating recalculates automatically
- Passwords are hashed with bcrypt before being stored; never stored in plain text.
