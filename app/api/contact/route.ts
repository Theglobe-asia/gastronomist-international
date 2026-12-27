import { application, checkOrigin, limit, rpc, Failure } from "@/lib/club"
import { NextRequest, NextResponse } from "next/server"
import { Resend } from "resend"

const OWNER_EMAIL = "blackchef.alex@gmail.com"

const clean = (v?: string) =>
  (v ?? "").trim().replace(/^"(.*)"$/, "$1").replace(/\r?\n/g, "")

export async function POST(req: NextRequest) {
  try {
    const enabled=process.env.GI_ENABLED==="true"
    if(enabled){ checkOrigin(req); await limit(req,"apply",10) }
    const submitted=application.safeParse(await req.json())
    if(!submitted.success)return NextResponse.json({error:"invalid"},{status:400})
    const body=submitted.data
    if(enabled){
      const row=await rpc("apply",body)
      if(!row.created)return NextResponse.json({ok:true})
    }
    const apiKey = process.env.RESEND_API_KEY

    if (!apiKey && enabled) return NextResponse.json({ok:true})
    if (!apiKey) {
      return NextResponse.json(
        { error: "RESEND_API_KEY is not configured" },
        { status: 500 }
      )
    }

    const resend = new Resend(apiKey)

    const escape=(v?:string)=>clean(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")

    const FROM =
      clean(process.env.EMAIL_FROM) ||
      "Gastronomist International <onboarding@resend.dev>"

    const countryCode = escape(body.countryCode)
    const phoneNumber = escape(body.phoneNumber)
    const telephone = [countryCode, phoneNumber].filter(Boolean).join(" ")

    const html = `
      <h2>New Membership Application</h2>

      <p><b>Name:</b> ${escape(body.name)}</p>
      <p><b>Email:</b> ${escape(body.email)}</p>
      <p><b>Country Code:</b> ${countryCode}</p>
      <p><b>Telephone Number:</b> ${phoneNumber}</p>
      <p><b>Telephone:</b> ${telephone}</p>
      <p><b>Address:</b> ${escape(body.address)}</p>
      <p><b>Current Position:</b> ${escape(body.currentPosition)}</p>
      <p><b>Current Company:</b> ${escape(body.currentCompany)}</p>
      <p><b>Experience:</b> ${escape(body.experience)}</p>

      <hr />

      <p><b>Reason for Membership:</b></p>
      <p>${escape(body.reason)}</p>
    `

    const { error } = await resend.emails.send({
      from: FROM,
      to: [OWNER_EMAIL],
      subject: "Gastronomist International — Membership Application",
      html,
      replyTo: body.email,
    })

    if (error && !enabled) {
      return NextResponse.json(
        { error: error.message },
        { status: 422 }
      )
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    if(error instanceof Failure) return NextResponse.json({error:error.message},{status:error.message==="limited"?429:400})

    return NextResponse.json(
      { error: "Email send failed" },
      { status: 500 }
    )
  }
}