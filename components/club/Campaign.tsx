"use client"
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react"
import { HiOutlinePhoto, HiOutlineXMark, HiOutlineArrowUpRight } from "react-icons/hi2"
import { useCopy, type Row } from "./Common"
import "./campaign.css"

function safeLink(value: unknown) {
  if (typeof value !== "string") return ""
  try { const u = new URL(value); return u.protocol === "https:" && !u.username && !u.password ? u.href : "" } catch { return "" }
}
// Render plain text, not HTML. Convert pasted URLs to descriptive links.
export function CampaignText({ body }: { body?: string }) {
  const { t } = useCopy()
  return <div className="gc-campaign-text">{(body || "").split(/(\[[^\]\n]+\]\(https:\/\/[^\s)]+\)|https?:\/\/[^\s<>]+|www\.[^\s<>]+|\*\*[^*\n]+\*\*)/gi).map((part, i) => {
    const named = /^\[([^\]]+)\]\((https:\/\/[^\s)]+)\)$/i.exec(part)
    if (named) {
      const href=safeLink(named[2]); return href ? <a key={i} href={href} target="_blank" rel="noopener noreferrer"><CampaignTextLabel value={named[1]}/><HiOutlineArrowUpRight /></a> : <span key={i}>{t("Link unavailable", "Ссылка недоступна")}</span>
    }
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i}>{/https?:\/\/|www\./i.test(part)?t("Link", "Ссылка"):part.slice(2,-2)}</strong>
    if (!/^(https?:\/\/|www\.)/i.test(part)) return <span key={i}>{part}</span>
    const href = safeLink(/^www\./i.test(part) ? "https://" + part : part)
    return href ? <a key={i} href={href} target="_blank" rel="noopener noreferrer">{t("Open link", "Открыть ссылку")} <HiOutlineArrowUpRight /></a> : <span key={i}>{t("Link unavailable", "Ссылка недоступна")}</span>
  })}</div>
}
export function CampaignContent({ item, admin = false, localized = true }: { item: Row; admin?: boolean; localized?: boolean }) {
  const { t, ru } = useCopy()
  const local = localized && ru
  const href = safeLink(item.url)
  const label = (local && item.ru_link_label) || item.link_label || t("Read more", "Подробнее")
  const src = item.banner ? "data:image/webp;base64," + item.banner : item.has_banner && item.id ? `/api/club?campaign=1&image=${encodeURIComponent(item.id)}${admin ? "&area=admin" : ""}` : ""
  return <div className="gc-campaign-content">
    {src && <img className="gc-campaign-banner" src={src} alt={t("Campaign banner", "Баннер публикации")} loading="lazy" />}
    <CampaignText body={(local && item.ru_body) || item.body} />
    {href && <a className="gc-campaign-cta" href={href} target="_blank" rel="noopener noreferrer"><CampaignTextLabel value={label} /><HiOutlineArrowUpRight /></a>}
  </div>
}
function CampaignTextLabel({ value }: { value: string }) {
  const { t } = useCopy()
  return <>{/https?:\/\/|www\./i.test(value) ? t("Read more", "Подробнее") : value}</>
}
async function encodeBanner(file: File) {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 25000000 || !file.size) throw Error("invalid")
  const url = URL.createObjectURL(file)
  try {
    const img = new Image(); img.src = url; await img.decode()
    if (!img.naturalWidth || !img.naturalHeight) throw Error("invalid")
    const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d")
    if (!ctx) throw Error("invalid")
    for (const [edge, quality] of [[1600,.86],[1440,.78],[1200,.72],[960,.65],[720,.6],[480,.55]]) {
      const scale = Math.min(1, edge / Math.max(img.naturalWidth,img.naturalHeight))
      canvas.width = Math.max(1,Math.round(img.naturalWidth*scale)); canvas.height = Math.max(1,Math.round(img.naturalHeight*scale))
      ctx.drawImage(img,0,0,canvas.width,canvas.height)
      const data = canvas.toDataURL("image/webp",quality)
      if (data.startsWith("data:image/webp;base64,") && data.length <= 213350) return data.split(",")[1]
    }
    throw Error("invalid")
  } finally { URL.revokeObjectURL(url) }
}
export function BannerField() {
  const { t } = useCopy()
  const [banner,setBanner] = useState(""), [busy,setBusy] = useState(false), [error,setError] = useState(false)
  const field=useRef<HTMLDivElement>(null)
  useEffect(()=>{field.current?.dispatchEvent(new Event("campaign-banner",{bubbles:true}))},[banner])
  return <div className="gc-banner-field" ref={field}>
    <input type="hidden" name="banner" value={banner} />
    <label className="gc-banner-upload"><HiOutlinePhoto /> <strong>{t("Upload campaign banner", "Загрузить баннер")}</strong><small>{t("PNG, JPEG or WebP · automatic compression", "PNG, JPEG или WebP · автосжатие")}</small>
      <input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={async e => {const file=e.target.files?.[0]; e.target.value=""; if(!file)return; setBusy(true);setError(false);try{setBanner(await encodeBanner(file))}catch{setError(true)}finally{setBusy(false)}}} />
    </label>
    {busy && <p role="status">{t("Compressing image…", "Сжатие изображения…")}</p>}
    {error && <p role="alert">{t("Image could not be processed. Try a PNG, JPEG or WebP under 25 MB.", "Не удалось обработать изображение. Выберите PNG, JPEG или WebP до 25 МБ.")}</p>}
    {banner && <div className="gc-banner-preview"><img src={"data:image/webp;base64,"+banner} alt={t("Banner preview", "Предпросмотр баннера")} /><button type="button" onClick={()=>setBanner("")} aria-label={t("Remove banner", "Удалить баннер")}><HiOutlineXMark /></button></div>}
    {busy && <input aria-label={t("Wait for compression", "Дождитесь сжатия")} className="gc-campaign-wait" required value="" onChange={()=>{}} onInvalid={e=>e.preventDefault()} tabIndex={-1} />}
  </div>
}
export function CampaignLinks({ bilingual = false, destination = true, required = false }: { bilingual?: boolean; destination?: boolean; required?: boolean }) {
  const { t } = useCopy()
  return <div className="gc-grid gc-campaign-links">
    {destination && <label>{t("Link destination", "Адрес ссылки")}<input type="url" name="url" pattern="https://.+" placeholder="https://" required={required} /></label>}
    <label>{t("Clickable text · EN", "Текст ссылки · EN")}<input name="link_label" maxLength={120} placeholder={t("Read more", "Подробнее")} /></label>
    {bilingual && <label>{t("Clickable text · RU", "Текст ссылки · RU")}<input name="ru_link_label" maxLength={120} placeholder="Подробнее" /></label>}
  </div>
}

