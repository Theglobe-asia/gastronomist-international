import { NextRequest, NextResponse } from "next/server"
import { names, sessionCookies } from "./lib/portal-cookies"

// Refresh before server rendering, so a cold start after token expiry can
// go straight to the requested page. Authorization stays in the server handlers.
export async function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl
  if (pathname.startsWith("/portal/") && /\.(png|html)$/.test(pathname))
    return NextResponse.next()
  const api = pathname === "/api/club"
  const staff = api
    ? searchParams.get("area") === "admin"
    : pathname === "/access" || pathname.startsWith("/admin")
  const { access, refresh } = names(staff)
  const value = req.cookies.get(refresh)?.value
  if (
    !value ||
    req.cookies.get(access)?.value ||
    (api && searchParams.has("logout"))
  )
    return NextResponse.next()
  if (
    req.method === "POST" &&
    req.headers.get("origin") !== process.env.GI_ORIGIN
  )
    return NextResponse.next()
  const base = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_ANON_KEY
  const unavailable = () =>
    NextResponse.json(
      { error: "unavailable" },
      {
        status: 503,
        headers: { "Cache-Control": "private, no-store", "Retry-After": "5" },
      },
    )
  if (!base || !key) return unavailable()
  try {
    const res = await fetch(base + "/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: value }),
      cache: "no-store",
    })
    if (!res.ok) {
      if (![400, 401, 403].includes(res.status)) return unavailable()
      const response = NextResponse.next()
      response.cookies.delete(refresh)
      response.headers.set("Cache-Control", "private, no-store")
      return response
    }
    const grant = await res.json()
    if (
      !grant.access_token ||
      !grant.refresh_token ||
      !Number.isFinite(grant.expires_in)
    )
      return unavailable()
    const pairs = sessionCookies(staff, grant)
    for (const c of pairs) req.cookies.set(c.name, c.value)
    const response = NextResponse.next({ request: { headers: req.headers } })
    for (const c of pairs) response.cookies.set(c)
    response.headers.set("Cache-Control", "private, no-store")
    return response
  } catch {
    return unavailable()
  }
}
export const config = {
  matcher: [
    "/portal",
    "/portal/:section",
    "/admin",
    "/admin/:section",
    "/access",
    "/api/club",
  ],
}
