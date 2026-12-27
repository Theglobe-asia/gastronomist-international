import { cookies } from "next/headers"
import { createHash } from "node:crypto"
import { getSupabaseAdmin } from "./supabaseAdmin"
import { names, sessionCookies, type Grant } from "./portal-cookies"
import { z } from "zod"
import {
  complete,
  maxIngredients,
  started,
  unitKeys,
  unmeasured,
  validQuantity,
} from "./recipe-ingredients"

export class Failure extends Error {}

export const email = z.string().trim().email().max(254).toLowerCase()
export const uuid = z.string().uuid()
const text = (n = 180) => z.string().trim().min(1).max(n)
const short = z.string().trim().max(500).default("")
const long = z.string().trim().max(5000).default("")
const reason = text(500)
const id = { id: uuid }
const why = { ...id, reason }
export const serial = text(40)
  .toUpperCase()
  .regex(/^[A-Z0-9-]{3,40}$/)
const issue = { ...why, serial, type: text(120) }
const url = z
  .string()
  .trim()
  .max(1024)
  .refine((s) => !s || (/^https:\/\/[^\s@]+$/i.test(s) && URL.canParse(s)))
  .default("")
const campaign = {
  banner: z.string().max(240000).regex(/^[A-Za-z0-9+/]*={0,2}$/).default(""),
  link_label: z.string().trim().max(120).default(""),
}
const article = z.object({
  title: text(),
  story: long,
  photos: z
    .array(uuid.toLowerCase())
    .refine((ids) => new Set(ids).size === ids.length)
    .default([]),
  specialties: short,
  experience: long,
  awards: long,
  qualifications: long,
  position: short,
  links: url,
  theme: z.enum(["noir", "ivory", "olive"]).default("noir"),
  order: z.enum(["story", "awards", "experience"]).default("story"),
  featured: z.array(uuid).max(6).default([]),
  cuisine: short,
  category: short,
  // Existing text recipes are still supported. New recipes use typed rows.
  ingredients: z
    .union([
      z.string().trim().max(5000),
      z
        .array(
          z
            .object({
              name: z.string().trim().max(500),
              quantity: z.string().trim().max(24),
              unit: z.union([z.enum(unitKeys), z.literal("")]),
            })
            .strict()
            .refine(
              (r) =>
                !r.quantity ||
                (!unmeasured(r.unit) && validQuantity(r.quantity)),
            ),
        )
        .max(maxIngredients)
        .transform((rows) => rows.filter(started)),
    ])
    .default(""),
  yield: short,
  prep: short,
  cook: short,
  equipment: long,
  steps: long,
  method: long,
  plating: long,
  service: long,
  allergens: short,
  tags: short,
  notes: long,
})
export const application = z.object({
  name: text(160),
  email,
  countryCode: text(20),
  phoneNumber: text(60),
  address: short,
  currentPosition: short,
  currentCompany: short,
  experience: short,
  reason: long,
})
const empty = z.object({}).strict()
export const inputs: Record<string, z.ZodTypeAny> = {
  dashboard: empty,
  inbox: empty,
  "admin.dashboard": empty,
  "admin.inbox": empty,
  "admin.export": empty,
  prefs: z.object({ language: z.enum(["en", "ru"]), digest: z.boolean() }),
  save: z
    .object({
      id: uuid.optional(),
      version: z.string().max(60).optional(),
      kind: z.enum(["profile", "recipe"]),
      stage: z.enum(["draft", "review", "archived"]),
      visibility: z.enum(["private", "members", "public"]),
      data: article,
    })
    .refine(
      (x) =>
        x.kind !== "recipe" ||
        x.stage !== "review" ||
        !!(
          x.data.steps &&
          x.data.allergens &&
          (typeof x.data.ingredients === "string"
            ? x.data.ingredients
            : x.data.ingredients.length && x.data.ingredients.every(complete))
        ),
    ),
  report: z.object(why),
  deleteMedia: z.object(id),
  read: z.object(id),
  seen: z.object(id),
  "admin.seen": z.object(id),
  thread: z.object({ subject: text(), category: text(80), body: text(5000) }),
  reply: z.object({ ...id, body: text(5000) }),
  "admin.thread": z.object({ recipient: uuid, subject: text(), body: long, url, ...campaign }).refine(v => !!(v.body || v.banner || v.url)),
  "admin.reply": z.object({ ...id, body: long, url, ...campaign }).refine(v => !!(v.body || v.banner || v.url)),
  "admin.close": z.object(id),
  "admin.pay": z.object({ ...why, evidence: text(500) }),
  "admin.reject": z.object(why),
  "admin.issue": z.object(issue),
  "admin.replace": z.object(issue),
  "admin.revoke": z.object(why),
  "admin.member": z.object({
    ...why,
    state: z.enum(["active", "suspended"]),
    segment: short,
  }),
  "admin.moderate": z.object({
    ...why,
    approve: z.boolean(),
    version: text(60),
  }),
  "admin.resolve": z.object(why),
  "admin.settings": z.object({
    accepting: z.boolean(),
    public_sharing: z.boolean(),
    help_en: long,
    help_ru: long,
    payment_en: long,
    payment_ru: long,
  }),
  "admin.role": z.object({ email, approve: z.boolean(), reason }),
  "admin.remove": z.object(why),
  "admin.post": z
    .object({
      kind: z.enum(["announcement", "news", "feature", "channel"]),
      ...campaign,
      ru_link_label: z.string().trim().max(120).default(""),
      title: text(),
      body: long,
      ru_title: short,
      ru_body: long,
      url,
      target: text(520),
      starts: z.union([z.literal(""), z.string().datetime()]),
    })
    .refine((v) =>
      v.kind === "announcement" || v.kind === "news" ? !!(v.body || v.banner || v.url) : !!v.url,
    ),
}
export type Actor = { id: string; token: string; mfa: boolean; factor?: string }
export async function rpc(op: string, p: unknown = {}, user?: Actor | null) {
  const { data, error } = await getSupabaseAdmin().rpc("gi_call", {
    actor: user?.id ?? null,
    mfa: !!user?.mfa,
    op,
    p,
  })
  if (error)
    throw new Failure(
      ["paused", "conflict", "quota", "denied", "empty"].includes(error.message)
        ? error.message
        : ["23505", "P0002", "23514"].includes(error.code)
          ? "conflict"
          : "unavailable",
    )
  return data
}
export function checkOrigin(req: Request) {
  const origin =
    process.env.GI_ORIGIN ||
    (process.env.NODE_ENV === "development" ? new URL(req.url).origin : "")
  if (
    !origin ||
    req.headers.get("origin") !== origin ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    throw new Failure("denied")
}
export async function limit(
  req: Request,
  action: string,
  max: number,
  scope?: string,
) {
  const source =
    scope ||
    req.headers.get("x-vercel-forwarded-for")?.split(",")[0] ||
    req.headers.get("x-real-ip") ||
    "shared"
  const key = createHash("sha256")
    .update(action + "|" + source)
    .digest("hex")
  const { data, error } = await getSupabaseAdmin().rpc("gi_limit", {
    k: key,
    maximum: max,
    seconds: 300,
  })
  if (error) throw new Failure("unavailable")
  if (!data) throw new Failure("limited")
}
export async function auth(path: string, body?: object, token?: string) {
  const key = process.env.SUPABASE_ANON_KEY
  const base = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!key || !base) throw new Failure("unavailable")
  const res = await fetch(base + "/auth/v1/" + path, {
    method: body ? "POST" : "GET",
    headers: {
      apikey: key,
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    cache: "no-store",
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok)
    throw new Failure(
      res.status === 429
        ? "limited"
        : res.status >= 500
          ? "unavailable"
          : "auth",
    )
  return res.status === 204 ? {} : res.json()
}
export async function current(staff = false): Promise<Actor | null> {
  const token = (await cookies()).get(names(staff).access)?.value
  if (!token) return null
  try {
    const user = await auth("user", undefined, token)
    if (!user.email_confirmed_at || !user.id) return null
    // Read assurance only after Supabase has authenticated this exact bearer.
    const claims = JSON.parse(
      Buffer.from(token.split(".")[1], "base64url").toString(),
    )
    if (claims.sub !== user.id || claims.exp * 1000 <= Date.now()) return null
    if (
      !uuid.safeParse(claims.session_id).success ||
      !(await rpc(
        "session.live",
        { sid: claims.session_id },
        { id: user.id, token, mfa: false },
      ))
    )
      return null
    return {
      token,
      id: user.id,
      mfa: claims.aal === "aal2",
      factor: user.factors?.find(
        (f: { status: string; factor_type: string }) =>
          f.status === "verified" && f.factor_type === "totp",
      )?.id,
    }
  } catch (e) {
    if (e instanceof Failure && e.message === "auth") return null
    throw e
  }
}
export async function session(staff = false) {
  const user = await current(staff)
  if (!user) return null
  return {
    ...(await rpc("session", {}, user)),
    mfa: user.mfa,
    factor: !!user.factor,
  }
}
export async function setSession(result: Grant, staff: boolean) {
  if (
    !result.access_token ||
    !result.refresh_token ||
    !Number.isFinite(result.expires_in)
  )
    throw new Failure("auth")
  const jar = await cookies()
  for (const cookie of sessionCookies(staff, result)) jar.set(cookie)
}
export async function signOut(staff: boolean) {
  const jar = await cookies()
  const { access, refresh } = names(staff)
  const token = jar.get(access)?.value
  const replacement = jar.get(refresh)?.value
  jar.delete(access)
  jar.delete(refresh)
  if (token) {
    try {
      await auth("logout?scope=local", {}, token)
      return
    } catch {
      /* access token may have just expired */
    }
  }
  if (replacement) {
    const grant = await auth("token?grant_type=refresh_token", {
      refresh_token: replacement,
    }).catch(() => null)
    if (grant?.access_token)
      await auth("logout?scope=local", {}, grant.access_token).catch(() => null)
  }
}
