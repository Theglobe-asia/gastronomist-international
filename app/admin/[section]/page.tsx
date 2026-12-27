import { session } from "@/lib/club"
import { redirect } from "next/navigation"
import Desk from "@/components/club/Desk"
export const dynamic = "force-dynamic"
export default async function Admin({
  params,
}: {
  params: Promise<{ section: string }>
}) {
  const s = await session(true)
  if (!s?.admin || !s.mfa) redirect("/access")
  return <Desk admin section={(await params).section} />
}
