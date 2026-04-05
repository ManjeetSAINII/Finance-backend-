# Finance Data Processing and Access Control Backend

A RESTful backend for a finance dashboard system, built with **Node.js**, **Express**, and **SQLite** (via `better-sqlite3`).

---

## Tech Stack

| Layer       | Choice                         |
|-------------|--------------------------------|
| Runtime     | Node.js                        |
| Framework   | Express 4                      |
| Database    | SQLite via `better-sqlite3`    |
| Auth        | JWT (`jsonwebtoken`)           |
| Passwords   | `bcryptjs`                     |
| Rate limit  | `express-rate-limit`           |

---

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Seed the database with demo users and records
npm run seed

# 3. Start the server
npm start          # production
npm run dev        # development (auto-restart with nodemon)
```

Server runs at `http://localhost:3000` by default.  
Set `PORT` or `JWT_SECRET` as environment variables to override defaults.

---

## Demo Accounts

| Email                  | Password    | Role    |
|------------------------|-------------|---------|
| admin@example.com      | admin123    | admin   |
| analyst@example.com    | analyst123  | analyst |
| viewer@example.com     | viewer123   | viewer  |

---

## API Reference

### Auth

| Method | Endpoint       | Access | Description          |
|--------|---------------|--------|----------------------|
| POST   | /api/auth/login | Public | Get JWT token        |
| GET    | /api/auth/me    | All    | Get current user     |

**Login request body:**
```json
{ "email": "admin@example.com", "password": "admin123" }
```

**Login response:**
```json
{
  "token": "<jwt>",
  "user": { "id": 1, "name": "Alice Admin", "email": "...", "role": "admin" }
}
```

Pass the token in all subsequent requests:
```
Authorization: Bearer <token>
```

---

### Users

> Admin only

| Method | Endpoint        | Description         |
|--------|----------------|---------------------|
| GET    | /api/users      | List all users      |
| GET    | /api/users/:id  | Get a user          |
| POST   | /api/users      | Create a user       |
| PATCH  | /api/users/:id  | Update a user       |
| DELETE | /api/users/:id  | Delete a user       |

**Create/update user body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "secure123",
  "role": "analyst"
}
```

---

### Financial Records

| Method | Endpoint          | Access               | Description               |
|--------|------------------|----------------------|---------------------------|
| GET    | /api/records      | All roles            | List records (paginated)  |
| GET    | /api/records/:id  | All roles            | Get single record         |
| POST   | /api/records      | Admin, Analyst       | Create record             |
| PATCH  | /api/records/:id  | Admin, Analyst       | Update record             |
| DELETE | /api/records/:id  | Admin only           | Soft-delete record        |

**Create record body:**
```json
{
  "amount": 5000,
  "type": "income",
  "category": "Salary",
  "date": "2025-06-01",
  "notes": "June salary"
}
```

**Query parameters for listing:**

| Param       | Example           | Description              |
|-------------|-------------------|--------------------------|
| type        | `?type=expense`   | Filter by income/expense |
| category    | `?category=rent`  | Partial match            |
| from        | `?from=2025-01-01`| Date range start         |
| to          | `?to=2025-06-30`  | Date range end           |
| min_amount  | `?min_amount=100` | Minimum amount           |
| max_amount  | `?max_amount=5000`| Maximum amount           |
| page        | `?page=2`         | Page number (default 1)  |
| limit       | `?limit=20`       | Per page (max 100)       |

---

### Dashboard Analytics

> Admin and Analyst only

| Method | Endpoint                   | Description                     |
|--------|---------------------------|---------------------------------|
| GET    | /api/dashboard/summary    | Total income, expenses, balance |
| GET    | /api/dashboard/categories | Breakdown by category and type  |
| GET    | /api/dashboard/monthly    | Monthly trends (last 12 months) |
| GET    | /api/dashboard/weekly     | Weekly trends (last 8 weeks)    |
| GET    | /api/dashboard/recent     | Recent activity (`?limit=10`)   |

---

## Access Control Matrix

| Action                  | Viewer | Analyst | Admin |
|-------------------------|--------|---------|-------|
| Login / View own profile | ✅    | ✅      | ✅    |
| View records             | ✅    | ✅      | ✅    |
| Create/update records    | ❌    | ✅      | ✅    |
| Delete records           | ❌    | ❌      | ✅    |
| View dashboard analytics | ❌    | ✅      | ✅    |
| Manage users             | ❌    | ❌      | ✅    |

---

## Project Structure

```
src/
├── app.js                    # Express setup, middleware, route mounting
├── db/
│   ├── database.js           # SQLite connection and schema
│   └── seed.js               # Demo data seeder
├── middleware/
│   ├── auth.js               # JWT authentication + role guard factory
│   └── validate.js           # Input validation middleware
├── controllers/
│   ├── authController.js     # Login, /me
│   ├── usersController.js    # User CRUD
│   ├── recordsController.js  # Record CRUD + filtering
│   └── dashboardController.js# Analytics aggregations
└── routes/
    ├── auth.js
    ├── users.js
    ├── records.js
    └── dashboard.js
```

---

## Design Decisions and Assumptions

- **SQLite** was chosen for simplicity; swapping to PostgreSQL requires only changing the database driver and connection string.
- **Soft deletes** on records (`deleted_at` column) preserve audit history while hiding deleted entries from normal queries.
- **Pagination** defaults to 20 records per page, capped at 100.
- **JWT secret** defaults to a dev value — set `JWT_SECRET` env variable in production.
- **Analysts** can create and update records but cannot delete them; deletion is admin-only to prevent accidental data loss.
- **Viewers** can browse records but have no write access and cannot view analytics.
- Validation is handled inline without a library to keep dependencies minimal; a schema library like `zod` would be a natural upgrade.
- Rate limiting is applied globally (200 req / 15 min). A stricter limit could be applied to `/api/auth/login` specifically to mitigate brute-force attacks.
