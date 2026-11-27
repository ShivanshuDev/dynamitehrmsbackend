# Wear Dynamite HRMS — Enterprise Backend

Enterprise-grade backend for the **Wear Dynamite Human Resource Management System**, architected with **Polyglot Persistence** across **PostgreSQL (Relational SQL)**, **MongoDB (NoSQL Document Store)**, and **Redis (In-Memory Ephemeral Cache)**.

---

## 1. System Architecture

```text
                                  Wear Dynamite Next.js Frontend
                                               │
                                               ▼
                               Express.js / TypeScript REST API
                                               │
               ┌───────────────────────────────┼───────────────────────────────┐
               ▼                               ▼                               ▼
       PostgreSQL (Prisma)            MongoDB (Mongoose)                Redis (ioredis)
   • Employees & Hierarchy         • Immutable Audit Trails         • Session Revocation
   • Departments & Budgets         • Document Vault Metadata        • Live Shift Stopwatch
   • Leave Approvals (ACID)        • Company Bulletins Feed         • API Rate Limiter
   • Payroll & Salary Slips        • Flexible Custom Fields         • 5-min Dashboard Cache
```

---

## 2. Quick Start

### Prerequisites
- Node.js v20+
- Optional: PostgreSQL, MongoDB, Redis running locally (the backend includes resilient in-memory fallbacks so it runs cleanly even before local databases are provisioned).

### Installation
```bash
# Install dependencies
npm install

# Generate Prisma Client
npm run prisma:generate

# Start in development mode with hot-reloading
npm run dev
```

The server will start at:
- **API Root**: `http://localhost:5000/api/v1`
- **Health Check**: `http://localhost:5000/api/health`

### Build for Production
```bash
npm run build
npm run start
```

---

## 3. Database Management & Seeding

```bash
# Push schema changes to your PostgreSQL database
npm run prisma:push

# Populate database with initial Wear Dynamite seed data
npm run seed
```

---

## 4. API Endpoints Reference

### Authentication (`/api/v1/auth`)
- `POST /login` — Login with email/password; returns JWT access and refresh tokens.
- `POST /logout` — Blacklists active token in Redis.
- `POST /forgot-password` — Generates 6-digit OTP stored in Redis.
- `POST /verify-otp` — Verifies OTP against Redis.
- `POST /reset-password` — Resets password with bcrypt hash.
- `GET  /me` — Returns authenticated user profile.

### Employees (`/api/v1/employee`)
- `GET    /` — Directory table with pagination, search, status, and department filters.
- `GET    /:id` — 360° employee profile with attendance, payroll, and balances.
- `POST   /` — Onboard new employee (Admin / HR Manager).
- `PUT    /:id` — Update employee profile.
- `DELETE /:id` — Archive employee record.
- `POST   /bulk-delete` — Batch archive multiple employees.

### Departments (`/api/v1/department`)
- `GET    /` — List all organizational units with live member headcount.
- `GET    /:id` — Get department details.
- `POST   /` — Create new department.
- `PUT    /:id` — Update department budget / head.
- `DELETE /:id` — Disband department (enforces safeguard: blocks if members are assigned).

### Attendance (`/api/v1/attendance`)
- `GET  /logs` — Today's attendance ledger.
- `GET  /stats` — Present rate, late count, average working hours.
- `GET  /active` — Active shift stopwatch duration from Redis.
- `POST /punch-in` — Check in and start shift timer in Redis.
- `POST /punch-out` — Check out and record total duration in PostgreSQL.

### Leave Management (`/api/v1/leave`)
- `GET  /balances` — Paid, Sick, Casual, Maternity leave balances.
- `GET  /requests` — Manager approval queue.
- `POST /apply` — Submit leave request with calculated duration.
- `POST /:id/approve` — Approve request and atomically decrement leave balance in PostgreSQL.
- `POST /:id/reject` — Reject request with manager comments.

### Payroll (`/api/v1/payroll`)
- `GET  /summary` — Executive payroll overview (disbursed, gross, deductions).
- `GET  /slips` — Salary slips ledger.
- `GET  /slips/:id` — Official printable payslip data.
- `POST /generate` — Monthly batch payroll generation across all active employees.

### Reports & Analytics (`/api/v1/reports`)
- `GET /metrics` — KPI metrics cached in Redis.
- `GET /data` — Raw datasets for client-side CSV / PDF export.

### Settings & Audit (`/api/v1/settings`)
- `GET /company` — Corporate entity and legal profile.
- `GET /security` — 2FA and session security controls.
- `GET /audit-logs` — Immutable audit trail queried from MongoDB.
- `GET /announcements` — Company bulletins from MongoDB.
- `GET /documents/:employeeId` — Document vault metadata from MongoDB.
