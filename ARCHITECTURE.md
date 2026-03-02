# Internova — System Architecture Document

## 📐 Full Architecture Overview

Internova follows a **3-tier client-server architecture** with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                      CLIENT (Browser)                       │
│              React SPA (Vite) — Port 5173                   │
│  ┌───────────┐  ┌──────────┐  ┌─────────────────────────┐  │
│  │   Pages   │  │  Context  │  │  Axios API Service      │  │
│  │  (Views)  │◄─┤  (Auth)   │  │  (HTTP + JWT Headers)   │  │
│  └───────────┘  └──────────┘  └────────────┬────────────┘  │
└────────────────────────────────────────────┬────────────────┘
                                             │ HTTPS / REST
┌────────────────────────────────────────────▼────────────────┐
│                    API SERVER (Backend)                      │
│             Node.js + Express — Port 5000                   │
│  ┌──────────┐  ┌──────────────┐  ┌────────────────────┐    │
│  │  Routes   │─▶│  Controllers │─▶│  Mongoose Models   │    │
│  └──────────┘  └──────────────┘  └─────────┬──────────┘    │
│  ┌──────────┐  ┌──────────────┐            │               │
│  │   JWT    │  │  Role Guard   │            │               │
│  │Middleware│  │  Middleware   │            │               │
│  └──────────┘  └──────────────┘            │               │
└────────────────────────────────────────────┬────────────────┘
                                             │ Mongoose ODM
┌────────────────────────────────────────────▼────────────────┐
│                     DATABASE                                │
│               MongoDB (Atlas or Local)                      │
│  ┌──────────────┐    ┌──────────────────────┐              │
│  │   users       │    │   attendances         │              │
│  │  collection   │◄──│   collection          │              │
│  └──────────────┘    └──────────────────────┘              │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔄 Frontend-Backend Communication

| Aspect               | Detail                                                |
|-----------------------|-------------------------------------------------------|
| Protocol              | HTTP/HTTPS via REST                                   |
| Data format           | JSON                                                  |
| Auth mechanism        | JWT Bearer token in `Authorization` header            |
| State management      | React Context API (AuthContext)                       |
| HTTP client           | Axios with interceptors for token injection           |
| Error handling        | Centralized Axios response interceptor                |

---

## 🌐 REST API Structure

### Auth Routes (`/api/auth`)
| Method | Endpoint            | Access  | Description              |
|--------|---------------------|---------|--------------------------|
| POST   | `/api/auth/register` | Public  | Create new intern account |
| POST   | `/api/auth/login`    | Public  | Authenticate & get JWT   |
| GET    | `/api/auth/me`       | Private | Get current user profile |

### Attendance Routes (`/api/attendance`)
| Method | Endpoint                    | Access  | Description                  |
|--------|-----------------------------|---------|------------------------------|
| POST   | `/api/attendance/time-in`    | Student | Record time-in               |
| PUT    | `/api/attendance/time-out`   | Student | Record time-out & calc hours |
| GET    | `/api/attendance/logs`       | Student | Get own attendance history   |
| GET    | `/api/attendance/summary`    | Student | Get hours summary            |
| GET    | `/api/attendance/report`     | Student | Download PDF report          |

### Admin Routes (`/api/admin`)
| Method | Endpoint                       | Access | Description                    |
|--------|--------------------------------|--------|--------------------------------|
| GET    | `/api/admin/students`           | Admin  | List all students              |
| GET    | `/api/admin/students/:id/logs`  | Admin  | Get specific student's logs    |
| GET    | `/api/admin/overview`           | Admin  | System-wide statistics         |
| GET    | `/api/admin/report/:id`         | Admin  | Generate student PDF report    |

---

## 🔐 JWT Authentication Flow

```
1. User submits credentials → POST /api/auth/login
2. Server validates credentials against hashed password (bcrypt)
3. Server generates JWT with payload: { id, role, iat, exp }
4. JWT returned to client → stored in localStorage
5. Client attaches JWT to every subsequent request:
   Authorization: Bearer <token>
6. Server middleware verifies JWT on protected routes
7. If expired/invalid → 401 Unauthorized
8. If valid → req.user populated, request proceeds
```

---

## 🛡 Role-Based Authorization Logic

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐
│  JWT Verify  │────▶│  Role Check   │────▶│  Route Handler   │
│  Middleware  │     │  Middleware   │     │  (Controller)    │
└─────────────┘     └──────────────┘     └─────────────────┘
       │                    │
       │ Invalid token      │ Wrong role
       ▼                    ▼
   401 Response         403 Response
```

- `student` role → can only access `/api/attendance/*`
- `admin` role → can access `/api/admin/*` and view all data
- Public routes (`/api/auth/register`, `/api/auth/login`) → no token required

---

## 🔒 Secure Data Flow

1. **Registration**: Password hashed with bcrypt (12 salt rounds) before storage
2. **Login**: Plaintext password compared against stored hash
3. **Token**: JWT signed with server-side secret (env variable), 24h expiry
4. **API calls**: Token validated on every protected endpoint
5. **Database**: Mongoose schema validation prevents malformed data
6. **Input**: Express-validator sanitizes all user input
7. **CORS**: Restricted to frontend origin only

---

## 🏗 Tech Stack Justification (Capstone)

| Technology   | Why It's Ideal                                                        |
|-------------|------------------------------------------------------------------------|
| **React**    | Component-based, huge ecosystem, industry standard for SPAs           |
| **Vite**     | Blazing fast HMR, modern ESM-based bundler, superior DX over CRA     |
| **Node.js**  | JavaScript end-to-end, non-blocking I/O, massive npm ecosystem       |
| **Express**  | Minimalist, flexible, well-documented, easy to learn and extend       |
| **MongoDB**  | Schema-flexible NoSQL, perfect for evolving capstone requirements     |
| **Mongoose** | Elegant schema validation, middleware hooks, population for relations |
| **JWT**      | Stateless auth, no server-side sessions, scales horizontally          |
| **bcrypt**   | Industry-standard password hashing with configurable cost factor      |
| **PDFKit**   | Pure JS PDF generation, no external dependencies                      |

### Deployment Suggestion
- **Frontend**: Vercel or Netlify (free tier, automatic CI/CD)
- **Backend**: Railway, Render, or DigitalOcean App Platform
- **Database**: MongoDB Atlas (free M0 tier, 512MB)
- **Domain**: Custom domain via Namecheap or Google Domains
