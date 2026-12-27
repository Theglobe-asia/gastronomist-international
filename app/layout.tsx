import "./globals.css"
import type { Metadata, Viewport } from "next"
import Frame from "@/components/club/Frame"
import LanguageProvider from "@/components/LanguageProvider"
import PwaRegister from "@/components/PwaRegister"

const SITE_URL = "https://www.gastronomistinternational.com"

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: "Gastronomist International",
  description:
    "We embrace the diversity of talent and expertise within the culinary community, particularly focusing on modern gastronomy techniques.",

  manifest: "/manifest.webmanifest",

  icons: {
    icon: [{ url: "/logo.png" }],
    shortcut: [{ url: "/logo.png" }],
    apple: [{ url: "/portal/icon-180.png" }],
  },

  appleWebApp: {
    capable: true,
    title: "Gastronomist International",
    statusBarStyle: "black-translucent",
  },

  openGraph: {
    type: "website",
    siteName: "Gastronomist International",
    title: "Gastronomist International",
    description:
      "We embrace the diversity of talent and expertise within the culinary community, particularly focusing on modern gastronomy techniques.",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "Gastronomist International",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Gastronomist International",
    description:
      "We embrace the diversity of talent and expertise within the culinary community, particularly focusing on modern gastronomy techniques.",
    images: ["/logo.png"],
  },
}

export const viewport: Viewport = {
  themeColor: "#050505",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#050505] text-neutral-100">
        <LanguageProvider>
          <Frame>{children}</Frame>
          <PwaRegister />
        </LanguageProvider>
      </body>
    </html>
  )
}