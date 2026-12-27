import test from "node:test"
import assert from "node:assert/strict"
import { PGlite } from "@electric-sql/pglite"
import { readFileSync } from "node:fs"
const read = (name) => readFileSync("database/" + name + ".sql", "utf8")
test("Photo storage, separate galleries, 100 recipes, access and rollback", async (t) => {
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
  const photo = (image = "YWJj") => call(chef, "media", { image })
  const save = (title, photos, kind = "recipe", id, version) =>
    call(chef, "save", {
      kind,
      stage: "draft",
      visibility: "private",
      data: { title, photos },
      id,
      version,
    })
  const shared = await photo()
  const profile = await save("Portfolio", [shared], "profile")
  const prior = await save("Legacy", [shared])
  await db.exec(read("06-photo-storage"))
  await assert.rejects(db.exec(read("06-photo-storage")))
  await db.exec("rollback")
  for (const role of ["anon", "authenticated", "service_role"]) {
    await db.exec("set role " + role)
    await assert.rejects(sql("select gi.gi_call(null,false,'media','{}')"))
    await assert.rejects(
      sql("select gi.before_photos(null,false,'media','{}')"),
    )
    if (role !== "service_role") await assert.rejects(photo())
    await db.exec("reset role")
  }
  await db.exec("set role service_role")
  await assert.rejects(call(null, "media", { image: "YWJj" }))
  await assert.rejects(call(owner, "media", { image: "YWJj" }))
  const dashboard = () => call(chef, "dashboard")
  const previous = await dashboard()
  assert.deepEqual(previous.photoStorage, { capacity: 80000000, used: 3 })
  assert.equal(
    previous.works.find((w) => w.id === profile).data.photos[0],
    shared,
  )
  await save(
    "Legacy updated",
    [shared],
    "recipe",
    prior,
    previous.works.find((w) => w.id === prior).updated,
  )
  await assert.rejects(save("Cannot reuse", [shared]), /conflict/)
  const ids = []
  for (let i = 0; i < 100; i++) {
    const id = await photo(Buffer.from("sample" + i).toString("base64"))
    ids.push(id)
    await save("Recipe " + i, [id])
  }
  const report = await dashboard()
  assert.equal(report.works.length, 102)
  for (let i = 0; i < 100; i++)
    assert.deepEqual(
      report.works.find((w) => w.data.title === "Recipe " + i).data.photos,
      [ids[i]],
    )
  const gallery = []
  for (let i = 0; i < 12; i++) gallery.push(await photo())
  await save("Long gallery", gallery)
  assert.equal((await dashboard()).media.length, 113)
  assert.equal(await call(rival, "image", { id: ids[0] }), null)
  await assert.rejects(call(rival, "deleteMedia", { id: ids[0] }))
  await assert.rejects(call(chef, "deleteMedia", { id: ids[0] }))
  await assert.rejects(
    call(rival, "save", {
      kind: "recipe",
      stage: "draft",
      visibility: "private",
      data: { title: "Not mine", photos: [ids[0]] },
    }),
  )
  const next = await photo()
  await call(chef, "deleteMedia", { id: next })
  assert.equal((await dashboard()).media.includes(next), false)
  await db.exec("reset role")
  const room = 80000000 - (await dashboard()).photoStorage.used
  await db.query(
    "insert into gi.media(owner,image) select m.id,decode(repeat('00',least(900000,$1::int-n*900000)),'hex') from gi.members m cross join generate_series(0,($1::int-1)/900000) n where uid=$2",
    [room, chef],
  )
  assert.equal((await dashboard()).photoStorage.used, 80000000)
  await assert.rejects(photo(), /quota/)
  await call(rival, "media", { image: "YWJj" })
  assert.deepEqual(
    await sql("select * from public.certificates order by id"),
    before,
  )
  await db.exec(read("06-rollback"))
  assert.equal((await dashboard()).works.length, 103)
  assert.equal((await dashboard()).photoStorage, undefined)
  await db.exec(read("06-photo-storage"))
  assert.equal((await dashboard()).photoStorage.used, 80000000)
})
