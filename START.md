# 🐄 Dairy AI – Quick Start Guide

## Project Structure
```
dairy-ai-project/
├── backend/          ← Node.js + Express + SQLite API
│   ├── server.js
│   ├── db/
│   │   ├── database.js   (SQLite connection)
│   │   └── init.js       (schema + seed data)
│   ├── routes/
│   │   ├── animals.js
│   │   ├── farmers.js
│   │   ├── milk.js
│   │   ├── vaccinations.js
│   │   ├── dashboard.js
│   │   └── reports.js
│   └── package.json
├── src/
│   ├── api/
│   │   ├── client.js     (all API calls in one place)
│   │   └── useApi.js     (React hooks for data fetching)
│   ├── pages/            (all pages now use real API)
│   └── ...
└── .env.local            (VITE_API_URL=http://localhost:3001/api)
```

---

## Step 1 — Set up the Backend

```bash
cd backend
npm install
node db/init.js     # creates dairy.db + seeds all data
npm start           # starts API on http://localhost:3001
```

**Development mode (auto-restart on changes):**
```bash
npm run dev
```

Verify backend is working:
```
http://localhost:3001/api/health
```

---

## Step 2 — Run the Frontend

Open a **new terminal** in the project root:

```bash
npm install
npm run dev
```

Open: **http://localhost:5173**

---

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/dashboard/summary` | All dashboard KPIs |
| GET/POST | `/api/animals` | List / create animals |
| GET/PUT/DELETE | `/api/animals/:id` | Get / update / delete animal |
| POST | `/api/animals/:id/disease` | Add disease |
| POST | `/api/animals/:id/health` | Add health log |
| GET/POST | `/api/farmers` | List / create farmers |
| GET/PUT/DELETE | `/api/farmers/:id` | Get / update / delete farmer |
| GET | `/api/farmers/:id/milk-summary` | Farmer milk report |
| GET/POST | `/api/milk` | List / add milk records |
| GET | `/api/milk/daily` | Daily aggregated totals |
| GET | `/api/milk/stats` | Summary statistics |
| POST | `/api/milk/daily` | Upsert daily totals |
| GET/POST | `/api/vaccinations` | List / create vaccinations |
| GET | `/api/vaccinations/due` | Due/overdue alerts |
| PUT/DELETE | `/api/vaccinations/:id` | Update / delete |
| GET | `/api/reports/farmer/:id` | Per-farmer report |
| GET | `/api/reports/milk-summary` | Milk summary report |
| GET | `/api/reports/health` | Herd health report |
| GET | `/api/reports/vaccination` | Vaccination compliance |

---

## Environment Variables

**Frontend** (`.env.local`):
```
VITE_API_URL=http://localhost:3001/api
```

**Backend** (`backend/.env`):
```
PORT=3001
NODE_ENV=development
```

---

## Database

SQLite file is created at `backend/db/dairy.db` on first `node db/init.js` run.

To **reset** the database:
```bash
rm backend/db/dairy.db
node backend/db/init.js
```
