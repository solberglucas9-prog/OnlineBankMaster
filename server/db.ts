import { Pool as NeonPool, neonConfig } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-serverless";
import { Pool as PgPool } from "pg";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import ws from "ws";
import * as schema from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Copy .env.example to .env and set DATABASE_URL (see README preview steps).",
  );
}

const connectionString = process.env.DATABASE_URL;
const isNeon = /neon\.tech|neondatabase\.com/.test(connectionString);

let pool: any;
let db: any;

if (isNeon) {
  // Neon serverless driver (websocket) — used on Replit / Neon-hosted deployments.
  neonConfig.webSocketConstructor = ws;
  pool = new NeonPool({ connectionString });
  db = drizzleNeon(pool, { schema });
} else {
  // Plain PostgreSQL (local Docker, VPS, cPanel) via node-postgres.
  pool = new PgPool({ connectionString });
  db = drizzlePg(pool, { schema });
}

export { pool, db };
