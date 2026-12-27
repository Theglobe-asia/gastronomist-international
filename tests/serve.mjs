// Local test harness. No credentials and no outbound Supabase calls.
import { PGlite } from "@electric-sql/pglite"
import { readFileSync } from "node:fs"
import { createServer } from "node:http"
import { spawn } from "node:child_process"
const db = new PGlite()
const admin = crypto.randomUUID(),
  chef = crypto.randomUUID(),
  legacy = crypto.randomUUID()
const ids = {
  "gastronomist.intl@gmail.com": admin,
  "chef@example.test": chef,
  "legacy@example.test": legacy,
}
await db.exec(`create schema auth;create role anon;create role authenticated;create role service_role bypassrls;
create table auth.sessions(id uuid primary key,user_id uuid);
create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);
create table public.certificates(id uuid primary key default gen_random_uuid(), holder_name text not null,serial_number text not null unique,certificate_type text not null,issue_date date not null,status text not null default 'verified' check(status in ('verified','expired','revoked')),created_at timestamptz not null default now(),updated_at timestamptz not null default now());
insert into public.certificates(holder_name,serial_number,certificate_type,issue_date) values('Local Chef','DEMO-1','Chef',current_date),('Existing Chef','DEMO-2','Chef',current_date);`)
for (const [mail, uid] of Object.entries(ids))
  await db.query("insert into auth.users values($1,$2,now())", [uid, mail])
await db.exec(readFileSync("database/01-install.sql", "utf8"))
for (const file of ["04-fixed-owner", "05-member-access", "06-photo-storage"])
  await db.exec(readFileSync("database/" + file + ".sql", "utf8"))
await db.exec(
  "grant select,insert,delete on auth.sessions to service_role; grant usage on schema auth to service_role",
)
await db.exec(
  `insert into gi.members(uid,certificate)select '${chef}',id from public.certificates where serial_number='DEMO-1';set role service_role`,
)
const sessions = new Map()
const refreshes = new Map()
const challenges = new Set()
async function login(sub, aal = "aal1", sid = crypto.randomUUID()) {
  await db.query(
    "insert into auth.sessions values($1,$2) on conflict do nothing",
    [sid, sub],
  )
  const refresh_token = crypto.randomUUID()
  const token =
    "fixture." +
    Buffer.from(
      JSON.stringify({
        sub,
        aal,
        session_id: sid,
        exp: Date.now() / 1000 + 3600,
      }),
    ).toString("base64url") +
    "." +
    crypto.randomUUID()
  sessions.set(token, { sub, aal, sid })
  refreshes.set(refresh_token, { sub, aal, sid })
  return {
    user: { id: sub },
    refresh_token,
    access_token: token,
    expires_in: 3600,
  }
}
const server = createServer(async (req, res) => {
  const done = (o, code = 200) => {
    res.writeHead(code, { "Content-Type": "application/json" })
    res.end(JSON.stringify(o))
  }
  try {
    const path = req.url.split("?")[0]
    const current = sessions.get(req.headers.authorization?.slice(7)),
      uid = current?.sub
    let raw = ""
    for await (const part of req) raw += part
    const p = JSON.parse(raw || "{}")
    if (path === "/auth/v1/otp") {
      challenges.add(p.email)
      return done({})
    }
    if (path === "/auth/v1/logout" && uid) {
      await db.query("delete from auth.sessions where id=$1", [current.sid])
      for (const [key, r] of refreshes)
        if (r.sid === current.sid) refreshes.delete(key)
      return done({})
    }
    if (path === "/auth/v1/token") {
      const r = refreshes.get(p.refresh_token)
      if (!r) return done({}, 400)
      return done(await login(r.sub, r.aal, r.sid))
    }
    if (
      path === "/auth/v1/verify" &&
      ids[p.email] &&
      p.token === "123456" &&
      challenges.delete(p.email)
    )
      return done(await login(ids[p.email]))
    if (path === "/auth/v1/user" && uid)
      return done({
        id: uid,
        email_confirmed_at: "fixture",
        factors: [{ id: admin, status: "verified", factor_type: "totp" }],
      })
    if (path.endsWith("/challenge") && uid) return done({ id: admin })
    if (path.endsWith("/verify") && uid && p.code === "654321")
      return done(await login(uid, "aal2", current.sid))
    if (path === "/rest/v1/rpc/gi_call")
      return done(
        (
          await db.query("select public.gi_call($1,$2,$3,$4) as r", [
            p.actor,
            p.mfa,
            p.op,
            JSON.stringify(p.p),
          ])
        ).rows[0].r,
      )
    if (path === "/rest/v1/rpc/gi_limit")
      return done(
        (
          await db.query("select public.gi_limit($1,$2,$3) as r", [
            p.k,
            p.maximum,
            p.seconds,
          ])
        ).rows[0].r,
      )
    done({}, 401)
  } catch (e) {
    console.error(e.message)
    done({ message: e.message, code: e.code }, 400)
  }
})
await new Promise((r) => server.listen(3414, "127.0.0.1", r))
const app = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3415"],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      SUPABASE_URL: "http://127.0.0.1:3414",
      SUPABASE_ANON_KEY: "test-only",
      SUPABASE_SERVICE_ROLE_KEY: "test-only",
      GI_ORIGIN: "http://127.0.0.1:3415",
      GI_ENABLED: "true",
      RESEND_API_KEY: "",
    },
  },
)
app.on("exit", (n) => process.exit(n || 0))
for (const sig of ["SIGINT", "SIGTERM"])
  process.on(sig, () => {
    app.kill()
    server.close()
  })
