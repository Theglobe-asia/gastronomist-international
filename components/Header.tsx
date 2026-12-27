"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState, type ReactNode } from "react"
import {
  HiOutlineHome, HiOutlineGlobeAlt, HiOutlineUsers, HiOutlineBookOpen,
  HiOutlineInformationCircle, HiOutlineShoppingBag, HiOutlineBars3,
  HiOutlineChevronDown, HiOutlineChevronRight, HiOutlineXMark,
  HiOutlineLanguage, HiOutlineShieldCheck, HiOutlineArrowRightOnRectangle,
} from "react-icons/hi2"
import { useLanguage } from "@/components/LanguageProvider"

type MenuLink = { href: string; label: string }
type MenuGroup = { id: string; label: string; icon: typeof HiOutlineHome; href?: string; links?: MenuLink[] }

export default function Header({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { language, setLanguage, t } = useLanguage()
  const ru = language === "ru"
  const [collapsed, setCollapsed] = useState(false)
  const [logoUnavailable, setLogoUnavailable] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [flyout, setFlyout] = useState<string | null>(null)
  const [languageOpen, setLanguageOpen] = useState(false)
  const navRef = useRef<HTMLElement>(null)
  const languageRef = useRef<HTMLDivElement>(null)
  const mobileButton = useRef<HTMLButtonElement>(null)
  const closeMobile = useRef<HTMLButtonElement>(null)

  const groups: MenuGroup[] = [
    { id: "home", label: t("nav.home"), icon: HiOutlineHome, href: "/" },
    { id: "network", label: ru ? "Глобальная сеть" : "Global network", icon: HiOutlineGlobeAlt, href: "/#global-network" },
    { id: "chefs", label: t("nav.chefs"), icon: HiOutlineUsers, href: "/chefs" },
    { id: "editorial", label: ru ? "Публикации" : "Publications", icon: HiOutlineBookOpen, links: [
      { href: "/editorial-magazine", label: t("nav.editorialMagazine") },
      { href: "/blog", label: ru ? "Журнал" : "Journal" },
      { href: "/press", label: t("nav.press") },
    ] },
    { id: "organization", label: ru ? "Организация" : "Organization", icon: HiOutlineInformationCircle, links: [
      { href: "/about", label: t("nav.about") },
      { href: "/#recognition", label: ru ? "Признание" : "Recognition" },
    ] },
    { id: "shop", label: t("nav.shop"), icon: HiOutlineShoppingBag, href: "/shop" },
    { id: "portal", label: ru ? "Кабинет участника" : "Member Portal", icon: HiOutlineArrowRightOnRectangle, href: "/portal" },
    { id: "verify", label: ru ? "Проверка сертификата" : "Verify certificate", icon: HiOutlineShieldCheck, href: "/#certificate-verifier" },
  ]

  const active = (href: string) => !href.includes("#") && (pathname === href || (href !== "/" && pathname.startsWith(href + "/")))
  const current = groups.flatMap(group => group.href ? [{href: group.href, label: group.label}] : group.links || []).find(item => active(item.href))

  useEffect(() => {
    try { setCollapsed(localStorage.getItem("gi-sidebar-collapsed") === "true") } catch {}
  }, [])
  useEffect(() => {
    setMobile(false)
    setFlyout(null)
    setLanguageOpen(false)
  }, [pathname])
  useEffect(() => {
    if (mobile) closeMobile.current?.focus()
  }, [mobile])
  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) setFlyout(null)
      if (!languageRef.current?.contains(event.target as Node)) setLanguageOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      if (mobile) { setMobile(false); mobileButton.current?.focus() }
      else if (flyout) navRef.current?.querySelector<HTMLButtonElement>(`[data-group="${flyout}"]`)?.focus()
      else if (languageOpen) languageRef.current?.querySelector("button")?.focus()
      setFlyout(null)
      setLanguageOpen(false)
    }
    window.addEventListener("pointerdown", close)
    window.addEventListener("keydown", escape)
    return () => { window.removeEventListener("pointerdown", close); window.removeEventListener("keydown", escape) }
  }, [mobile, flyout, languageOpen])
  useEffect(() => {
    const media = window.matchMedia("(min-width: 960px)")
    const sync = () => { if (media.matches) setMobile(false); setFlyout(null) }
    media.addEventListener("change", sync)
    return () => media.removeEventListener("change", sync)
  }, [])

  const toggleCollapsed = () => {
    const next = !collapsed
    setCollapsed(next)
    setFlyout(null)
    try { localStorage.setItem("gi-sidebar-collapsed", String(next)) } catch {}
  }
  const closeNavigation = (href?: string) => {
    if (href === "/#recognition" && pathname === "/") {
      const details = document.getElementById("recognition")
      if (details instanceof HTMLDetailsElement) details.open = true
    }
    setMobile(false); setFlyout(null)
  }
  const dismissMobile = () => { setMobile(false); mobileButton.current?.focus() }
  const menuLabel = ru ? "Навигация" : "Navigation"

  return (
    <div className="gi-shell" data-collapsed={collapsed} data-mobile-open={mobile}>
      <button className="gi-mobile-backdrop" type="button" aria-label={ru ? "Закрыть меню" : "Close menu"} onClick={dismissMobile} tabIndex={-1} />
      <aside className="gi-sidebar" ref={navRef} id="gi-sidebar" aria-label={menuLabel}
        onKeyDown={event => {
          if (!mobile || event.key !== "Tab") return
          const focusable = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")).filter(el => el.getClientRects().length && getComputedStyle(el).visibility !== "hidden")
          if (!focusable.length) return
          if (event.shiftKey && document.activeElement === focusable[0]) { event.preventDefault(); focusable[focusable.length - 1].focus() }
          else if (!event.shiftKey && document.activeElement === focusable[focusable.length - 1]) { event.preventDefault(); focusable[0].focus() }
        }}>
        <div className="gi-sidebar-head">
          <Link href="/" className="gi-brand" onClick={() => closeNavigation()} aria-label={t("brand.name")}>
            {logoUnavailable ? <span className="gi-logo-fallback" aria-hidden="true">GI</span> : <img src="/logo.png" width={42} height={42} alt="" onError={() => setLogoUnavailable(true)} />}
            <span className="gi-brand-name">Gastronomist<small>International</small></span>
          </Link>
          <button ref={closeMobile} type="button" className="gi-icon-button gi-mobile-close" onClick={dismissMobile} aria-label={ru ? "Закрыть меню" : "Close menu"}><HiOutlineXMark /></button>
        </div>
        <nav className="gi-nav" aria-label={menuLabel}>
          {groups.map(group => {
            const Icon = group.icon
            const selected = group.href ? active(group.href) : group.links?.some(link => active(link.href))
            const isOpen = Boolean(expanded[group.id] ?? selected)
            const isFlyout = flyout === group.id
            return (
              <div className="gi-nav-group" key={group.id}>
                {group.href ? (
                  <Link href={group.href} onClick={() => closeNavigation()} className="gi-nav-item" data-active={Boolean(selected)} aria-current={selected ? "page" : undefined} title={group.label}>
                    <Icon aria-hidden="true" /><span className="gi-nav-label">{group.label}</span>
                  </Link>
                ) : (
                  <>
                    <button type="button" className="gi-nav-item" data-group={group.id} data-active={Boolean(selected)} aria-label={group.label} title={group.label}
                      aria-expanded={mobile || !collapsed ? isOpen : isFlyout} aria-controls={`gi-sub-${group.id}`}
                      onClick={() => collapsed && !mobile ? setFlyout(previous => previous === group.id ? null : group.id) : setExpanded(previous => ({...previous, [group.id]: !isOpen}))}>
                      <Icon aria-hidden="true" /><span className="gi-nav-label">{group.label}</span>
                      <HiOutlineChevronDown className="gi-nav-chevron" data-open={isOpen} aria-hidden="true" />
                    </button>
                    <div id={`gi-sub-${group.id}`} className="gi-submenu" data-open={isOpen} data-flyout={isFlyout}>
                      <div className="gi-submenu-inner">
                        <span className="gi-flyout-title">{group.label}</span>
                        {group.links?.map(link => <Link key={link.href} href={link.href} onClick={() => closeNavigation(link.href)} aria-current={active(link.href) ? "page" : undefined} data-active={active(link.href)}>{link.label}<HiOutlineChevronRight aria-hidden="true" /></Link>)}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </nav>
        <div className="gi-sidebar-bottom">
          <button type="button" className="gi-nav-item gi-desktop-toggle" onClick={toggleCollapsed}
            aria-label={collapsed ? (ru ? "Развернуть меню" : "Expand sidebar") : (ru ? "Свернуть меню" : "Collapse sidebar")} aria-expanded={!collapsed} aria-controls="gi-sidebar">
            <HiOutlineArrowRightOnRectangle className="gi-collapse-icon" aria-hidden="true" /><span className="gi-nav-label">{ru ? "Свернуть" : "Collapse"}</span>
          </button>
        </div>
      </aside>
      <div className="gi-shell-content">
        <header className="gi-topbar">
          <button ref={mobileButton} className="gi-icon-button gi-mobile-menu" type="button" onClick={() => setMobile(true)} aria-expanded={mobile} aria-controls="gi-sidebar" aria-label={t("common.menu")}><HiOutlineBars3 /></button>
          <Link href="/" className="gi-mobile-brand" onClick={() => closeNavigation()}>{!logoUnavailable && <img src="/logo.png" width={32} height={32} alt="" onError={() => setLogoUnavailable(true)} />}<span>Gastronomist</span></Link>
          <div className="gi-topbar-location">{current?.label || t("brand.name")}</div>
          <div className="gi-topbar-actions">
            <Link href="/#certificate-verifier" className="gi-top-verify"><HiOutlineShieldCheck aria-hidden="true" /><span>{ru ? "Проверить" : "Verify"}</span></Link>
            <div className="gi-language" ref={languageRef}>
              <button className="gi-icon-button gi-language-button" type="button" aria-expanded={languageOpen} aria-controls="gi-language-popover" aria-label={ru ? "Выбрать язык" : "Choose language"} onClick={() => setLanguageOpen(open => !open)}><HiOutlineLanguage aria-hidden="true" /><span>{language.toUpperCase()}</span><HiOutlineChevronDown aria-hidden="true" /></button>
              {languageOpen && <div id="gi-language-popover" className="gi-language-popover">
                <button type="button" aria-pressed={language === "en"} onClick={() => { setLanguage("en"); setLanguageOpen(false); languageRef.current?.querySelector("button")?.focus() }}>English <span>EN</span></button>
                <button type="button" aria-pressed={language === "ru"} onClick={() => { setLanguage("ru"); setLanguageOpen(false); languageRef.current?.querySelector("button")?.focus() }}>Русский <span>RU</span></button>
              </div>}
            </div>
          </div>
        </header>
        <div className="gi-content">{children}</div>
      </div>
    </div>
  )
}
