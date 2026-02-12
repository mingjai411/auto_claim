# 🚗 AutoClaim AI

AI-powered car damage estimation platform. Upload a photo, get a repair cost estimate in seconds.

## Quick Start

```bash
sudo docker compose up --build
```

Then open **http://localhost:3000**

## Services

| Service | Port | Description |
|---------|------|-------------|
| Frontend | 3000 | Next.js + TailwindCSS |
| Backend | 3001 | Rails 7 API |
| ML Service | 8000 | FastAPI detection |
| PostgreSQL | 5432 | Database |
| Redis | 6379 | Cache/jobs |

## Demo Accounts

After `docker compose up`, the database is seeded with:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@autoclaim.ai | admin123 |
| User | demo@autoclaim.ai | demo123 |

## API Endpoints

### Auth
- `POST /api/v1/auth/register` — Register
- `POST /api/v1/auth/login` — Login  
- `POST /api/v1/auth/forgot_password` — Reset password

### Assessments
- `POST /api/v1/assessments` — Upload image + start assessment
- `GET /api/v1/assessments` — List your assessments
- `GET /api/v1/assessments/:id` — Get result details

### Admin
- `GET /api/v1/admin/assessments` — All assessments (admin only)
- `GET /api/v1/admin/stats` — Usage analytics (admin only)

### ML Service
- `POST :8000/predict` — Damage detection

## Tech Stack

- **Frontend**: Next.js 16, TailwindCSS, Framer Motion, Zustand, React Query, Recharts
- **Backend**: Rails 7 API, PostgreSQL, ActiveStorage, JWT auth
- **ML**: FastAPI, mock YOLOv8 detector (swap for real model)
- **Infra**: Docker Compose, 5 services

## Project Structure

```
auto_claim/
├── docker-compose.yml
├── frontend/          # Next.js app
│   └── src/
│       ├── app/       # Pages (landing, login, upload, results, admin, etc.)
│       ├── components/ # Navbar
│       └── lib/       # API client, stores, utils
├── backend/           # Rails 7 API
│   └── app/
│       ├── controllers/
│       ├── models/
│       └── services/
└── ml-service/        # FastAPI
    ├── main.py
    └── detector.py
```
