"use client"
/* eslint-disable @next/next/no-img-element */
import Link from "next/link"
import { useEffect, useState, useCallback } from "react"
import {
  HiOutlineHome,
  HiOutlineBriefcase,
  HiOutlineBookOpen,
  HiOutlineUserGroup,
  HiOutlineRectangleStack,
  HiOutlineNewspaper,
  HiOutlineGlobeAlt,
  HiOutlineChatBubbleLeftRight,
  HiOutlineIdentification,
  HiOutlineAdjustmentsHorizontal,
  HiOutlineQuestionMarkCircle,
  HiOutlineEllipsisHorizontal,
  HiOutlineArrowUpRight,
  HiOutlineBars3,
  HiOutlineXMark,
  HiOutlineChevronRight,
  HiOutlineBell,
  HiOutlineArrowLeft,
  HiOutlineArrowRight,
} from "react-icons/hi2"
import { getSortedPosts } from "@/components/blog/posts"
import { getSortedEditorialMagazinePosts } from "@/components/editorial-magazine/posts"
import {
  Blank,
  call,
  img,
  Install,
  Languages,
  Logout,
  match,
  Modal,
  Row,
  Run,
  Search,
  Stamp,
  useCopy,
} from "./Common"
import { Article, Studio } from "./Studio"
import Admin from "./Admin"
import { BannerField, CampaignContent, CampaignLinks, CampaignLivePreview } from "./Campaign"

const memberIcons: Record<string, typeof HiOutlineHome> = {
  home: HiOutlineHome,
  profile: HiOutlineBriefcase,
  recipe: HiOutlineBookOpen,
  directory: HiOutlineUserGroup,
  library: HiOutlineRectangleStack,
  news: HiOutlineNewspaper,
  channel: HiOutlineGlobeAlt,
  inbox: HiOutlineChatBubbleLeftRight,
  alerts: HiOutlineBell,
  certificate: HiOutlineIdentification,
  prefs: HiOutlineAdjustmentsHorizontal,
  help: HiOutlineQuestionMarkCircle,
  more: HiOutlineEllipsisHorizontal,
}
function MemberIcon({ name }: { name: string }) {
  const Icon = memberIcons[name]
  return Icon ? <Icon className="gc-section-icon" aria-hidden="true" /> : null
}

