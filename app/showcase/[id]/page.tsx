import { rpc, uuid } from "@/lib/club"
import { notFound } from "next/navigation"
import { Showcase } from "@/components/club/Studio"
export const dynamic = "force-dynamic"
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  if (!uuid.safeParse(id).success) notFound()
  const data = await rpc("public", { id })
  if (!data) notFound()
  return <Showcase data={data} />
}
