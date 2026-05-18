# GigFlow API Documentation

**Base URL:** `http://localhost:5000/api`  
**Version:** 1.0.0  
**Auth:** Bearer Token (JWT) — include in all protected requests:
```
Authorization: Bearer <token>
```

---

## Table of Contents
- [Auth](#auth)
  - [POST /auth/register](#post-authregister)
  - [POST /auth/login](#post-authlogin)
  - [GET /auth/me](#get-authme)
  - [GET /auth/users](#get-authusers)
- [Leads](#leads)
  - [GET /leads](#get-leads)
  - [GET /leads/stats](#get-leadsstats)
  - [GET /leads/export/csv](#get-leadsexportcsv)
  - [GET /leads/:id](#get-leadsid)
  - [POST /leads](#post-leads)
  - [PUT /leads/:id](#put-leadsid)
  - [DELETE /leads/:id](#delete-leadsid)
- [Error Format](#error-format)
- [Enums Reference](#enums-reference)

---

## Auth

### POST /auth/register
Register a new user account.

**Auth required:** No

**Request Body:**
```json
{
  "name": "Rahul Sharma",
  "email": "rahul@example.com",
  "password": "password123",
  "role": "sales"
}
```

| Field | Type | Required | Rules |
|---|---|---|---|
| name | string | Yes | 2–50 characters |
| email | string | Yes | Valid email format |
| password | string | Yes | Min 6 characters |
| role | string | No | `admin` or `sales` (default: `sales`) |

**Response `201`:**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "6576f1a2b3c4d5e6f7a8b9c0",
      "name": "Rahul Sharma",
      "email": "rahul@example.com",
      "role": "sales"
    }
  }
}
```

**Error `409`** — Email already registered:
```json
{ "success": false, "error": "User with this email already exists." }
```

---

### POST /auth/login
Login and receive a JWT token.

**Auth required:** No

**Request Body:**
```json
{
  "email": "rahul@example.com",
  "password": "password123"
}
```

**Response `200`:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "6576f1a2b3c4d5e6f7a8b9c0",
      "name": "Rahul Sharma",
      "email": "rahul@example.com",
      "role": "sales"
    }
  }
}
```

**Error `401`** — Wrong credentials:
```json
{ "success": false, "error": "Invalid email or password." }
```

---

### GET /auth/me
Get the currently authenticated user's profile.

**Auth required:** Yes (any role)

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "6576f1a2b3c4d5e6f7a8b9c0",
      "name": "Rahul Sharma",
      "email": "rahul@example.com",
      "role": "sales"
    }
  }
}
```

---

### GET /auth/users
Get all registered users.

**Auth required:** Yes — **Admin only**

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "_id": "6576f1a2b3c4d5e6f7a8b9c0",
        "name": "Admin User",
        "email": "admin@gigflow.com",
        "role": "admin",
        "createdAt": "2024-01-10T08:00:00.000Z"
      },
      {
        "_id": "6576f1a2b3c4d5e6f7a8b9c1",
        "name": "Sales User",
        "email": "sales@gigflow.com",
        "role": "sales",
        "createdAt": "2024-01-10T08:01:00.000Z"
      }
    ]
  }
}
```

**Error `403`** — Non-admin access:
```json
{ "success": false, "error": "Access denied. Required role: admin." }
```

---

## Leads

### GET /leads
Get a paginated, filtered list of leads.

**Auth required:** Yes (any role)  
**Note:** Sales users only see leads they created. Admins see all.

**Query Parameters:**

| Param | Type | Default | Description |
|---|---|---|---|
| page | number | 1 | Page number (min: 1) |
| limit | number | 10 | Records per page (max: 100) |
| status | string | — | Filter by status: `New`, `Contacted`, `Qualified`, `Lost` |
| source | string | — | Filter by source: `Website`, `Instagram`, `Referral` |
| search | string | — | Search by name or email (case-insensitive) |
| sortBy | string | `latest` | Sort order: `latest` or `oldest` |

**Example Request:**
```
GET /api/leads?status=Qualified&source=Instagram&search=Rahul&page=1&limit=10&sortBy=latest
```

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "leads": [
      {
        "_id": "6576f1a2b3c4d5e6f7a8b9c2",
        "name": "Rahul Sharma",
        "email": "rahul@example.com",
        "status": "Qualified",
        "source": "Instagram",
        "notes": "Interested in enterprise plan.",
        "assignedTo": null,
        "createdBy": {
          "_id": "6576f1a2b3c4d5e6f7a8b9c0",
          "name": "Admin User",
          "email": "admin@gigflow.com"
        },
        "createdAt": "2024-01-10T08:00:00.000Z",
        "updatedAt": "2024-01-10T08:00:00.000Z"
      }
    ]
  },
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

### GET /leads/stats
Get lead counts grouped by status and source.

**Auth required:** Yes (any role)  
**Note:** Sales users see stats for their own leads only.

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "total": 15,
    "statusStats": [
      { "_id": "New", "count": 4 },
      { "_id": "Contacted", "count": 3 },
      { "_id": "Qualified", "count": 5 },
      { "_id": "Lost", "count": 3 }
    ],
    "sourceStats": [
      { "_id": "Website", "count": 6 },
      { "_id": "Instagram", "count": 5 },
      { "_id": "Referral", "count": 4 }
    ]
  }
}
```

---

### GET /leads/export/csv
Export leads as a downloadable CSV file. Respects the same filters as GET /leads (excluding pagination).

**Auth required:** Yes (any role)

**Query Parameters:** Same as GET /leads except `page`, `limit`, `sortBy`.

**Example:**
```
GET /api/leads/export/csv?status=Qualified&source=Instagram
```

**Response `200`:**
```
Content-Type: text/csv
Content-Disposition: attachment; filename="leads.csv"

Name,Email,Status,Source,Notes,Created At
"Rahul Sharma","rahul@example.com","Qualified","Instagram","Interested in enterprise plan.","2024-01-10T08:00:00.000Z"
```

---

### GET /leads/:id
Get a single lead by its MongoDB ID.

**Auth required:** Yes (any role)  
**Note:** Sales users can only fetch their own leads.

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "lead": {
      "_id": "6576f1a2b3c4d5e6f7a8b9c2",
      "name": "Rahul Sharma",
      "email": "rahul@example.com",
      "status": "Qualified",
      "source": "Instagram",
      "notes": "Interested in enterprise plan.",
      "assignedTo": null,
      "createdBy": {
        "_id": "6576f1a2b3c4d5e6f7a8b9c0",
        "name": "Admin User",
        "email": "admin@gigflow.com"
      },
      "createdAt": "2024-01-10T08:00:00.000Z",
      "updatedAt": "2024-01-10T08:00:00.000Z"
    }
  }
}
```

**Error `404`:**
```json
{ "success": false, "error": "Lead not found." }
```

---

### POST /leads
Create a new lead.

**Auth required:** Yes (any role)

**Request Body:**
```json
{
  "name": "Priya Patel",
  "email": "priya@example.com",
  "status": "New",
  "source": "Website",
  "notes": "Found us via Google Ads.",
  "assignedTo": "6576f1a2b3c4d5e6f7a8b9c1"
}
```

| Field | Type | Required | Rules |
|---|---|---|---|
| name | string | Yes | 2–100 characters |
| email | string | Yes | Valid email format |
| status | string | No | `New`, `Contacted`, `Qualified`, `Lost` (default: `New`) |
| source | string | Yes | `Website`, `Instagram`, `Referral` |
| notes | string | No | Max 500 characters |
| assignedTo | string | No | Valid User MongoDB ID (admin use) |

**Response `201`:**
```json
{
  "success": true,
  "message": "Lead created successfully",
  "data": {
    "lead": { ...leadObject }
  }
}
```

---

### PUT /leads/:id
Update an existing lead.

**Auth required:** Yes (any role)  
**Note:** Sales users can only update their own leads.

**Request Body** (all fields optional):
```json
{
  "name": "Priya Patel",
  "email": "priya.new@example.com",
  "status": "Contacted",
  "source": "Referral",
  "notes": "Called on 10 Jan, follow up next week.",
  "assignedTo": "6576f1a2b3c4d5e6f7a8b9c1"
}
```

**Response `200`:**
```json
{
  "success": true,
  "message": "Lead updated successfully",
  "data": {
    "lead": { ...updatedLeadObject }
  }
}
```

**Error `403`** — Sales user trying to edit someone else's lead:
```json
{ "success": false, "error": "Access denied." }
```

---

### DELETE /leads/:id
Delete a lead permanently.

**Auth required:** Yes (any role)  
**Note:** Sales users can only delete their own leads.

**Response `200`:**
```json
{
  "success": true,
  "message": "Lead deleted successfully"
}
```

---

## Error Format

All error responses follow this structure:

```json
{
  "success": false,
  "error": "Human-readable error message"
}
```

**Validation errors (400)** include a `details` array:
```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    { "field": "field_name", "message": "Email is required" }
  ]
}
```

### HTTP Status Codes

| Code | Meaning |
|---|---|
| 200 | Success |
| 201 | Created |
| 400 | Validation error / Bad request |
| 401 | Unauthenticated — missing or invalid token |
| 403 | Forbidden — insufficient role/ownership |
| 404 | Resource not found |
| 409 | Conflict — duplicate email on register |
| 500 | Internal server error |

---

## Enums Reference

### Lead Status
| Value | Description |
|---|---|
| `New` | Freshly added, not yet contacted |
| `Contacted` | Initial outreach made |
| `Qualified` | Confirmed as a potential customer |
| `Lost` | Deal lost or lead dropped |

### Lead Source
| Value | Description |
|---|---|
| `Website` | Came through the website |
| `Instagram` | Came via Instagram |
| `Referral` | Referred by existing customer |

### User Role
| Value | Permissions |
|---|---|
| `admin` | Full access — all leads, all users, assign leads |
| `sales` | Own leads only — create, view, edit, delete own |

---

## Health Check

```
GET /health
```

**Response `200`:**
```json
{
  "success": true,
  "message": "GigFlow API is running 🚀",
  "timestamp": "2024-01-10T08:00:00.000Z"
}
```
