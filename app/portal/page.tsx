import { rpc, session } from "@/lib/club"
import { redirect } from "next/navigation"
import { Entry } from "@/components/club/Entry"
export const dynamic = "force-dynamic"
export default async function Portal() {
  const s = await session()
  if (s?.active) redirect("/portal/home")
  const instructions =
    process.env.GI_ENABLED === "true"
      ? await rpc("instructions").catch(() => null)
      : null
  return <Entry session={s} instructions={instructions} />
}
