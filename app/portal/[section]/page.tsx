import { session } from "@/lib/club"
import { redirect } from "next/navigation"
import Desk from "@/components/club/Desk"
export const dynamic = "force-dynamic"
export default async function Private({
  params,
}: {
  params: Promise<{ section: string }>
}) {
  const s = await session()
  if (!s?.active) redirect("/portal")
  return <Desk section={(await params).section} />
}
