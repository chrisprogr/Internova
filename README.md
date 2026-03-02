# Internova — Internship Attendance & Rendered Hours Monitoring System

A capstone-level full-stack web application for tracking internship attendance, computing rendered hours, and generating PDF reports.

## Features

- **Student Portal**: Time in/out, view attendance history, track progress, download PDF reports
- **Admin Panel**: Monitor all interns, view individual logs, generate reports, system-wide analytics
- **Authentication**: JWT-based login with role-based access control
- **Security**: Helmet, rate limiting, input sanitization, bcrypt password hashing
- **Responsive**: Mobile-friendly SaaS-style design

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18, Vite, React Router 6     |
| Backend    | Node.js, Express 4                  |
| Database   | MongoDB, Mongoose 8                 |
| Auth       | JWT, bcrypt                         |
| Reports    | PDFKit                              |
| Security   | Helmet, CORS, rate-limit, sanitize  |

## Quick Start

```bash
# Backend
cd server
cp .env.example .env    # Edit with your MongoDB URI & JWT secret
npm install
npm run dev

# Frontend (new terminal)
cd client
npm install
npm run dev
```

Open http://localhost:5173

## Documentation

- [ARCHITECTURE.md](ARCHITECTURE.md) — System design & API structure
- [DATABASE.md](DATABASE.md) — Schema design & hours calculation
- [SECURITY.md](SECURITY.md) — Security measures & best practices
- [SETUP.md](SETUP.md) — Full installation & deployment guide

## License

MIT
