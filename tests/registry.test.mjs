import test from "node:test"
import assert from "node:assert/strict"
import { PGlite } from "@electric-sql/pglite"
import { readFileSync } from "node:fs"
const read = (file) =>
  readFileSync(new URL("../database/" + file + ".sql", import.meta.url), "utf8")
test("migration, access policies, activation, editing, privacy, moderation, messaging and revocation", async (t) => {
  const db = new PGlite()
  t.after(() => db.close())
  const [admin, user, other, third, legacy] = Array.from({ length: 5 }, () =>
    crypto.randomUUID(),
  )
  await db.exec(`create schema auth;create role anon;create role authenticated;create role service_role bypassrls;
 create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);
 insert into auth.users values('${admin}','admin@example.test',now()),('${user}','chef@example.test',now()),('${other}','other@example.test',now()),('${third}','third@example.test',now());
 create table public.certificates(id uuid primary key default gen_random_uuid(), holder_name text not null,serial_number text not null unique,certificate_type text not null,issue_date date not null,status text not null default 'verified' check(status in ('verified','expired','revoked')),created_at timestamptz not null default now(),updated_at timestamptz not null default now());
 grant all on public.certificates to anon,authenticated,service_role;
 insert into public.certificates(id,holder_name,serial_number,certificate_type,issue_date) values('${legacy}','Legacy','OLD-1','Member',current_date);`)
  const snap = async () =>
    JSON.stringify((await db.query("select * from public.certificates")).rows)
  const before = await snap()
  await db.exec(read("01-install"))
  assert.equal(before, await snap())
  await db.exec(
    read("02-owner").replace("REPLACE_WITH_VERIFIED_AUTH_UUID", admin),
  )
  const call = async (uid, action, p = {}, mfa = false) =>
    (
      await db.query("select public.gi_call($1,$2,$3,$4) as result", [
        uid,
        mfa,
        action,
        JSON.stringify(p),
      ])
    ).rows[0].result
  const a = (action, p) => call(admin, "admin." + action, p, true)
  const dashboard = () => a("dashboard")
  const u = (action, p) => call(user, action, p)
  await db.exec("set role anon")
  await assert.rejects(dashboard)
  await assert.rejects(db.query("select * from gi.members"))
  await db.exec("reset role;set role service_role")
  await assert.rejects(call(admin, "admin.dashboard"))
  await assert.rejects(u("admin.dashboard"))
  await assert.rejects(u("dashboard"))
  await u("claim", { serial: "OLD-1" })
  const claim = (await dashboard()).claims[0]
  assert(!(await u("session")).active)
  await a("claim", { id: claim.id, approve: true, reason: "verified" })
  assert((await u("session")).active)
  await call(third, "claim", { serial: "OLD-1" })
  assert(!(await call(third, "session")).active)
  const application = { name: "Chef", email: "other@example.test" }
  const { id } = await call(null, "apply", application)
  assert(!(await call(null, "apply", application)).created)
  const issue = { id, serial: "NEW-1", type: "Member" }
  await assert.rejects(a("issue", issue))
  await a("pay", { id, evidence: "verified" })
  await assert.rejects(a("issue", { ...issue, serial: "OLD-1" }))
  await a("issue", issue)
  await call(other, "claim", { serial: "NEW-1" })
  await a("claim", {
    id: (await dashboard()).claims.find((c) => c.uid === other).id,
    approve: true,
  })
  const view = () => call(other, "dashboard")
  assert.equal((await view()).directory.length, 2)
  assert(!JSON.stringify((await view()).directory).includes("example.test"))
  const photo = await u("media", { image: "YWJj" })
  assert.equal(await call(other, "image", { id: photo }), null)
  const work = {
    kind: "recipe",
    data: { title: "Saffron", photos: [photo] },
    stage: "draft",
    visibility: "members",
  }
  const recipe = await u("save", work)
  assert.equal((await view()).shared, null)
  const version = (await u("dashboard")).works[0].updated
  await assert.rejects(call(other, "save", { ...work, id: recipe, version }))
  await u("save", { ...work, id: recipe, version, stage: "review" })
  const revision = (await dashboard()).works[0]
  await a("moderate", {
    id: recipe,
    version: revision.updated,
    approve: true,
    reason: "ok",
  })
  assert.equal((await view()).shared.length, 1)
  assert.equal(await call(other, "image", { id: photo }), "YWJj")
  assert.equal(await call(null, "public", { id: recipe }), null)
  await call(other, "report", { id: recipe, reason: "review" })
  await a("resolve", { id: (await dashboard()).reports[0].id })
  await u("thread", { subject: "support", category: "account", body: "help" })
  const thread = (await a("inbox"))[0].id
  assert.deepEqual(await call(other, "inbox"), [])
  await assert.rejects(call(other, "reply", { id: thread, body: "wrong" }))
  await a("reply", { id: thread, body: "response" })
  await u("seen", { id: thread })
  assert((await u("inbox"))[0].messages[1].seen)
  const mid = (await u("session")).member
  await a("post", {
    kind: "announcement",
    title: "Test",
    body: "Hello",
    target: "member:" + mid,
  })
  const post = (await dashboard()).posts.find((p) => p.kind === "announcement")
  assert.equal(post.assigned, 1)
  assert(!(await view()).posts.some((p) => p.id === post.id))
  await u("read", { id: post.id })
  assert.equal((await dashboard()).posts.find((p) => p.id === post.id).seen, 1)
  await a("member", { id: mid, state: "suspended", segment: "test" })
  await assert.rejects(u("dashboard"))
  assert.equal((await view()).shared, null)
  await a("member", { id: mid, state: "active", segment: "test" })
  await a("revoke", { id: legacy })
  await assert.rejects(u("dashboard"))
  await a("replace", { id: mid, serial: "NEW-2", type: "Member" })
  assert.equal((await u("dashboard")).member.serial, "NEW-2")
  const settings={accepting:true,public_sharing:true,help_en:"Help",help_ru:"Помощь",payment_en:"Manual review"}
  await a("settings",settings)
  assert.equal((await call(null,"instructions")).en,settings.payment_en)
  const publish={...work,stage:"review",visibility:"public"}
  const shared=await u("save",publish)
  const pending=(await dashboard()).works.find(w=>w.id===shared)
  assert.equal(await call(null,"public",{id:shared}),null)
  await a("moderate",{id:shared,version:pending.updated,approve:true,reason:"ok"})
  assert.equal((await call(null,"public",{id:shared})).work.id,shared)
  assert.equal(await call(null,"image",{id:photo}),"YWJj")
  await a("settings",{...settings,public_sharing:false,accepting:false})
  assert.equal(await call(null,"public",{id:shared}),null)
  assert.equal(await call(null,"image",{id:photo}),null)
  await assert.rejects(call(null,"apply",{name:"Closed",email:"closed@example.test"}))
  await a("role",{approve:true,email:"other@example.test",reason:"test"})
  await assert.rejects(call(other,"admin.dashboard"))
  assert((await call(other,"admin.dashboard",{},true)).admins.length===2)
  await a("role",{approve:false,email:"other@example.test",reason:"test"})
  await assert.rejects(call(other,"admin.dashboard",{},true))
  await a("post",{kind:"announcement",title:"Future",body:"Later",starts:"2099-01-01T00:00:00Z",target:"all"})
  assert(!(await view()).posts.some(r=>r.title==="Future"))
  const limited=async()=> (await db.query("select public.gi_limit('local-test',1,60) as result")).rows[0].result
  assert.equal(await limited(),true)
  assert.equal(await limited(),false)
  await db.exec("reset role")
  assert.equal((await db.query(read("03-verify"))).rows[0].broken_links,0)
  await db.exec(read("rollback"))
  await db.exec("set role service_role")
  await assert.rejects(dashboard)
})
