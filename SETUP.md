# Internova — Setup & Deployment Guide

## 📋 Prerequisites

- **Node.js** 18+ (LTS recommended)
- **npm** 9+ or **yarn** 1.22+
- **MongoDB** (local install or MongoDB Atlas free tier)
- **Git** (optional, for version control)

---

## 📦 Step 1: Install Dependencies

Open a terminal in the project root (`Internova/`).

### Backend
```bash
cd server
npm install
```

### Frontend
```bash
cd client
npm install
```

---

## 🔧 Step 2: Configure Environment Variables

### Backend (`server/.env`)

Copy the example file and fill in your values:

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

```env
PORT=5000
NODE_ENV=development

# MongoDB
# Local MongoDB:
MONGO_URI=mongodb://localhost:27017/internova

# OR MongoDB Atlas (recommended for production):
# MONGO_URI=mongodb+srv://youruser:yourpass@cluster0.xxxxx.mongodb.net/internova?retryWrites=true&w=majority

# JWT Secret — use a strong random string
JWT_SECRET=your_super_secret_key_minimum_32_characters_long
JWT_EXPIRES_IN=24h

# Frontend URL (for CORS)
CLIENT_URL=http://localhost:5173
```

#### Generate a secure JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

---

## 🗄 Step 3: Set Up MongoDB

### Option A: Local MongoDB
1. Install MongoDB Community Server: https://www.mongodb.com/try/download/community
2. Start the MongoDB service
3. The default URI is: `mongodb://localhost:27017/internova`

### Option B: MongoDB Atlas (Cloud — Free)
1. Go to https://www.mongodb.com/atlas
2. Create a free M0 cluster
3. Create a database user (username + password)
4. Whitelist your IP (or `0.0.0.0/0` for development)
5. Get the connection string and paste it in `.env`

---

## 🚀 Step 4: Run the Application

### Start Backend (Terminal 1)
```bash
cd server
npm run dev
```
You should see:
```
✦ Internova API running on port 5000
✦ MongoDB connected: localhost
```

### Start Frontend (Terminal 2)
```bash
cd client
npm run dev
```
You should see:
```
VITE v5.x.x  ready in XXXms
➜  Local:   http://localhost:5173/
```

---

## 🧪 Step 5: Test the API

### Health Check
```bash
curl http://localhost:5000/api/health
```
Expected response:
```json
{ "status": "ok", "timestamp": "2026-03-02T..." }
```

### Register a Student
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Juan Dela Cruz",
    "email": "juan@example.com",
    "password": "password123",
    "school": "State University",
    "course": "BS Information Technology",
    "companyName": "TechCorp Inc.",
    "requiredHours": 500
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "juan@example.com",
    "password": "password123"
  }'
```
Save the `token` from the response.

### Time In
```bash
curl -X POST http://localhost:5000/api/attendance/time-in \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json"
```

### Time Out
```bash
curl -X PUT http://localhost:5000/api/attendance/time-out \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Get Attendance Summary
```bash
curl http://localhost:5000/api/attendance/summary \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Download PDF Report
```bash
curl http://localhost:5000/api/attendance/report \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -o report.pdf
```

---

## 👤 Creating an Admin Account

There is no public admin registration for security. Use the MongoDB shell or Atlas:

```javascript
// In MongoDB shell (mongosh)
use internova

db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

Or register normally, then promote via the database.

---

## 🏗 Step 6: Build for Production

### Frontend Build
```bash
cd client
npm run build
```
Output will be in `client/dist/`. Deploy to Vercel, Netlify, or serve statically.

### Backend
```bash
cd server
npm start
```
Use PM2 for process management in production:
```bash
npm install -g pm2
pm2 start server.js --name internova-api
```

---

## 📁 Final Project Structure

```
Internova/
├── ARCHITECTURE.md
├── SETUP.md
├── DATABASE.md
├── SECURITY.md
│
├── server/                    # Backend API
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── attendance.controller.js
│   │   └── admin.controller.js
│   ├── middleware/
│   │   ├── auth.js            # JWT verification
│   │   ├── authorize.js       # Role-based guard
│   │   └── errorHandler.js    # Global error handler
│   ├── models/
│   │   ├── User.js
│   │   └── Attendance.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── attendance.routes.js
│   │   └── admin.routes.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
├── client/                    # Frontend SPA
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── StudentDashboard.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── Attendance.jsx
│   │   │   └── StudentLogs.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── styles/
│   │   │   ├── global.css
│   │   │   ├── auth.css
│   │   │   ├── layout.css
│   │   │   └── dashboard.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── .gitignore
│   └── package.json
```
