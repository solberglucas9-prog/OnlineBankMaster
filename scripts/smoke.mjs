// Smoke test: health + login + accounts. Usage: npm run smoke
// Env overrides: SMOKE_BASE (default http://localhost:5000), SMOKE_USER, SMOKE_PASSWORD
const base = process.env.SMOKE_BASE || "http://localhost:5000";
const username = process.env.SMOKE_USER || "demo";
const password = process.env.SMOKE_PASSWORD || "demo123";

let fails = 0;
function check(name, cond, extra) {
  console.log(`${cond ? "PASS" : "FAIL"} ${name}${extra ? " — " + extra : ""}`);
  if (!cond) fails++;
}

const health = await fetch(base + "/api/health").then(async (r) => ({ status: r.status, json: await r.json().catch(() => ({})) }));
check("GET /api/health", health.status === 200 && health.json.status === "ok" && health.json.database === "ok", JSON.stringify(health.json));

const loginRes = await fetch(base + "/api/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ username, password }),
});
const cookie = loginRes.headers.get("set-cookie")?.split(";")[0] || "";
check("POST /api/auth/login", loginRes.status === 200 && !!cookie, `status ${loginRes.status}`);

const accountsRes = await fetch(base + "/api/accounts", { headers: { Cookie: cookie } });
const accounts = await accountsRes.json().catch(() => null);
check("GET /api/accounts (authed)", accountsRes.status === 200 && Array.isArray(accounts), `status ${accountsRes.status}, accounts ${accounts?.length}`);

const anonRes = await fetch(base + "/api/accounts");
check("GET /api/accounts (anon) 401", anonRes.status === 401, `status ${anonRes.status}`);

console.log(fails === 0 ? "SMOKE OK" : `SMOKE FAILED (${fails})`);
process.exit(fails ? 1 : 0);
