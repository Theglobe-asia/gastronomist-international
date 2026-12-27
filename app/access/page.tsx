import { session } from "@/lib/club"
import { redirect } from "next/navigation"
import { Entry } from "@/components/club/Entry"
export const dynamic = "force-dynamic"
export default async function Access() {
  const s = await session(true)
  if (s?.admin && s.mfa) redirect("/admin/home")
  return <Entry session={s} admin />
}
