import test from "node:test"
import assert from "node:assert/strict"
import { PGlite } from "@electric-sql/pglite"
import { readFileSync } from "node:fs"
const read = (name) => readFileSync("database/" + name + ".sql", "utf8")
test("05 · self-registration, email binding, isolation, replacement, suspension and rollback", async (t) => {
  const db = new PGlite()
  t.after(() => db.close())
  const [owner, chef, rival, pending] = Array.from({ length: 4 }, () =>
    crypto.randomUUID(),
  )
  const sql = async (s, p = []) => (await db.query(s, p)).rows
  const call = async (actor, op, p = {}, mfa = false) =>
    (
      await sql("select public.gi_call($1,$2,$3,$4) as v", [
        actor,
        mfa,
        op,
        JSON.stringify(p),
      ])
    )[0].v
  const admin = (op, p) => call(owner, "admin." + op, p, true)
  const activate = (id, serial) => call(id, "member.activate", { serial })
  const addr = (serial) => call(null, "member.address", { serial })
  await db.exec(`create schema auth;create role anon;create role authenticated;create role service_role bypassrls;
 create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);
 create table auth.sessions(id uuid primary key,user_id uuid);
 create table public.certificates(id uuid primary key default gen_random_uuid(), holder_name text not null,serial_number text not null unique,certificate_type text not null,issue_date date not null,status text not null default 'verified',created_at timestamptz default now(),updated_at timestamptz default now());
 insert into public.certificates(holder_name,serial_number,certificate_type,issue_date,status)
 select 'Chef '||n,'GI-'||n,'Member',current_date,case when n=22 then 'expired' when n=23 then 'revoked' else 'verified' end from generate_series(1,23) n;
 insert into auth.users values('${owner}','gastronomist.intl@gmail.com',now()),('${chef}','chef@example.test',now()),('${rival}','rival@example.test',now()),('${pending}','pending@example.test',null);`)
  const before = await sql("select * from public.certificates order by id")
  await db.exec(read("01-install"))
  await db.exec(read("04-fixed-owner"))
  await call(owner, "session")
  await call(rival, "claim", { serial: "GI-1" })
  await db.exec(read("05-member-access"))
  await assert.rejects(db.exec(read("05-member-access")))
  await db.exec("rollback")
  for (const role of ["anon", "authenticated"]) {
    await db.exec("set role " + role)
    await assert.rejects(addr("GI-1"))
    await assert.rejects(sql("select * from gi.access_list"))
    await db.exec("reset role")
  }
  await db.exec("set role service_role")
  assert.equal(await call(null, "access.version"), "access-05")
  await assert.rejects(sql("select gi.before_access(null,true,'session','{}')"))
  await assert.rejects(call(chef, "claim", { serial: "GI-1" }))
  await assert.rejects(admin("claim", {}))
  await assert.rejects(call(owner, "admin.dashboard"))
  await assert.rejects(call(chef, "admin.dashboard", {}, true))
  assert.equal((await admin("dashboard")).claims.length, 21)
  for (const serial of ["GI-NO", "GI-22", "GI-23"]) {
    assert.equal(await addr(serial), null)
    await assert.rejects(activate(chef, serial))
  }
  await assert.rejects(activate(pending, "GI-1"))
  assert.deepEqual(await addr("GI-1"), { email: null })
  assert.deepEqual(await activate(chef, "g i-1"), {
    activated: true,
    name: "Chef 1",
  })
  assert.equal((await activate(chef, "GI-1")).activated, false)
  await assert.rejects(activate(rival, "GI-1"))
  await assert.rejects(activate(chef, "GI-2"))
  assert.deepEqual(await addr("GI-1"), { email: "chef@example.test" })
  const dash = await admin("dashboard")
  assert.equal(dash.members.length, 1)
  assert.equal(dash.log.filter((l) => l.action === "member.activate").length, 1)
  const id = dash.members[0].id
  await admin("member", { id, segment: "", state: "suspended", reason: "test" })
  assert.equal(await addr("GI-1"), null)
  await assert.rejects(activate(chef, "GI-1"))
  await admin("member", { id, segment: "", state: "active", reason: "test" })
  await db.exec("reset role")
  assert.deepEqual(
    await sql("select * from public.certificates order by id"),
    before,
  )
  await db.exec("set role service_role")
  const app = await call(null, "apply", {
    name: "Rival",
    email: "rival@example.test",
  })
  await admin("pay", { id: app.id, evidence: "local-test", reason: "test" })
  await admin("issue", {
    id: app.id,
    serial: "NEW-1",
    type: "Member",
    reason: "test",
  })
  assert.equal((await addr("NEW-1")).email, "rival@example.test")
  await assert.rejects(activate(owner, "NEW-1"))
  assert.equal((await activate(rival, "NEW-1")).name, "Rival")
  await admin("replace", {
    id,
    serial: "NEW-2",
    type: "Member",
    reason: "test",
  })
  assert.equal(await addr("GI-1"), null)
  assert.equal((await activate(chef, "NEW-2")).activated, false)
  await admin("revoke", {
    id: (await admin("dashboard")).members.find((m) => m.id === id).certificate,
    reason: "test",
  })
  assert.equal(await addr("NEW-2"), null)
  await assert.rejects(activate(chef, "NEW-2"))
  await db.exec("reset role")
  await db.exec(read("05-rollback"))
  assert.equal((await call(rival, "session")).active, true)
  await db.exec(read("05-member-access"))
  assert.equal((await call(rival, "session")).active, true)
})
