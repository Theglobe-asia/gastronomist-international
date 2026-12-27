import test from "node:test"
import assert from "node:assert/strict"
import { PGlite } from "@electric-sql/pglite"
import { readFileSync } from "node:fs"

const read = file => readFileSync(new URL("../database/" + file + ".sql",import.meta.url),"utf8")
test("verified fixed owner, single binding, MFA and access isolation", async t => {
  const db = new PGlite()
  t.after(() => db.close())
  const owner = crypto.randomUUID(), other = crypto.randomUUID()
  const address = "gastronomist.intl@gmail.com"
  const rows = async sql => (await db.query(sql)).rows
  const call = async (uid, op="session", mfa=false, p={}) =>
    (await db.query("select public.gi_call($1,$2,$3,$4) as result",[uid,mfa,op,JSON.stringify(p)])).rows[0].result
  await db.exec(`create schema auth;
    create role anon; create role authenticated; create role service_role bypassrls;
    create table auth.users(id uuid primary key,email text unique,email_confirmed_at timestamptz);
    create table public.certificates(id uuid primary key default gen_random_uuid(),
      holder_name text not null, serial_number text unique not null, certificate_type text not null,
      issue_date date not null, status text not null default 'verified' check(status in ('verified','expired','revoked')),
      created_at timestamptz default now(), updated_at timestamptz default now());
    grant all on public.certificates to anon,authenticated,service_role;
    insert into public.certificates(holder_name,serial_number,certificate_type,issue_date)
      select 'Example', 'GI-'||n,'Member',current_date from generate_series(1,23) n;`)
  const snapshot = () => rows("select * from public.certificates order by id")
  const before = await snapshot()
  await db.exec(read("01-install"))
  await db.exec(read("04-fixed-owner"))
  await assert.rejects(db.exec(read("04-fixed-owner")), /already installed/)
  await db.exec("rollback")
  await db.query("insert into auth.users values($1,$2,null),($3,'other@example.test',now())",[owner,address.toUpperCase(),other])
  for (const role of ["anon","authenticated"]) {
    await db.exec("set role " + role)
    await assert.rejects(call(owner,"session",true))
    await db.exec("reset role")
  }
  await db.exec("set role service_role")
  await assert.rejects(db.query("select gi.gi_call($1,true,'session','{}')",[owner]))
  await assert.rejects(call(owner), /denied/)
  assert.equal((await call(other,"session",true,{email:address})).admin,false)
  await db.exec("reset role")
  assert.deepEqual(await rows("select * from gi.admins"),[])
  await db.query("update auth.users set email_confirmed_at=now() where id=$1",[owner])
  await db.exec("set role service_role")
  for(let i=0;i<2;i++) assert.equal((await call(owner)).admin,true)
  await assert.rejects(call(owner,"admin.dashboard"), /denied/)
  await assert.rejects(call(other,"admin.dashboard",true),/denied/)
  await assert.rejects(call(owner,"admin.role",true,{email:"other@example.test",approve:true}),/denied/)
  await assert.rejects(call(owner,"admin.role",true,{email:address,approve:false}),/denied/)
  const dash=await call(owner,"admin.dashboard",true)
  assert.deepEqual(dash.admins,[{id:owner,email:address.toUpperCase()}])
  assert.equal(dash.log.filter(item=>item.action==="bootstrap").length,1)
  assert.equal(dash.certificates.length,23)
  await db.exec("reset role")
  const flags=(await db.query(read("03-verify"))).rows[0]
  assert(flags.owner_present && flags.anonymous_blocked && flags.direct_user_blocked && flags.service_available)
  await db.query("update auth.users set email='changed@example.test' where id=$1",[owner])
  await db.query("update auth.users set email=$1 where id=$2",[address,other])
  await db.exec("set role service_role")
  await assert.rejects(call(owner,"admin.dashboard",true),/denied/)
  assert.equal((await call(other)).admin,false)
  await assert.rejects(call(other,"admin.dashboard",true),/denied/)
  await db.exec("reset role")
  assert.deepEqual(await snapshot(),before)
  await db.exec(read("rollback"))
  await db.exec("set role service_role")
  await assert.rejects(call(other))
})