const memberGroups = [
  ["home", "profile", "recipe", "directory"],
  ["library", "news", "channel"],
  ["inbox", "alerts", "certificate", "prefs", "help"],
]
const adminGroups = [
  ["home", "applications", "payments", "claims", "members", "certificates"],
  ["moderation", "inbox", "composer", "news", "library", "channel"],
  ["settings", "roles", "audit"],
]
const lists = [
  "members",
  "applications",
  "claims",
  "certificates",
  "posts",
  "reports",
  "works",
  "shared",
  "directory",
  "media",
  "admins",
  "log",
]
export default function Desk({
  section,
  admin = false,
}: {
  section: string
  admin?: boolean
}) {
  const { t, l, language, setLanguage } = useCopy()
  const [db, update] = useState<Row>()
  const [busy, wait] = useState(false)
  const [menu, open] = useState(false)
  const [slim, fold] = useState(false)
  const [msg, note] = useState("")
  const base = admin ? "/admin/" : "/portal/"
  const groups = admin ? adminGroups : memberGroups
  const prefix = admin ? "admin." : ""
  const refresh = useCallback(async () => {
    const [data, inbox] = await Promise.all([
      call(prefix + "dashboard"),
      call(prefix + "inbox"),
    ])
    for (const k of lists) data[k] ??= []
    update({ ...data, inbox })
    return data
  }, [prefix])
  useEffect(() => {
    refresh()
      .then((d) => {
        if (
          !admin &&
          d.member.prefs.language &&
          !sessionStorage.getItem("gi-chosen")
        ) {
          sessionStorage.setItem("gi-chosen", "yes")
          setLanguage(d.member.prefs.language)
        }
      })
      .catch((e) => note(e.message))
    const check = (e: PageTransitionEvent) => {
      if (e.persisted) location.reload()
    }
    const expire = () => {
      if (!document.hidden)
        refresh().catch((e) => {
          if (e.message === "denied")
            location.replace(admin ? "/access" : "/portal")
          else note("unavailable")
        })
    }
    const channel =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel("gi-signout")
        : null
    if (channel)
      channel.onmessage = ({ data }) => {
        if (data === admin) location.replace(admin ? "/access" : "/portal")
      }
    window.addEventListener("pageshow", check)
    document.addEventListener("visibilitychange", expire)
    const timer = setInterval(expire, 60000)
    return () => {
      channel?.close()
      clearInterval(timer)
      window.removeEventListener("pageshow", check)
      document.removeEventListener("visibilitychange", expire)
    }
  }, [refresh, admin, setLanguage])
  useEffect(() => {
    if (!msg || !db) return
    const timer = setTimeout(() => note(""), 5500)
    return () => clearTimeout(timer)
  }, [msg, db])
  const run: Run = async (op, p = {}) => {
    if (busy) return false
    wait(true)
    note("")
    try {
      await call(op, p)
      await refresh()
      if (!op.endsWith("seen")) note("success")
      return true
    } catch (e) {
      const message = (e as Error).message
      const code = l(message) === message ? "unavailable" : message
      note(code)
      window.dispatchEvent(new CustomEvent("club-error", { detail: code }))
      return false
    } finally {
      wait(false)
    }
  }
  const unread =
    db?.posts.filter((x: Row) => x.assigned === true && !x.seen).length || 0
  const chats =
    db?.inbox.filter((x: Row) =>
      x.messages.some((m: Row) => !m.seen && m.staff !== admin),
    ).length || 0
  const heading = admin
    ? t("Command Center", "Центр управления")
    : t("Member Portal", "Кабинет участника")
  const link = (k: string) => base + k
  const nav = (
    <>
      {groups.map((g, i) => (
        <details open key={i}>
          <summary>
            {
              [
                admin
                  ? t("Membership", "Членство")
                  : t("My space", "Моя страница"),
                admin
                  ? t("Publishing", "Публикации")
                  : t("Discover", "Обзор материалов"),
                admin
                  ? t("Governance", "Управление")
                  : t("Account", "Учётная запись"),
              ][i]
            }
          </summary>
          {g.map((k) => (
            <Link
              key={k}
              href={link(k)}
              aria-current={k === section ? "page" : undefined}
              onClick={() => open(false)}
            >
              {!admin && <MemberIcon name={k} />}
              {l(k)}
              {((k === "alerts" && unread > 0) ||
                (k === "inbox" && chats > 0)) && (
                <b>{k === "alerts" ? unread : chats}</b>
              )}
              <HiOutlineChevronRight />
            </Link>
          ))}
        </details>
      ))}
      <Logout />
    </>
  )
  return (
    <div
      className={"gc gc-desk" + (slim ? " gc-slim" : "")}
      data-member={admin ? undefined : section}
    >
      <aside>
        <Stamp />
        {!slim && <nav>{nav}</nav>}
        <button
          aria-label={t("Toggle sidebar", "Переключить меню")}
          onClick={() => fold(!slim)}
        >
          {slim ? <HiOutlineArrowRight /> : <HiOutlineArrowLeft />}
        </button>
      </aside>
      {menu && (
        <Modal title={heading} close={() => open(false)}>
          <nav>{nav}</nav>
        </Modal>
      )}
      <main>
        <header>
          <button
            className="gc-menu"
            aria-label={t("Menu", "Меню")}
            onClick={() => open(true)}
          >
            <HiOutlineBars3 />
          </button>
          <span>{heading}</span>
          <div className="gc-tools">
            {!admin && (
              <>
                <Install />
                <Link
                  className="btn"
                  aria-label={l("alerts")}
                  href="/portal/alerts"
                >
                  <HiOutlineBell />
                  {unread || ""}
                </Link>
              </>
            )}
            <Languages />
          </div>
        </header>
        <div className="gc-body">
          <small className="gc-kicker">Gastronomist International</small>
          <h1>{l(section)}</h1>
          {msg && (
            <div className="gc-status" role="status">
              {msg === "success"
                ? t("Saved", "Сохранено")
                : l(msg) === msg
                  ? l("unavailable")
                  : l(msg)}
              <button
                onClick={() => note("")}
                aria-label={t("Dismiss", "Закрыть")}
              >
                <HiOutlineXMark />
              </button>
            </div>
          )}
          {!db ? (
            msg ? (
              <button onClick={() => location.reload()}>
                {t("Retry", "Повторить")}
              </button>
            ) : (
              <div className="gc-loading" role="status">
                {t("Loading…", "Загрузка…")}
              </div>
            )
          ) : (
            <fieldset disabled={busy} aria-busy={busy}>
              {!groups.flat().includes(section) ? (
                <Link className="btn" href={link("home")}>
                  {l("home")}
                </Link>
              ) : section === "inbox" ? (
                <Inbox admin={admin} db={db} run={run} />
              ) : admin ? (
                <Admin db={db} section={section} run={run} />
              ) : (
                <Member
                  section={section}
                  db={db}
                  run={run}
                  unread={unread}
                  chats={chats}
                  key={section}
                />
              )}
            </fieldset>
          )}
        </div>
      </main>
      <footer>
        {(admin
          ? ["home", "claims", "inbox"]
          : ["home", "recipe", "inbox"]
        ).map((k) => (
          <Link
            key={k}
            href={link(k)}
            aria-current={!admin && k === section ? "page" : undefined}
          >
            {!admin && <MemberIcon name={k} />}
            {l(k)}
          </Link>
        ))}
        <button onClick={() => open(true)}>
          {!admin && <MemberIcon name="more" />}
          {t("More", "Ещё")}
        </button>
      </footer>
    </div>
  )
}

