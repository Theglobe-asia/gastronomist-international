"use client"
import { usePathname } from "next/navigation"
import Header from "@/components/Header"
import Footer from "@/components/Footer"
import ContactWidget from "@/components/ContactWidget"
import BuyMeCoffee from "@/components/BuyMeCoffee"
export default function Frame({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  if (/^\/(portal|access|admin|showcase)(\/|$)/.test(path))
    return <>{children}</>
  return (
    <>
      <Header>
        {children}
        <Footer />
      </Header>
      <ContactWidget />
      <BuyMeCoffee />
    </>
  )
}
