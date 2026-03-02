# Internova — Security Best Practices

## 🔐 Overview

This document describes the security measures implemented in Internova and recommended practices for production deployment.

---

## 1. Environment Variables

All sensitive configuration is stored in environment variables, never hardcoded:

```env
MONGO_URI=...          # Database connection string
JWT_SECRET=...         # Token signing secret
JWT_EXPIRES_IN=24h     # Token expiry duration
CLIENT_URL=...         # CORS whitelist origin
```

### Best Practices:
- **Never commit `.env` files** — `.gitignore` includes `.env`
- Use different secrets per environment (dev/staging/production)
- Generate JWT secrets with at least 256 bits of entropy:
  ```bash
  node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
  ```
- In production, use a secrets manager (AWS SSM, Vault, Railway secrets)

---

## 2. Secure JWT Handling

### Implementation:
- **Signing algorithm**: HS256 (HMAC-SHA256) — default and secure for single-server
- **Token expiry**: 24 hours (configurable via `JWT_EXPIRES_IN`)
- **Payload**: Minimal — only `{ id, role }` (no sensitive data in token)
- **Storage**: `localStorage` on client side
- **Transmission**: `Authorization: Bearer <token>` header only

### Protections:
- Tokens are verified on every protected route via `auth.js` middleware
- Expired tokens return `401` with clear message
- Invalid/tampered tokens are rejected immediately
- Token is never logged or exposed in API responses

### Recommendations for Production:
- Switch to HTTP-only cookies for token storage (prevents XSS token theft)
- Implement token refresh rotation
- Add token blacklisting for logout

---

## 3. MongoDB Security

### Atlas Configuration:
- **IP Whitelist**: Only allow known IPs (not `0.0.0.0/0` in production)
- **Database User**: Create a dedicated user with `readWrite` on the `internova` database only
- **Authentication**: Always use `mongodb+srv://` with TLS
- **Network**: Enable VPC peering when possible

### Mongoose Protections:
- Schema validation enforces data types and constraints
- `express-mongo-sanitize` strips MongoDB operators from user input
- Field-level validation (`match`, `enum`, `minlength`, `maxlength`)

---

## 4. Input Validation

### Server-side (express-validator):
```javascript
body('email').trim().isEmail().normalizeEmail()
body('password').isLength({ min: 6 })
body('fullName').trim().notEmpty().isLength({ max: 100 })
```

### Client-side (React):
- Form validation before submission
- Real-time field error display
- Pattern matching for email format

### Both layers work together:
- Client validation = better UX (instant feedback)
- Server validation = actual security (never trust the client)

---

## 5. Attack Prevention

### XSS (Cross-Site Scripting)
- **Helmet.js** sets security headers including `X-XSS-Protection`
- React's JSX auto-escapes rendered content by default
- `Content-Security-Policy` header via Helmet
- Input trimming and sanitization

### NoSQL Injection
- **express-mongo-sanitize** removes `$` and `.` from req.body/query/params
- Mongoose schema validation rejects unexpected types
- Never using raw MongoDB queries with user input

### CSRF (Cross-Site Request Forgery)
- SPA architecture uses `Authorization` header (not cookies by default)
- CORS configured to only accept requests from `CLIENT_URL`

### Rate Limiting
- **express-rate-limit**: 100 requests per 15 minutes per IP on all `/api/` routes
- Prevents brute force attacks on login
- Returns `429 Too Many Requests` with clear message

### HTTP Parameter Pollution
- **hpp** middleware prevents parameter pollution attacks

### Brute Force (Login)
- Rate limiting applies to login endpoint
- Generic error messages ("Invalid email or password") prevent user enumeration

---

## 6. Security Headers (Helmet.js)

Helmet automatically sets these headers:

| Header                        | Purpose                                |
|-------------------------------|----------------------------------------|
| `X-Content-Type-Options`      | Prevents MIME type sniffing            |
| `X-Frame-Options`             | Prevents clickjacking                  |
| `X-XSS-Protection`           | XSS filter in older browsers           |
| `Strict-Transport-Security`   | Enforces HTTPS                         |
| `Content-Security-Policy`     | Controls allowed resources             |
| `X-DNS-Prefetch-Control`      | Controls DNS prefetching               |
| `Referrer-Policy`             | Controls referer header                |

---

## 7. Password Security

- **Hashing**: bcrypt with 12 salt rounds (adaptive cost factor)
- **Never stored in plain text**
- **Never returned in API responses** (`select: false` on password field)
- **Comparison**: `bcrypt.compare()` is timing-safe

---

## 8. CORS Configuration

```javascript
cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
})
```

- Only the configured frontend origin can make API requests
- `credentials: true` allows cookie/header forwarding
- In production, set `CLIENT_URL` to the actual frontend domain

---

## 9. Additional Production Recommendations

| Area           | Recommendation                                          |
|----------------|---------------------------------------------------------|
| HTTPS          | Use TLS everywhere (Let's Encrypt, Cloudflare)         |
| Logging        | Add structured logging (Winston, Pino)                  |
| Monitoring     | Use PM2, New Relic, or Datadog                          |
| Backups        | Enable automated MongoDB Atlas backups                  |
| 2FA            | Add two-factor authentication for admin accounts        |
| Audit Log      | Track who did what and when                             |
| Dependency Audit | Run `npm audit` regularly                            |
