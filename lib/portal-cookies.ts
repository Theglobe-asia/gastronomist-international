// A member and an administrator can use the same browser independently.
export const names = (staff: boolean) => {
  const prefix = staff ? "gi_staff_" : "gi_"
  return { access: prefix + "access", refresh: prefix + "refresh" }
}
export type Grant = {
  access_token: string
  refresh_token: string
  expires_in: number
}
export function sessionCookies(staff: boolean, grant: Grant) {
  const secure = process.env.GI_ORIGIN?.startsWith("https://") ?? true
  const { access, refresh } = names(staff)
  const options = {
    httpOnly: true,
    path: "/",
    secure,
    sameSite: "lax" as const,
  }
  const ttl = Math.max(
    1,
    grant.expires_in - Math.min(90, Math.floor(grant.expires_in / 4)),
  )
  return [
    { name: access, value: grant.access_token, ...options, maxAge: ttl },
    {
      name: refresh,
      value: grant.refresh_token,
      ...options,
      maxAge: 365 * 24 * 60 * 60,
    },
  ]
}
