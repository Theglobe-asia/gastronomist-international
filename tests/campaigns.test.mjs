import test from "node:test"
import assert from "node:assert/strict"
import { PGlite } from "@electric-sql/pglite"
import { readFileSync } from "node:fs"
const read = (name) => readFileSync("database/" + name + ".sql", "utf8")
test("Campaign publication, image access, private messages and preservation", async (t) => {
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
  await db.exec(read("05-member-access"))
  await activate(chef, "GI-1")
  await activate(rival, "GI-2")
  await db.exec(read("06-photo-storage"))
  await db.exec(read("07-campaigns"))
  const member = (await call(chef,"dashboard")).member.id
  const banner = Buffer.from("sample-banner").toString("base64")
  const post = {kind:"announcement", title:"Campaign", body:"Read our story", ru_title:"", ru_body:"", url:"https://example.test/story", target:"member:"+member, starts:"", banner, link_label:"Read the story",ru_link_label:"Читать"}
  await db.exec("set role service_role")
  await assert.rejects(call(chef,"admin.post",post,true),/denied/)
  await assert.rejects(call(owner,"admin.post",post,false),/denied/)
  await admin("post",post)
  const item=(await call(chef,"dashboard")).posts.find(x=>x.title==="Campaign")
  assert.equal(item.has_banner,true)
  assert.equal(item.link_label,"Read the story")
  assert.equal(item.banner,undefined)
  assert.equal(await call(chef,"campaign.image",{id:item.id}),banner)
  assert.equal(await call(rival,"campaign.image",{id:item.id}),null)
  assert.equal(await call(null,"campaign.image",{id:item.id}),null)
  assert.equal(await call(owner,"campaign.image",{id:item.id}),null)
  assert.equal(await call(owner,"campaign.image",{id:item.id},true),banner)
  await admin("post",{...post,title:"Future",starts:"2099-01-01T00:00:00Z"})
  const future=(await admin("dashboard")).posts.find(x=>x.title==="Future")
  assert.equal(await call(chef,"campaign.image",{id:future.id}),null)
  await assert.rejects(call(owner,"admin.thread",{recipient:member,subject:"Private",body:"Hi",banner},false),/denied/)
  await admin("thread",{recipient:member,subject:"Private",body:"Hi",banner,url:"https://example.test",link_label:"Visit"})
  const thread=(await call(chef,"inbox")).find(x=>x.subject==="Private")
  assert.equal(thread.messages[0].has_banner,true)
  assert.equal(await call(chef,"campaign.image",{id:thread.messages[0].id}),banner)
  assert.equal(await call(rival,"campaign.image",{id:thread.messages[0].id}),null)
  await admin("reply",{id:thread.id,body:"Follow up",banner})
  const reply=(await call(chef,"inbox")).find(x=>x.id===thread.id).messages[1]
  assert.equal(await call(chef,"campaign.image",{id:reply.id}),banner)
  await admin("remove",{id:item.id,reason:"Test"})
  assert.equal(await call(chef,"campaign.image",{id:item.id}),null)
  await db.exec("reset role")
  assert.deepEqual(await sql("select * from public.certificates order by id"),before)
  assert.equal((await sql("select count(*)::int as n from gi.campaign_banners where post is null and message is null"))[0].n,0)
  for(const role of ["anon","authenticated","service_role"]){
    await db.exec("set role "+role)
    await assert.rejects(sql("select * from gi.campaign_banners"))
    await assert.rejects(sql("select gi.gi_call(null,false,'campaign.image','{}')"))
    await db.exec("reset role")
  }
})
