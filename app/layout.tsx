import "./globals.css"
import type { Metadata, Viewport } from "next"
import Header from "@/components/Header"
import Footer from "@/components/Footer"
import ContactWidget from "@/components/ContactWidget"
import BuyMeCoffee from "@/components/BuyMeCoffee"
import LanguageProvider from "@/components/LanguageProvider"
// import PwaRegister from "@/components/PwaRegister"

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
    apple: [{ url: "/logo.png" }],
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
          <script
            dangerouslySetInnerHTML={{
              __html: `
(function () {
  try {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistrations().then(function (regs) {
        return Promise.all(regs.map(function (r) { return r.unregister(); }));
      }).catch(function(){});
    }
    if ("caches" in window) {
      caches.keys().then(function (keys) {
        return Promise.all(keys.map(function (k) { return caches.delete(k); }));
      }).catch(function(){});
    }
  } catch (e) {}
})();
`,
            }}
          />

          <Header>
            {children}
            <Footer />
          </Header>
          <ContactWidget />

          <BuyMeCoffee />

          {/* <PwaRegister /> */}
        </LanguageProvider>
      </body>
    </html>
  )
}