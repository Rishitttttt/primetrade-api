# PrimeTrade API

Scalable REST API with JWT Authentication, Role-Based Access Control, and a Vanilla JS frontend.

## Screenshots

### Login
![Login](https://raw.githubusercontent.com/Rishitttttt/primetrade-api/assets/login.png)

### Register
![Register](https://raw.githubusercontent.com/Rishitttttt/primetrade-api/assets/register.png)

### Dashboard
![Dashboard](https://raw.githubusercontent.com/Rishitttttt/primetrade-api/assets/dashboard.png)

### Task List
![Tasks](https://raw.githubusercontent.com/Rishitttttt/primetrade-api/assets/tasks.png)

### API Documentation (Swagger)
![Swagger](https://raw.githubusercontent.com/Rishitttttt/primetrade-api/assets/swagger.png)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Validation | express-validator |
| Docs | Swagger (OpenAPI 3.0) |
| Security | helmet, cors, express-rate-limit |
| Frontend | Vanilla HTML/CSS/JS (zero build step) |

---

## Quick Start

### Prerequisites
- Node.js >= 18
- MongoDB running locally (`mongodb://localhost:27017`) or MongoDB Atlas URI

### Setup

```bash
cd backend
cp .env.example .env
# Edit .env — set MONGODB_URI and JWT_SECRET
npm install
npm run dev
```

- API: `http://localhost:5000`
- Swagger Docs: `http://localhost:5000/api-docs`

### Frontend

Open `frontend/index.html` directly in your browser — no build step needed.

---

## API Reference (v1)

### Auth

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/v1/auth/register` | No | Register user |
| POST | `/api/v1/auth/login` | No | Login, get JWT |
| GET | `/api/v1/auth/me` | JWT | Get own profile |
| GET | `/api/v1/auth/users` | JWT + Admin | List all users |

### Tasks (CRUD)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/v1/tasks` | JWT | Create task |
| GET | `/api/v1/tasks` | JWT | Get tasks (admin sees all) |
| GET | `/api/v1/tasks/:id` | JWT | Get task by ID |
| PUT | `/api/v1/tasks/:id` | JWT | Update task |
| DELETE | `/api/v1/tasks/:id` | JWT | Delete task |

**Query filters:** `?status=todo&priority=high&page=1&limit=10`

### Example Requests

```bash
# Register
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@test.com","password":"pass123"}'

# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@test.com","password":"pass123"}'

# Create task (use token from login)
curl -X POST http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"title":"Fix bug","priority":"high","status":"todo"}'
```

---

## Security Practices

- Passwords hashed with **bcrypt (cost factor 12)**
- JWT signed with secret, expires in 7 days
- Input sanitized via `express-validator` + `normalizeEmail()`
- **Rate limiting**: 100 req/15min per IP
- **Helmet** sets secure HTTP headers
- Request body limited to 10kb (prevents payload attacks)
- Role-based guards on every protected route

---

## Database Schema

### User
```
_id, name, email (unique), password (hashed), role (user|admin), createdAt, updatedAt
```

### Task
```
_id, title, description, status (todo|in-progress|done), priority (low|medium|high),
user (ref: User), createdAt, updatedAt

Index: { user, status }
```

---

## Scalability Notes

### Horizontal Scaling
- **Stateless JWT auth** — any instance can verify tokens, no session store needed
- Deploy multiple Node instances behind **Nginx / AWS ALB** load balancer
- MongoDB supports **replica sets** and **sharding** for data-layer scaling

### Caching (Redis — optional)
```js
// Cache GET /tasks per user, invalidate on write
redis.get(`tasks:${userId}`) || fetchFromDB() + redis.setex(...)
```

### Microservices Path
Current monolith splits cleanly into:
- `auth-service` — register, login, token validation
- `task-service` — CRUD, consumes auth via JWT
- `api-gateway` — rate limiting, routing

### Docker (optional)
```yaml
services:
  api:
    build: ./backend
    env_file: .env
    ports: ["5000:5000"]
  mongo:
    image: mongo:7
    volumes: [mongo_data:/data/db]
```

### Logging
Morgan middleware logs all requests. Extend with **Winston** + ship to **CloudWatch / Datadog** for production observability.
