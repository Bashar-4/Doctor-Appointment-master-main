# MediConnect — Online doctor appointments

**A full-stack web app where patients book visits, doctors manage schedules and prescriptions, and admins oversee the system — all in one place.**

---

## In plain English: what is this?

This project is like a **small clinic website**:

- **Patients** can browse doctors, book a time that works for them, pay attention to confirmations, track an appointment with a **tracking ID**, and see prescriptions and invoices in their own area.
- **Doctors** can see who booked them, manage their **available hours**, write **prescriptions**, and keep their **profile** up to date.
- **Admins** get an overview: doctors, patients, appointments, reviews, and more (including optional **read-only “demo” admin** accounts for safe showcases).

You do **not** need to be a developer to **use** the live site. The instructions below are for people who want to **run or customize** the project on their computer.

---

## What you get (features)

| For… | What they can do |
|------|------------------|
| **Visitors** | Home, about, services, blog, contact, search and filter doctors, book appointments. |
| **Patients** | Sign up / sign in, dashboard, favourites, appointments, invoices, prescriptions, **track appointment** with ID. |
| **Doctors** | Sign up (with email verification), dashboard, appointments, patients, schedule, prescriptions, reviews, blogs, invoices, profile settings. |
| **Admins** | Separate admin area: dashboard stats, manage appointments, doctors, patients, specialties, reviews, transactions. **Demo admins** (`isDemo` in database) can view everything but **cannot** change data (enforced by the API). |

**Other useful pieces**

- Email-related flows (e.g. resets, notifications) when you configure Gmail app password.
- **Cloudinary** for profile and content images.
- Modern UI (React + Ant Design) and a structured API (Node + Express + TypeScript + Prisma).

---

## Tech stack (short)

| Layer | Tools |
|-------|--------|
| **Website (frontend)** | React, Redux Toolkit, Ant Design, React Router, Axios |
| **API (backend)** | Node.js, Express, TypeScript |
| **Database** | **PostgreSQL** (this project is set up to use **[Supabase](https://supabase.com/)** — hosted Postgres with a friendly dashboard) |
| **ORM** | Prisma |

---

## Before you start (what to install)

1. **[Node.js](https://nodejs.org/)** (LTS version is best) — includes `npm`.
2. A **Supabase** account (free tier is fine) **or** any other PostgreSQL database.
3. Optional but recommended for full features: **Google** account (app password for mail), **Cloudinary** account (images).

You do **not** have to install Prisma or TypeScript globally — the steps below use `npx`.

---

## Project layout

```
MediConnect/                 ← React app (run from here with npm start)
├── api/                     ← Backend API (Express + Prisma)
│   ├── .env.example         ← Copy to .env and fill in
│   └── prisma/
│       └── schema.prisma    ← Database models
├── .env                     ← Frontend: API URL (see below)
└── project_setup.txt        ← Short checklist
```

---

## Setup guide (step by step)

### 1. Open the project folder

```bash
cd MediConnect
```

### 2. Create the database on Supabase

1. Go to [supabase.com](https://supabase.com/) and sign in.
2. **New project** → choose organization, name, region, and a strong database password.
3. Wait until the project is ready.
4. Open **Project Settings** → **Database**.
5. Under **Connection string**, choose **URI** (PostgreSQL).
6. Copy the string. Replace `[YOUR-PASSWORD]` with the password you set for the project.
7. For Prisma, use a connection string that works from your machine. 

> **Tip:** Keep this URL secret — it is the key to your database.

### 3. Configure the backend (`api/.env`)

```bash
cd api
cp .env.example .env   # On Windows: copy .env.example .env
```

Edit **`api/.env`** and set at least:

| Variable | What to put |
|----------|-------------|
| `DATABASE_URL` | Your Supabase PostgreSQL URI. |
| `PORT` | e.g. `5050`. |
| `JWT_SCRET` / `JWT_EXPIRED_IN` | Strong secret and expiry. |
| `BACKEND_LOCAL_URL` | Often `http://localhost:5050/api/v1/auth/` for local dev. |
| `BACKEND_LIVE_URL` | Your deployed API URL. |
| `EMAIL_PASS` | Gmail [App Password]. |
| `GMAIL_APP_EMAIL` / `ADMIN_EMAIL` | Addresses used by the app for sending mail. |
| `CLOUND_NAME`, `API_KEY`, `API_SECRET` | From [Cloudinary] dashboard. |

Install dependencies and sync the database schema:

```bash
npm install
npx prisma generate
npx prisma db push
```

Start the API:

```bash
npm run dev
```

### 4. Configure the frontend (root `.env`)

In the **project root**, create or edit **`.env`**:

```env
REACT_APP_API_BASE_URL=http://localhost:5050
```

Install and run the website:

```bash
cd ..          # back to MediConnect root
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000).

---

## Author & contact

**Bashar Alam**

---

## License & thanks

Made by Bashar Alam.
