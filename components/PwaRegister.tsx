"use client"
import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { useLanguage } from "./LanguageProvider"
export default function PwaRegister() {
  const { language } = useLanguage()
  const path = usePathname()
  const [update, setUpdate] = useState<ServiceWorker | null>(null)
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return
    let reload = false
    const changed = () => {
      if (reload) location.reload()
    }
    navigator.serviceWorker.addEventListener("controllerchange", changed)
    navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .then((reg) => {
        if (reg.waiting) setUpdate(reg.waiting)
        reg.onupdatefound = () => {
          const worker = reg.installing
          if (worker)
            worker.onstatechange = () => {
              if (
                worker.state === "installed" &&
                navigator.serviceWorker.controller
              )
                setUpdate(worker)
            }
        }
      })
      .catch(() => {})
    const apply = () => {
      reload = true
    }
    window.addEventListener("gi-update", apply)
    return () => {
      window.removeEventListener("gi-update", apply)
      navigator.serviceWorker.removeEventListener("controllerchange", changed)
    }
  }, [])
  if (!update || !path.startsWith("/portal")) return null
  return (
    <button
      style={{
        position: "fixed",
        zIndex: 99,
        inset: "auto 1rem 5rem auto",
        background: "#f7d798",
        color: "#161512",
        padding: "1rem",
        borderRadius: "1rem",
      }}
      onClick={() => {
        window.dispatchEvent(new Event("gi-update"))
        update.postMessage("activate")
      }}
    >
      {language === "ru" ? "Обновить приложение" : "Update application"}
    </button>
  )
}