export function CampaignLivePreview({ bilingual=false }: { bilingual?: boolean }) {
  const {t}=useCopy()
  const host=useRef<HTMLDivElement>(null)
  const [draft,setDraft]=useState<Row>({}), [mobile,setMobile]=useState(false), [russian,setRussian]=useState(false)
  useEffect(()=>{
    const form=host.current?.closest("form");if(!form)return
    const sync=()=>setDraft(Object.fromEntries(new FormData(form)))
    sync();for(const event of ["input","change","campaign-banner"])form.addEventListener(event,sync)
    return()=>{for(const event of ["input","change","campaign-banner"])form.removeEventListener(event,sync)}
  },[])
  const item=russian?{...draft,body:draft.ru_body||draft.body,link_label:draft.ru_link_label||draft.link_label}:draft
  return <div ref={host} className="gc-campaign-live">
    <div className="gc-row"><strong>{t("Live campaign preview", "Предпросмотр публикации")}</strong><div className="gc-tools"><button type="button" aria-pressed={!mobile} onClick={()=>setMobile(false)}>{t("Desktop", "ПК")}</button><button type="button" aria-pressed={mobile} onClick={()=>setMobile(true)}>{t("Mobile", "Телефон")}</button>{bilingual&&<button type="button" onClick={()=>setRussian(v=>!v)}>{russian?"RU":"EN"}</button>}</div></div>
    <div className="gc-campaign-live-card" data-mobile={mobile}><small>GASTRONOMIST INTERNATIONAL</small><h3>{(russian&&draft.ru_title)||draft.title||draft.subject||t("Your campaign", "Ваша публикация")}</h3><CampaignContent item={item} admin localized={false}/></div>
  </div>
}
