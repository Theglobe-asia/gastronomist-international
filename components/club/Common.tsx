"use client"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState, ReactNode } from "react"
import { useLanguage } from "@/components/LanguageProvider"
import "./club.css"
export type Row = Record<string, any>
export type Run = (op: string, p?: Row) => Promise<boolean>
export const seal = "/images/Golden Gastronomist International Seal.png"
const adminArea = () =>
  typeof window !== "undefined" &&
  /^\/(admin|access)(\/|$)/.test(location.pathname)
export const img = (id: string) =>
  "/api/club?image=" + id + (adminArea() ? "&area=admin" : "")
export const fields: Record<string, [string, string]> = {
  title: ["Title", "Название"],
  position: ["Professional title", "Должность"],
  story: ["Story", "История"],
  specialties: ["Specialties", "Специализация"],
  experience: ["Experience", "Опыт"],
  awards: ["Achievements & awards", "Достижения и награды"],
  qualifications: [
    "Qualifications & certificates",
    "Квалификация и сертификаты",
  ],
  links: ["Professional link (https)", "Профессиональная ссылка (https)"],
  cuisine: ["Cuisine", "Кухня"],
  category: ["Category", "Категория"],
  ingredients: [
    "Ingredients · quantities and units",
    "Ингредиенты · количество и единицы",
  ],
  yield: ["Portions / yield", "Порции / выход"],
  prep: ["Preparation time", "Время подготовки"],
  cook: ["Cooking time", "Время приготовления"],
  equipment: ["Equipment", "Оборудование"],
  steps: ["Steps", "Пошаговая инструкция"],
  method: ["Method", "Способ приготовления"],
  plating: ["Plating", "Оформление"],
  service: ["Service notes", "Подача"],
  allergens: ["Allergens", "Аллергены"],
  tags: ["Tags", "Метки"],
  notes: ["Chef’s notes", "Заметки шефа"],
  home: ["Overview", "Обзор"],
  profile: ["My portfolio", "Моё портфолио"],
  recipe: ["Recipe studio", "Студия рецептов"],
  directory: ["Directory", "Участники"],
  library: ["Magazine", "Журнал"],
  news: ["News", "Новости"],
  channel: ["Official channels", "Официальные каналы"],
  inbox: ["Messages", "Сообщения"],
  alerts: ["Notifications", "Уведомления"],
  certificate: ["My membership", "Моё членство"],
  prefs: ["Preferences", "Настройки"],
  help: ["Help & support", "Помощь и поддержка"],
  applications: ["Applications", "Заявки"],
  members: ["Members", "Участники"],
  claims: ["Activations", "Активации"],
  linked: ["Activated", "Активировано"],
  issued: ["Issued", "Выдано"],
  unlinked: ["Not activated", "Не активировано"],
  membership: [
    "Check your membership code. Only active certificates can sign in.",
    "Проверьте номер участника. Вход возможен только по действующему сертификату.",
  ],
  certificates: ["Certificates", "Сертификаты"],
  moderation: ["Moderation", "Модерация"],
  composer: ["Announcements", "Объявления"],
  settings: ["Configuration", "Конфигурация"],
  roles: ["Administrators", "Администраторы"],
  audit: ["Audit history", "Журнал действий"],
  payments: ["Payments", "Платежи"],
  active: ["Active", "Активно"],
  verified: ["Verified", "Подтверждён"],
  suspended: ["Suspended", "Приостановлено"],
  revoked: ["Revoked", "Аннулировано"],
  expired: ["Expired", "Истёк"],
  approved: ["Approved", "Одобрено"],
  pending: ["Pending", "Ожидает проверки"],
  paid: ["Payment confirmed", "Оплата подтверждена"],
  rejected: ["Rejected", "Отклонено"],
  draft: ["Draft", "Черновик"],
  live: ["Published", "Опубликовано"],
  review: ["In review", "На проверке"],
  returned: ["Changes requested", "Нужны изменения"],
  archived: ["Archived", "В архиве"],
  private: ["Only me", "Только я"],
  public: ["Public", "Общедоступно"],
  invalid: [
    "Check the required fields, file size or format.",
    "Проверьте поля, размер и формат файла.",
  ],
  limited: [
    "Please wait five minutes before retrying.",
    "Повторите попытку через пять минут.",
  ],
  conflict: [
    "Record changed, duplicate, or still in use. Refresh and check the details.",
    "Запись изменена, уже существует или используется. Обновите страницу и проверьте данные.",
  ],
  denied: [
    "Access unavailable. Sign in again or contact administration.",
    "Нет доступа. Войдите снова или свяжитесь с администрацией.",
  ],
  auth: [
    "Check your code and try again.",
    "Проверьте код и повторите попытку.",
  ],
  unavailable: [
    "Service unavailable. Please retry later.",
    "Сервис недоступен. Повторите попытку позже.",
  ],
  paused: ["Applications are paused.", "Приём заявок приостановлен."],
  quota: [
    "Remove unused images first.",
    "Сначала удалите неиспользуемые фото.",
  ],
  empty: ["No eligible recipients.", "Нет подходящих получателей."],
  name: ["Name", "Имя"],
  email: ["Email", "Эл. почта"],
  countryCode: ["Country code", "Код страны"],
  phoneNumber: ["Phone", "Телефон"],
  address: ["Address", "Адрес"],
  currentPosition: ["Position", "Должность"],
  currentCompany: ["Company", "Компания"],
  reason: ["Reason", "Причина"],
  feature: ["Featured story", "Избранная статья"],
  announcement: ["Announcement", "Объявление"],
  event: ["Account", "Учётная запись"],
  general: ["General", "Общее"],
  billing: ["Payment", "Оплата"],
  technical: ["Technical", "Техническое"],
  other: ["Other", "Другое"],
}
export function useCopy() {
  const { language, setLanguage } = useLanguage()
  const ru = language === "ru"
  const t = (en: string, russian: string) => (ru ? russian : en)
  const l = (key: string) => fields[key]?.[ru ? 1 : 0] || key
  const date = (s: string) =>
    s
      ? new Date(s).toLocaleDateString(ru ? "ru-RU" : "en-GB", {
          dateStyle: "medium",
          timeZone: "UTC",
        })
      : "—"
  const time = (s: string) =>
    new Date(s).toLocaleString(ru ? "ru-RU" : "en-GB", {
      dateStyle: "short",
      timeStyle: "short",
    })
  return { t, l, ru, date, time, language, setLanguage }
}
export function Languages() {
  const { language, setLanguage } = useCopy()
  return (
    <div className="gc-langs">
      {(["en", "ru"] as const).map((key) => (
        <button
          key={key}
          aria-pressed={language === key}
          onClick={() => {
            sessionStorage.setItem("gi-chosen", "yes")
            setLanguage(key)
          }}
        >
          {key.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
export async function call(op: string, p: Row = {}, file?: File) {
  const url = new URL("/api/club", location.origin)
  if (adminArea()) url.searchParams.set("area", "admin")
  if (op === "logout") url.searchParams.set("logout", "1")
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": file?.type || "application/json" },
    body: file || JSON.stringify({ op, p }),
    cache: "no-store",
  })
  const result = await res.json()
  if (!res.ok) throw Error(result.error || "unavailable")
  return result
}
export function Logout() {
  const { t } = useCopy()
  const [failed, set] = useState(false)
  return (
    <button
      onClick={() =>
        call("logout")
          .then(() => {
            const admin = adminArea()
            if (typeof BroadcastChannel !== "undefined") {
              const channel = new BroadcastChannel("gi-signout")
              channel.postMessage(admin)
              channel.close()
            }
            location.replace(admin ? "/access" : "/portal")
          })
          .catch(() => set(true))
      }
    >
      {failed ? t("Retry sign out", "Выйти повторно") : t("Sign out", "Выйти")}
    </button>
  )
}
export function Install() {
  const { t } = useCopy()
  const [prompt, set] = useState<any>()
  const [show, open] = useState(false)
  useEffect(() => {
    const capture = (e: Event) => {
      e.preventDefault()
      set(e)
    }
    window.addEventListener("beforeinstallprompt", capture)
    const standalone = matchMedia("(display-mode: standalone)").matches
    if (standalone) set(false)
    return () => window.removeEventListener("beforeinstallprompt", capture)
  }, [])
  if (prompt === false) return null
  return (
    <>
      <button
        onClick={async () => {
          if (!prompt) return open(true)
          await prompt.prompt()
          set((await prompt.userChoice).outcome === "accepted" ? false : null)
        }}
      >
        {t("Install app", "Установить")}
      </button>
      {show && (
        <Modal title={t("Install app", "Установка")} close={() => open(false)}>
          <p>
            {t(
              "On iPhone or iPad, open in Safari and choose Share → Add to Home Screen. On Android or desktop, use Install app in your browser menu when available.",
              "На iPhone или iPad в Safari выберите «Поделиться» → «На экран Домой». На Android или компьютере выберите «Установить приложение» в меню браузера, если этот пункт доступен.",
            )}
          </p>
        </Modal>
      )}
    </>
  )
}
export function Modal({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const { t, l } = useCopy()
  const [error, setError] = useState("")
  useEffect(() => {
    const receive = (e: Event) => setError((e as CustomEvent).detail)
    window.addEventListener("club-error", receive)
    return () => window.removeEventListener("club-error", receive)
  }, [])
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog aria-label={title} ref={ref} onCancel={close}>
      <div className="gc-row">
        <h2>{title}</h2>
        <button
          type="button"
          onClick={close}
          aria-label={t("Close", "Закрыть")}
        >
          ×
        </button>
      </div>
      {children}
      {error && (
        <p className="gc-alert" role="alert">
          {l(error)}
        </p>
      )}
    </dialog>
  )
}
export function Search({
  value,
  change,
}: {
  value: string
  change: (s: string) => void
}) {
  const { t } = useCopy()
  return (
    <input
      type="search"
      className="gc-search"
      aria-label={t("Search", "Поиск")}
      placeholder={t("Search…", "Искать…")}
      value={value}
      onChange={(e) => change(e.target.value)}
    />
  )
}
export const match = (v: unknown, q: string) =>
  JSON.stringify(v).toLowerCase().includes(q.toLowerCase().trim())
export function Blank({ children }: { children?: ReactNode }) {
  const { t } = useCopy()
  return (
    <p className="gc-blank">
      {children || t("Nothing to show here yet.", "Здесь пока нет записей.")}
    </p>
  )
}
export function Stamp() {
  return (
    <Link className="gc-brand" href="/" aria-label="Gastronomist International">
      <Image
        width={54}
        height={54}
        unoptimized
        src="/portal/icon-192.png"
        alt=""
      />
      <span>
        Gastronomist<small>International</small>
      </span>
    </Link>
  )
}
