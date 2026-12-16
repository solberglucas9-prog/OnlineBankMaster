# Capital Bankers — Online Banking

Full-stack banking platform: React + Vite client, Express API, Drizzle ORM,
PostgreSQL (Neon in production, local Docker for development).

## Local development (Windows / PowerShell)

```powershell
# 1. Start a local Postgres (port 55432 is used to avoid clashing with other DBs)
docker run -d --name obm-pg -e POSTGRES_USER=bank -e POSTGRES_PASSWORD=bank `
  -e POSTGRES_DB=onlinebank -p 55432:5432 postgres:16-alpine

# 2. Configure environment
Copy-Item .env.example .env

# 3. Install, create schema, seed demo data
npm install
npm run db:push
npm run db:seed

# 4. Run
npm run dev        # http://localhost:5000
```

Seeded accounts:

| Username | Password   | Role         |
|----------|------------|--------------|
| `demo`   | `demo123`  | user (funded accounts) |
| `admin`  | `admin123` | super_admin  |

## Checks & production

```powershell
npm run check      # TypeScript (tsc) — must pass with 0 errors
npm run build      # Vite client + bundled server into dist/
npm start          # production server (PORT env, default 5000)
```

## Notes

- `DATABASE_URL` selects the driver automatically: Neon URLs use the
  Neon serverless driver; any other PostgreSQL URL uses `pg`.
- High-value/external transactions (large transfers, wires, crypto,
  Zelle/PayPal deposits) create admin approvals; approving them in
  Admin → Approvals moves the money. Small internal transfers and
  bill payments settle immediately.
- Sessions use express-session's memory store in development; configure
  a persistent store (e.g. `connect-pg-simple`) for multi-process production.
