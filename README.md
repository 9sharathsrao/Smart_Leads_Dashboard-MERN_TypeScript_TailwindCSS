# GigFlow — Smart Leads Dashboard

A full-stack Lead Management Dashboard built with the MERN stack and TypeScript.

![GigFlow](https://img.shields.io/badge/Stack-MERN-brightgreen) ![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue) ![License](https://img.shields.io/badge/License-MIT-yellow)

---

## Features

### Authentication
- JWT-based login & registration
- Password hashing with bcrypt (12 salt rounds)
- Protected routes with auth middleware
- Token stored in localStorage, auto-attached via Axios interceptor
- Auto-logout on 401 responses

### Lead Management (CRUD)
- Create, read, update, delete leads
- Lead fields: Name, Email, Status, Source, Notes, AssignedTo, CreatedBy
- View single lead detail modal
- Role-scoped data: Sales users only see their own leads

### Advanced Filtering & Search
- **Debounced search** (400ms) by name or email
- Filter by Status: `New | Contacted | Qualified | Lost`
- Filter by Source: `Website | Instagram | Referral`
- Sort by: `Latest | Oldest`
- All filters **compose together** — e.g. Status=Qualified + Source=Instagram + Search="Rahul"
- Reset all filters in one click

### Pagination
- Backend pagination with `skip` + `limit`
- 10 records per page (configurable)
- API returns full metadata: `total`, `page`, `limit`, `totalPages`, `hasNextPage`, `hasPrevPage`
- Smart page number display with ellipsis for large sets

### Role-Based Access Control (RBAC)
| Feature | Admin | Sales |
|---|---|---|
| View all leads | ✅ | ❌ (own only) |
| Create lead | ✅ | ✅ |
| Edit any lead | ✅ | ✅ (own only) |
| Delete any lead | ✅ | ✅ (own only) |
| Assign leads to users | ✅ | ❌ |
| View all users | ✅ | ❌ |
| Export CSV (all leads) | ✅ | ✅ (own only) |

### CSV Export
- Exports currently filtered leads as a `.csv` file
- Respects active status/source/search filters
- Filename includes export date

### Dark Mode
- System preference auto-detection
- Persisted in localStorage
- Toggle via navbar button

### UI/UX
- Responsive design (mobile → desktop)
- Loading skeletons and spinners
- Empty state illustrations
- Toast notifications for all actions
- Form validation with inline error messages
- Confirmation dialog for destructive actions

---

## Tech Stack

### Backend
| Tech | Purpose |
|---|---|
| Node.js + Express | HTTP server & routing |
| TypeScript (strict) | Type safety |
| MongoDB + Mongoose | Database & ODM |
| JWT (jsonwebtoken) | Authentication tokens |
| bcryptjs | Password hashing |
| express-validator | Request validation |
| morgan | HTTP request logging |

### Frontend
| Tech | Purpose |
|---|---|
| React 18 | UI library |
| TypeScript (strict) | Type safety |
| Vite | Build tool & dev server |
| TailwindCSS | Utility-first styling |
| React Router v6 | Client-side routing |
| Axios | HTTP client with interceptors |
| react-hot-toast | Toast notifications |
| lucide-react | Icon library |

### DevOps
| Tech | Purpose |
|---|---|
| Docker | Containerisation |
| Docker Compose | Multi-service orchestration |
| Nginx | Frontend static serving + API proxy |

---

## Project Structure

```
gigflow/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.ts          # MongoDB connection
│   │   ├── controllers/
│   │   │   ├── authController.ts    # register, login, getMe, getUsers
│   │   │   └── leadController.ts    # CRUD, stats, CSV export
│   │   ├── middleware/
│   │   │   ├── auth.ts              # authenticate + authorize
│   │   │   ├── errorHandler.ts      # centralised error handling
│   │   │   └── validation.ts        # express-validator rules
│   │   ├── models/
│   │   │   ├── User.ts              # Mongoose user schema
│   │   │   └── Lead.ts              # Mongoose lead schema
│   │   ├── routes/
│   │   │   ├── authRoutes.ts
│   │   │   └── leadRoutes.ts
│   │   ├── types/
│   │   │   └── index.ts             # Shared TypeScript interfaces
│   │   ├── utils/
│   │   │   ├── jwt.ts               # Token generation & verification
│   │   │   └── csv.ts               # CSV conversion utility
│   │   └── index.ts                 # Express app entry point
│   ├── Dockerfile
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── client.ts            # Axios instance with interceptors
│   │   │   ├── auth.ts              # Auth API calls
│   │   │   └── leads.ts             # Leads API calls
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   │   └── ProtectedRoute.tsx
│   │   │   ├── dashboard/
│   │   │   │   ├── Navbar.tsx
│   │   │   │   └── StatsCards.tsx
│   │   │   ├── leads/
│   │   │   │   ├── LeadForm.tsx
│   │   │   │   ├── LeadFilters.tsx
│   │   │   │   ├── LeadTable.tsx
│   │   │   │   ├── LeadDetail.tsx
│   │   │   │   └── Pagination.tsx
│   │   │   └── ui/
│   │   │       └── index.tsx        # Spinner, Badge, Modal, Input, etc.
│   │   ├── context/
│   │   │   ├── AuthContext.tsx      # Auth state + login/logout
│   │   │   └── ThemeContext.tsx     # Dark/light mode
│   │   ├── hooks/
│   │   │   ├── useDebounce.ts       # Debounce hook (400ms)
│   │   │   └── useLeads.ts          # Leads fetch + state hook
│   │   ├── pages/
│   │   │   ├── AuthPages.tsx        # Login + Register pages
│   │   │   └── DashboardPage.tsx    # Main dashboard
│   │   ├── types/
│   │   │   └── index.ts             # TypeScript interfaces
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- npm or yarn
- Docker & Docker Compose (optional)

---

### Option A — Local Development (Recommended for dev)

#### 1. Clone & configure

```bash
git clone <your-repo-url>
cd gigflow
```

#### 2. Backend setup

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/gigflow
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

```bash
npm install
npm run dev
```

Backend runs at **http://localhost:5000**

#### 3. Frontend setup

Open a new terminal:

```bash
cd frontend
cp .env.example .env
```

`.env` contents:
```env
VITE_API_URL=http://localhost:5000/api
```

```bash
npm install
npm run dev
```

Frontend runs at **http://localhost:5173**

---

### Option B — Docker Compose (Full stack, one command)

```bash
# From the gigflow/ root directory
cp .env.example .env
# Edit .env and set a strong JWT_SECRET

docker-compose up --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost |
| Backend API | http://localhost:5000 |
| MongoDB | localhost:27017 |

To stop:
```bash
docker-compose down
# To also remove volumes (wipe DB):
docker-compose down -v
```

---

## API Documentation

Base URL: `http://localhost:5000/api`

All protected routes require:
```
Authorization: Bearer <token>
```

---

### Auth Endpoints

#### POST /auth/register
Register a new user.

**Body:**
```json
{
  "name": "Rahul Sharma",
  "email": "rahul@example.com",
  "password": "password123",
  "role": "sales"  // "admin" | "sales" (optional, default: "sales")
}
```

**Response 201:**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "token": "<jwt>",
    "user": { "id": "...", "name": "Rahul Sharma", "email": "...", "role": "sales" }
  }
}
```

---

#### POST /auth/login
Login with credentials.

**Body:**
```json
{ "email": "rahul@example.com", "password": "password123" }
```

**Response 200:** Same shape as register.

---

#### GET /auth/me
Get current authenticated user. 🔒 Protected.

**Response 200:**
```json
{
  "success": true,
  "data": { "user": { "id": "...", "name": "...", "email": "...", "role": "..." } }
}
```

---

#### GET /auth/users
Get all users. 🔒 Admin only.

**Response 200:**
```json
{ "success": true, "data": { "users": [...] } }
```

---

### Leads Endpoints

All leads endpoints require authentication (`Authorization: Bearer <token>`).

---

#### GET /leads
Get paginated leads with filters.

**Query Parameters:**
| Param | Type | Description |
|---|---|---|
| `page` | number | Page number (default: 1) |
| `limit` | number | Records per page (default: 10, max: 100) |
| `status` | string | `New \| Contacted \| Qualified \| Lost` |
| `source` | string | `Website \| Instagram \| Referral` |
| `search` | string | Search in name or email |
| `sortBy` | string | `latest \| oldest` |

**Example:**
```
GET /leads?status=Qualified&source=Instagram&search=Rahul&page=1&limit=10&sortBy=latest
```

**Response 200:**
```json
{
  "success": true,
  "data": { "leads": [...] },
  "meta": {
    "total": 42,
    "page": 1,
    "limit": 10,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

---

#### GET /leads/stats
Get lead counts grouped by status and source. 🔒 Protected.

**Response 200:**
```json
{
  "success": true,
  "data": {
    "total": 42,
    "statusStats": [
      { "_id": "New", "count": 10 },
      { "_id": "Qualified", "count": 15 }
    ],
    "sourceStats": [
      { "_id": "Website", "count": 20 },
      { "_id": "Instagram", "count": 12 }
    ]
  }
}
```

---

#### GET /leads/export/csv
Export leads as CSV file. Supports same filters as GET /leads (except pagination). 🔒 Protected.

**Response:** `text/csv` file download.

---

#### GET /leads/:id
Get a single lead by ID. 🔒 Protected.

---

#### POST /leads
Create a new lead. 🔒 Protected.

**Body:**
```json
{
  "name": "Priya Patel",
  "email": "priya@example.com",
  "status": "New",
  "source": "Instagram",
  "notes": "Interested in enterprise plan",
  "assignedTo": "<userId>"  // optional, admin only
}
```

**Response 201:**
```json
{ "success": true, "message": "Lead created successfully", "data": { "lead": {...} } }
```

---

#### PUT /leads/:id
Update a lead. 🔒 Protected. Sales users can only update their own leads.

**Body:** Any subset of lead fields.

---

#### DELETE /leads/:id
Delete a lead. 🔒 Protected. Sales users can only delete their own leads.

**Response 200:**
```json
{ "success": true, "message": "Lead deleted successfully" }
```

---

### Error Responses

All errors follow this format:
```json
{
  "success": false,
  "error": "Human-readable error message"
}
```

| Status | Meaning |
|---|---|
| 400 | Validation error |
| 401 | Unauthenticated |
| 403 | Forbidden (wrong role) |
| 404 | Resource not found |
| 409 | Conflict (duplicate email) |
| 500 | Internal server error |

---

## Environment Variables

### Backend (`backend/.env`)
| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `5000` | Server port |
| `MONGODB_URI` | Yes | — | MongoDB connection string |
| `JWT_SECRET` | Yes | — | Secret key for JWT signing |
| `JWT_EXPIRES_IN` | No | `7d` | Token expiry duration |
| `NODE_ENV` | No | `development` | Environment |
| `CORS_ORIGIN` | No | `http://localhost:5173` | Allowed CORS origin |

### Frontend (`frontend/.env`)
| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_URL` | No | `/api` | Backend API base URL |

---

## Demo Credentials

Create an admin account via `/register` and set `role: "admin"`, or seed directly:

```
Admin:  admin@gigflow.com / password123
Sales:  sales@gigflow.com / password123
```

---

## Git Commit Convention

This project follows conventional commits:
```
feat: add CSV export functionality
fix: correct pagination metadata on empty result
chore: add Docker setup
refactor: extract useLeads hook
```

---

## Evaluation Checklist

- [x] TypeScript strict mode — both frontend and backend
- [x] Proper interfaces/types defined — no `any` usage
- [x] JWT authentication with bcrypt password hashing
- [x] Full CRUD for leads
- [x] Advanced filtering (status + source + search, composable)
- [x] Debounced search (400ms)
- [x] Backend pagination with metadata
- [x] Role-Based Access Control (Admin / Sales)
- [x] CSV export (respects active filters)
- [x] Docker + Docker Compose setup
- [x] Dark mode support (bonus)
- [x] Responsive design
- [x] Reusable components
- [x] Loading states
- [x] Empty states
- [x] Error handling UI
- [x] Form validation (frontend + backend)
- [x] Centralised error handling
- [x] RESTful API with proper status codes
- [x] Clean folder structure
- [x] .env.example files
- [x] README with setup instructions & API docs

---

## License

MIT © 2024 — Built for ServiceHive Full Stack Internship Assignment