export function stories(lang: "ru" | "en") {
  return [
    ...getSortedEditorialMagazinePosts(lang).map((x) => ({
      ...x,
      url: "/editorial-magazine/" + x.slug,
      group: x.category,
    })),
    ...getSortedPosts(lang).map((x) => ({
      ...x,
      url: "/blog/" + x.slug,
      group: x.tags[0] || "Journal",
    })),
  ]
}
function Member({
  section,
  db,
  run,
  unread,
  chats,
}: {
  section: string
  db: Row
  run: Run
  unread: number
  chats: number
}) {
  const { t, l, language, ru, date, time } = useCopy()
  const [q, search] = useState(""),
    [filter, select] = useState(""),
    [work, view] = useState<Row>()
  const [alert, choose] = useState<Row>()
  const m = db.member,
    storiesList = stories(language)
  const text = (x: Row, k: string) => (ru && x["ru_" + k]) || x[k]
  const posts = db.posts.filter(
    (x: Row) =>
      (section === "alerts" ? x.assigned : x.kind === section) &&
      match([x.title, x.body, x.ru_title, x.ru_body], q),
  )
  const content = (a: Row) => <CampaignContent item={a} />
  const cards = (rows: Row[]) => (
    <div className="gc-grid">
      {rows.map((w) => (
        <button className="gc-card" key={w.id} onClick={() => view(w)}>
          {w.data.photos?.[0] && (
            <img loading="lazy" src={img(w.data.photos[0])} alt="" />
          )}
          <small>{w.holder_name}</small>
          <strong>{w.data.title}</strong>
        </button>
      ))}
    </div>
  )
  const feature = db.posts.find((x: Row) => x.kind === "feature")
  const publications = storiesList.filter(
    (x) =>
      match([x.title, x.description, x.tags], q) &&
      (!filter || x.group === filter),
  )
  return (
    <>
      {section === "home" && (
        <>
          <div className="gc-hero gc-member-pass">
            <img
              className="gc-pass-seal"
              width={84}
              height={82}
              src="/portal/member-seal.webp"
              alt=""
            />
            <small>{t("Lifetime member", "Бессрочное членство")}</small>
            <h2>
              {t("Welcome, ", "Добро пожаловать, ")}
              <span>{m.name}</span>!
            </h2>
            <Link href="/portal/certificate">
              {l("certificate")} <HiOutlineArrowUpRight aria-hidden="true" />
            </Link>
          </div>
          <div className="gc-grid gc-actions">
            {[
              ["alerts", unread],
              ["inbox", chats],
              [
                "recipe",
                db.works.filter((x: Row) => x.kind === "recipe").length,
              ],
            ].map(([k, n]) => (
              <Link key={k} href={"/portal/" + k} className="gc-stat">
                <MemberIcon name={String(k)} />
                <b>{Number(n).toLocaleString(language)}</b>
                <span>{l(k)}</span>
              </Link>
            ))}
          </div>
          {m.prefs.digest !== false &&
            db.posts
              .filter((x: Row) => x.assigned && !x.seen)
              .slice(0, 2)
              .map((x: Row) => (
                <Link
                  key={x.id}
                  className="gc-row gc-card"
                  href="/portal/alerts"
                >
                  {text(x, "title")} ↗︎
                </Link>
              ))}
          <div className="gc-row">
            <h2>{t("From the editors", "От редакции")}</h2>
            <Link href="/portal/library">{l("library")} →</Link>
          </div>
          <div className="gc-grid gc-stories">
            {storiesList.slice(0, 3).map((x) => (
              <a className="gc-card" href={x.url} key={x.url}>
                <img src={x.banner} alt="" />
                <small>{x.group}</small>
                <h3>{x.title}</h3>
              </a>
            ))}
          </div>
        </>
      )}
      {["profile", "recipe"].includes(section) && (
        <Studio kind={section} db={db} run={run} />
      )}
      {section === "directory" && (
        <>
          <div className="gc-tools">
            <Search value={q} change={search} />
            <button onClick={() => select(filter ? "" : "recipe")}>
              {filter
                ? l("members")
                : t("Members’ recipes", "Рецепты участников")}
            </button>
          </div>
          {filter ? (
            cards(
              db.shared.filter(
                (x: Row) => x.kind === "recipe" && match(x.data, q),
              ),
            )
          ) : (
            <div className="gc-grid">
              {db.directory
                .filter((x: Row) => match(x.name, q))
                .map((x: Row) => {
                  const profile = db.shared.find((w: Row) => w.id === x.profile)
                  return (
                    <section className="gc-card" key={x.id}>
                      {profile?.data.photos?.[1] && (
                        <img
                          loading="lazy"
                          src={img(profile.data.photos[1])}
                          alt=""
                        />
                      )}
                      <h3>{x.name}</h3>
                      {profile && (
                        <button onClick={() => view(profile)}>
                          {t("View portfolio", "Открыть портфолио")} ↗︎
                        </button>
                      )}
                    </section>
                  )
                })}
            </div>
          )}
          {work && (
            <Modal title={work.holder_name} close={() => view(undefined)}>
              <Article work={work} recipes={db.shared} />
              <form
                onSubmit={async (e) => {
                  e.preventDefault()
                  if (
                    await run("report", {
                      id: work.id,
                      reason: new FormData(e.currentTarget).get("reason"),
                    })
                  )
                    view(undefined)
                }}
              >
                <label>
                  {t("Report a concern", "Сообщить о проблеме")}
                  <input name="reason" maxLength={500} required />
                </label>
                <button>{t("Send report", "Отправить жалобу")}</button>
              </form>
            </Modal>
          )}
        </>
      )}
      {section === "library" && (
        <>
          {feature && (
            <div className="gc-card gc-feature-campaign">
              <small>{l("feature")}</small>
              <h2>{text(feature, "title")}</h2>
              {content(feature)}
            </div>
          )}
          <div className="gc-tools">
            <Search value={q} change={search} />
            <select
              aria-label={l("category")}
              value={filter}
              onChange={(e) => select(e.target.value)}
            >
              <option value="">{t("All categories", "Все категории")}</option>
              {[...new Set(storiesList.map((x) => x.group))].map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
            <a className="btn" href="/about">
              {t("Read About Us", "О нас")} ↗︎
            </a>
          </div>
          <div className="gc-grid">
            {publications.map((x) => (
              <a className="gc-card" key={x.url} href={x.url}>
                <img loading="lazy" src={x.banner} alt="" />
                <small>
                  {x.group} · {date(x.date)}
                </small>
                <h3>{x.title}</h3>
                <p>{x.description}</p>
              </a>
            ))}
          </div>
          {!publications.length && <Blank />}
        </>
      )}
      {["alerts", "news", "channel"].includes(section) && (
        <>
          {section === "news" && (
            <a href="/press" className="btn">
              {t("Press archive", "Архив прессы")} ↗︎
            </a>
          )}
          <Search value={q} change={search} />
          {!posts.length && <Blank />}
          {posts.map((x: Row) => (
            <section className="gc-card" key={x.id}>
              <small>
                {x.assigned && !x.seen ? "● " : ""}
                {l(x.kind)} · {time(x.starts)}
              </small>
              <h3>{text(x, "title")}</h3>
              {section === "alerts" ? (
                <button
                  onClick={() => {
                    choose(x)
                    if (!x.seen) run("read", { id: x.id })
                  }}
                >
                  {t("Read", "Читать")} →
                </button>
              ) : (
                content(x)
              )}
            </section>
          ))}
          {alert && (
            <Modal title={text(alert, "title")} close={() => choose(undefined)}>
              {content(alert)}
            </Modal>
          )}
        </>
      )}
      {section === "certificate" && (
        <section className="gc-certificate">
          <img
            width="135"
            src="/portal/member-seal.webp"
            alt="Gastronomist International"
          />
          <small>{t("Lifetime membership", "Бессрочное членство")}</small>
          <h2>{m.name}</h2>
          <p>
            {m.type} · {date(m.date)}
          </p>
          <code>{m.serial}</code>
          <p>{l("verified")}</p>
          <Link className="btn" href="/#certificate-verifier">
            {t("Official verification", "Официальная проверка")}
          </Link>
        </section>
      )}
      {section === "prefs" && (
        <form
          className="gc-card"
          onSubmit={(e) => {
            e.preventDefault()
            sessionStorage.setItem("gi-chosen", "yes")
            run("prefs", {
              language,
              digest: new FormData(e.currentTarget).has("digest"),
            })
          }}
        >
          <Languages />
          <label>
            <input
              type="checkbox"
              name="digest"
              defaultChecked={m.prefs.digest !== false}
            />
            {t(
              "Show notification titles on the home screen",
              "Показывать заголовки уведомлений на главной",
            )}
          </label>
          <p>
            {t(
              "Only your name is listed by default. Manage each publication’s audience in your portfolio or studio.",
              "По умолчанию видно только имя. Аудитория каждой публикации настраивается в портфолио или студии.",
            )}
          </p>
          <button className="gold">
            {t("Save preferences", "Сохранить настройки")}
          </button>
        </form>
      )}
      {section === "help" && (
        <div className="gc-card">
          <h2>{t("How can we help?", "Чем вам помочь?")}</h2>
          <p>
            {db.settings["help_" + language] ||
              t(
                "Use Messages for private support. Never send passwords, payment card data or login codes.",
                "Напишите в личную поддержку. Не отправляйте пароли, данные карт или коды входа.",
              )}
          </p>
          <details>
            <summary>
              {t("Will I be charged again?", "Нужна повторная оплата?")}
            </summary>
            <p>
              {t(
                "No. Approved membership is for life.",
                "Нет. Членство бессрочное.",
              )}
            </p>
          </details>
          <Link href="/portal/inbox" className="btn">
            {l("inbox")} →
          </Link>
        </div>
      )}
    </>
  )
}

function Inbox({ admin, db, run }: { admin: boolean; db: Row; run: Run }) {
  const { l, t, time } = useCopy()
  const [revision, resetBanner] = useState(0)
  const [id, focus] = useState(""),
    [q, search] = useState("")
  const thread = db.inbox.find((x: Row) => x.id === id)
  const prefix = admin ? "admin." : ""
  return (
    <>
      <Search value={q} change={search} />
      {admin && <details className="gc-card">
        <summary>{t("New member message", "Новое сообщение участнику")}</summary>
        <form onSubmit={async e=>{e.preventDefault();const f=e.currentTarget;if(await run("admin.thread",Object.fromEntries(new FormData(f)))){f.reset();resetBanner(v=>v+1)}}}>
          <label>{t("Recipient", "Получатель")}<select name="recipient" required defaultValue=""><option value="">—</option>{db.members.filter((m:Row)=>m.uid && m.state==="active" && m.status==="verified").map((m:Row)=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
          <label>{t("Subject", "Тема")}<input name="subject" required maxLength={180}/></label>
          <label>{t("Message", "Сообщение")}<textarea name="body" maxLength={5000}/></label>
          <BannerField key={"new-"+revision}/><CampaignLinks/><CampaignLivePreview/>
          <button className="gold">{t("Send message", "Отправить сообщение")}</button>
        </form>
      </details>}
      {!admin && (
        <details className="gc-card">
          <summary>＋ {t("New conversation", "Начать диалог")}</summary>
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              const f = e.currentTarget
              if (await run("thread", Object.fromEntries(new FormData(f))))
                f.reset()
            }}
          >
            <label>
              {t("Subject", "Тема")}
              <input name="subject" maxLength={180} required />
            </label>
            <label>
              {l("category")}
              <select name="category">
                {[
                  "general",
                  "technical",
                  "billing",
                  "certificate",
                  "other",
                ].map((k) => (
                  <option value={k} key={k}>
                    {l(k)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t("Message", "Сообщение")}
              <textarea required name="body" maxLength={5000} />
            </label>
            <button className="gold">{t("Send", "Отправить")}</button>
          </form>
        </details>
      )}
      {!db.inbox.length && <Blank />}
      {db.inbox
        .filter((x: Row) => match(x, q))
        .map((x: Row) => (
          <button
            key={x.id}
            className="gc-row gc-card"
            onClick={() => {
              focus(x.id)
              run(prefix + "seen", { id: x.id })
            }}
          >
            <strong>
              {x.messages.some((m: Row) => m.staff !== admin && !m.seen)
                ? "● "
                : ""}
              {x.subject}
            </strong>
            <span>
              {x.name} · {l(x.category)} ·{" "}
              {x.closed ? t("Closed", "Закрыто") : t("Open", "Открыто")}
            </span>
          </button>
        ))}
      {thread && (
        <Modal close={() => focus("")} title={thread.subject}>
          {thread.messages.map((m: Row) => (
            <div className="gc-chat" key={m.id} data-own={m.staff === admin}>
              <small>
                {m.staff ? t("Administration", "Администрация") : thread.name} ·{" "}
                {time(m.created)} {m.seen ? "✓" : ""}
              </small>
              <CampaignContent item={m} admin={admin} />
            </div>
          ))}
          {!thread.closed && (
            <form
              onSubmit={async (e) => {
                e.preventDefault()
                const f = e.currentTarget
                if (
                  await run(prefix + "reply", {
                    id,
                    ...Object.fromEntries(new FormData(f)),
                  })
                )
                  { f.reset(); resetBanner(v=>v+1) }
              }}
            >
              <label>
                {t("Reply", "Ответ")}
                <textarea required={!admin} name="body" maxLength={5000} />
              </label>
              {admin && <><BannerField key={revision} /><CampaignLinks /><CampaignLivePreview/></>}
              <button className="gold">{t("Send", "Отправить")}</button>
            </form>
          )}
          {admin && (
            <button onClick={() => run("admin.close", { id })}>
              {thread.closed
                ? t("Reopen", "Открыть")
                : t("Close thread", "Закрыть диалог")}
            </button>
          )}
        </Modal>
      )}
    </>
  )
}
