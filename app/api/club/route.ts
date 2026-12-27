import { NextResponse } from "next/server"

import { z } from "zod"
import sharp from "sharp"
import {
  auth,
  current,
  checkOrigin,
  signOut,
  serial,
  Failure,
  rpc,
  inputs,
  setSession,
  limit,
  email,
  uuid,
} from "@/lib/club"

export const dynamic = "force-dynamic"
const nocache = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
}
function reply(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: nocache })
}
function failure(e: unknown) {
  const code =
    e instanceof Failure
      ? e.message
      : e instanceof z.ZodError || e instanceof SyntaxError
        ? "invalid"
        : "unavailable"
  return reply(
    { error: code },
    code === "denied"
      ? 403
      : code === "limited"
        ? 429
        : code === "unavailable"
          ? 503
          : 400,
  )
}
export async function GET(req: Request) {
  try {
    const id = uuid.parse(new URL(req.url).searchParams.get("image"))
    const image = await rpc(
      "image",
      { id },
      await current(new URL(req.url).searchParams.get("area") === "admin"),
    )
    if (!image) return reply({}, 404)
    return new Response(new Uint8Array(Buffer.from(image, "base64")), {
      headers: { ...nocache, "Content-Type": "image/webp" },
    })
  } catch (e) {
    return failure(e)
  }
}
export async function POST(req: Request) {
  try {
    checkOrigin(req)
    const type = req.headers.get("content-type") || ""
    const size = Number(req.headers.get("content-length") || 0)
    if (type.startsWith("image/")) {
      const user = await current()
      if (!user || !(await rpc("session", {}, user)).active)
        throw new Failure("denied")
      await limit(req, "media", 18, user.id)
      if (size > 4000000) throw new Failure("invalid")
      const raw = Buffer.from(await req.arrayBuffer())
      if (raw.length > 4000000) throw new Failure("invalid")
      let image: Buffer
      try {
        const src = sharp(raw, { limitInputPixels: 24000000, failOn: "error" })
        const meta = await src.metadata()
        if (
          !["png", "jpeg", "webp"].includes(meta.format || "") ||
          (meta.pages || 1) > 1
        )
          throw Error()
        image = await src
          .rotate()
          .resize({
            width: 1600,
            height: 1600,
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({ quality: 84 })
          .toBuffer()
        if (image.length > 900000) throw Error()
      } catch {
        throw new Failure("invalid")
      }
      return reply(
        await rpc("media", { image: image.toString("base64") }, user),
      )
    }
    if (size > 120000 || !type.startsWith("application/json"))
      throw new Failure("invalid")
    const { op, p } = z
      .object({
        op: z.string().max(40),
        p: z.record(z.string(), z.unknown()).default({}),
      })
      .parse(await req.json())
    const staff = new URL(req.url).searchParams.get("area") === "admin"
    if (op === "logout") {
      await signOut(staff)
      return reply(true)
    }
    if (op === "otp" || op === "login") {
      await limit(req, op, 24)
      const lookup = op === "otp"
      const statusOnly = !staff && p.statusOnly === true
      let address: string
      let number = ""
      if (staff || statusOnly) {
        address = email.parse(p.email)
        if (staff && address !== "gastronomist.intl@gmail.com")
          throw new Failure("denied")
      } else {
        number = serial.parse(
          typeof p.serial === "string" ? p.serial.replace(/\s/g, "") : p.serial,
        )
        await limit(req, op + "-serial", lookup ? 10 : 8, number)
        const target = await rpc("member.address", { serial: number })
        if (!target) throw new Failure("membership")
        if (!target.email && !p.email && lookup)
          return reply({ needsEmail: true })
        // Only an unbound original certificate can register a new email.
        // Ignore attempted substitutions for existing accounts and issued applications.
        address = email.parse(target.email || p.email)
      }
      await limit(req, op, lookup ? 4 : 8, address)
      if (lookup) {
        await auth("otp", { email: address, create_user: true })
        return reply({ sent: true })
      }
      const code = z
        .string()
        .trim()
        .regex(/^\d{6,10}$/)
        .parse(p.code)
      const grant = await auth("verify", {
        type: "email",
        email: address,
        token: code,
      })
      const actor = {
        id: uuid.parse(grant.user?.id),
        token: grant.access_token,
        mfa: false,
      }
      try {
        if (statusOnly) {
          const result = await rpc("session", {}, actor)
          await auth("logout?scope=local", {}, grant.access_token).catch(
            () => null,
          )
          return reply({ application: result.application })
        }
        if (staff) {
          if (!(await rpc("session", {}, actor)).admin)
            throw new Failure("denied")
        } else {
          await rpc("member.activate", { serial: number }, actor)
        }
        await setSession(grant, staff)
        return reply(true)
      } catch (e) {
        await auth("logout?scope=local", {}, grant.access_token).catch(
          () => null,
        )
        throw e
      }
    }
    const user = await current(staff)
    if (!user) throw new Failure("denied")
    if (staff !== (op.startsWith("admin.") || op === "enroll" || op === "mfa"))
      throw new Failure("denied")
    if (op === "enroll" || op === "mfa") {
      await limit(req, "mfa", 10, user.id)
      if (!(await rpc("session", {}, user)).admin) throw new Failure("denied")
      if (op === "enroll") {
        if (user.factor) throw new Failure("conflict")
        const f = await auth(
          "factors",
          { factor_type: "totp", issuer: "Gastronomist International" },
          user.token,
        )
        return reply({ id: f.id, secret: f.totp.secret })
      }
      const factor = user.factor || uuid.parse(p.factor)
      const code = z
        .string()
        .regex(/^\d{6}$/)
        .parse(p.code)
      const challenge = await auth(
        "factors/" + factor + "/challenge",
        {},
        user.token,
      )
      await setSession(
        await auth(
          "factors/" + factor + "/verify",
          { challenge_id: challenge.id, code },
          user.token,
        ),
        true,
      )
      return reply(true)
    }
    if (!Object.hasOwn(inputs, op)) throw new Failure("invalid")
    if (op === "reply" || op === "thread" || op === "report") {
      await limit(req, op, 24, user.id)
      await limit(req, op, 55)
    }
    return reply(await rpc(op, inputs[op].parse(p), user))
  } catch (e) {
    return failure(e)
  }
}
