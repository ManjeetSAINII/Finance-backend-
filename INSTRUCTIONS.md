# Setup & Run Instructions

## Prerequisites

Make sure you have the following installed:

- **Node.js** v18 or higher → https://nodejs.org
- **npm** (comes with Node.js)

Check your versions:
```bash
node -v
npm -v
```

---

## Step 1 — Extract the zip

Unzip `finance-backend.zip` anywhere on your machine:

```bash
unzip finance-backend.zip
cd finance-backend
```

---

## Step 2 — Install dependencies

```bash
npm install
```

This installs: `express`, `better-sqlite3`, `jsonwebtoken`, `bcryptjs`, `express-rate-limit`, and `nodemon`.

---

## Step 3 — Seed the database

```bash
npm run seed
```

This creates `finance.db` and populates it with:

| Email                  | Password    | Role    |
|------------------------|-------------|---------|
| admin@example.com      | admin123    | admin   |
| analyst@example.com    | analyst123  | analyst |
| viewer@example.com     | viewer123   | viewer  |

It also inserts 30 random financial records.

---

## Step 4 — Start the server

```bash
npm start
```

Or for development with auto-restart:

```bash
npm run dev
```

Server runs at: **http://localhost:3000**

---

## Step 5 — Test the API

### Get a JWT token (login)

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

Copy the `token` from the response. Use it in all further requests:

```bash
export TOKEN="paste_token_here"
```

---

### Check your profile

```bash
curl http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

---

### List financial records

```bash
curl "http://localhost:3000/api/records" \
  -H "Authorization: Bearer $TOKEN"
```

With filters:
```bash
curl "http://localhost:3000/api/records?type=expense&from=2025-01-01&to=2025-06-30&page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN"
```

---

### Create a record (admin or analyst only)

```bash
curl -X POST http://localhost:3000/api/records \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 5000,
    "type": "income",
    "category": "Salary",
    "date": "2025-06-01",
    "notes": "June salary"
  }'
```

---

### Update a record

```bash
curl -X PATCH http://localhost:3000/api/records/1 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"amount": 5500, "notes": "Updated amount"}'
```

---

### Delete a record (admin only — soft delete)

```bash
curl -X DELETE http://localhost:3000/api/records/1 \
  -H "Authorization: Bearer $TOKEN"
```

---

### Dashboard summary

```bash
curl http://localhost:3000/api/dashboard/summary \
  -H "Authorization: Bearer $TOKEN"
```

---

### Category breakdown

```bash
curl http://localhost:3000/api/dashboard/categories \
  -H "Authorization: Bearer $TOKEN"
```

---

### Monthly trends

```bash
curl http://localhost:3000/api/dashboard/monthly \
  -H "Authorization: Bearer $TOKEN"
```

---

### Recent activity

```bash
curl "http://localhost:3000/api/dashboard/recent?limit=5" \
  -H "Authorization: Bearer $TOKEN"
```

---

### Create a new user (admin only)

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Analyst",
    "email": "newanalyst@example.com",
    "password": "pass1234",
    "role": "analyst"
  }'
```

---

### Deactivate a user (admin only)

```bash
curl -X PATCH http://localhost:3000/api/users/2 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "inactive"}'
```

---

## Full API Reference

### Auth
| Method | Endpoint          | Access  |
|--------|------------------|---------|
| POST   | /api/auth/login  | Public  |
| GET    | /api/auth/me     | All     |

### Users (Admin only)
| Method | Endpoint          |
|--------|------------------|
| GET    | /api/users        |
| GET    | /api/users/:id    |
| POST   | /api/users        |
| PATCH  | /api/users/:id    |
| DELETE | /api/users/:id    |

### Records
| Method | Endpoint           | Access          |
|--------|--------------------|-----------------|
| GET    | /api/records       | All             |
| GET    | /api/records/:id   | All             |
| POST   | /api/records       | Admin, Analyst  |
| PATCH  | /api/records/:id   | Admin, Analyst  |
| DELETE | /api/records/:id   | Admin only      |

### Dashboard (Admin & Analyst only)
| Method | Endpoint                    |
|--------|-----------------------------|
| GET    | /api/dashboard/summary      |
| GET    | /api/dashboard/categories   |
| GET    | /api/dashboard/monthly      |
| GET    | /api/dashboard/weekly       |
| GET    | /api/dashboard/recent       |

---

## Access Control Matrix

| Action                   | Viewer | Analyst | Admin |
|--------------------------|--------|---------|-------|
| Login / view own profile | ✅     | ✅      | ✅    |
| View records             | ✅     | ✅      | ✅    |
| Create / update records  | ❌     | ✅      | ✅    |
| Delete records           | ❌     | ❌      | ✅    |
| View dashboard analytics | ❌     | ✅      | ✅    |
| Manage users             | ❌     | ❌      | ✅    |

---

## Environment Variables (optional)

Create a `.env` file in the root or set these before running:

```bash
PORT=3000
JWT_SECRET=your_super_secret_key_here
```

> The server works with defaults if these are not set, but **always set JWT_SECRET in production**.

---

## Project Structure

```
finance-backend/
├── package.json
├── README.md
├── INSTRUCTIONS.md
├── .gitignore
└── src/
    ├── app.js                      # Entry point
    ├── db/
    │   ├── database.js             # SQLite schema + connection
    │   └── seed.js                 # Demo data seeder
    ├── middleware/
    │   ├── auth.js                 # JWT auth + role guards
    │   └── validate.js             # Request body validation
    ├── controllers/
    │   ├── authController.js       # Login, /me
    │   ├── usersController.js      # User CRUD
    │   ├── recordsController.js    # Records CRUD + filtering
    │   └── dashboardController.js  # Analytics & aggregations
    └── routes/
        ├── auth.js
        ├── users.js
        ├── records.js
        └── dashboard.js
```
