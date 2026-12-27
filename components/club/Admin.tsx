"use client"
import { useState } from "react"
import Link from "next/link"
import { Article } from "./Studio"
import { Blank, match, Modal, Row, Run, Search, useCopy } from "./Common"
import { stories } from "./Desk"
import { BannerField, CampaignContent, CampaignLinks, CampaignLivePreview } from "./Campaign"
import CommandCenter from "./CommandCenter"

export default function Admin({
  db,
  section: k,
  run,
}: {
  db: Row
  section: string
  run: Run
}) {
  const { t, l, time, date, language } = useCopy()
  const [q, search] = useState(""),
    [filter, select] = useState("")
  const [action, set] = useState<Row>(),
    [draft, preview] = useState<Row>()
  const kind = "announcement"
  const [url, link] = useState("")
  const rows = (key: string): Row[] =>
    db[key].filter(
      (x: Row) =>
        match(x, q) &&
        (!filter || [x.state, x.status, x.stage, x.kind].includes(filter)),
    )
  const label: Record<string, string> = {
    pay: t("Confirm payment", "Подтвердить оплату"),
    reject: t("Reject application", "Отклонить заявку"),
    issue: t("Approve & issue", "Одобрить и выдать"),
    replace: t("Replace certificate", "Заменить сертификат"),
    activate: t("Membership activated", "Членство активировано"),
    revoke: t("Revoke certificate", "Аннулировать сертификат"),
    member: t("Manage access", "Управлять доступом"),
    moderate: t("Publish", "Опубликовать"),
    resolve: t("Resolve report", "Закрыть жалобу"),
    role: t("Administrator access", "Доступ администратора"),
    remove: t("Remove", "Удалить"),
    settings: l("settings"),
    post: t("Publish update", "Опубликовать обновление"),
    reply: t("Reply", "Ответ"),
    close: t("Thread status", "Статус диалога"),
    export: t("Export CSV", "Скачать CSV"),
    bootstrap: t("Initial administrator", "Первый администратор"),
  }
  const btn = (op: string, r: Row, approve = true) => {
    const title = approve ? label[op] : t("Return to author", "Вернуть автору")
    return (
      <button key={op + approve} onClick={() => set({ op, title, r, approve })}>
        {title}
      </button>
    )
  }
  function filters(keys: string[]) {
    return (
      <div className="gc-tools">
        <Search value={q} change={search} />
        {keys.length > 0 && (
          <select
            aria-label={t("Filter", "Фильтр")}
            value={filter}
            onChange={(e) => select(e.target.value)}
          >
            <option value="">{t("All", "Все")}</option>
            {keys.map((key) => (
              <option key={key} value={key}>
                {l(key)}
              </option>
            ))}
          </select>
        )}
      </div>
    )
  }
  const pending = (key: string) =>
    db[key].filter((x: Row) => x.state === "pending").length
  const stats: Record<string, number> = {
    members: db.members.filter(
      (m: Row) => m.uid && m.state === "active" && m.status === "verified",
    ).length,
    applications: db.applications.filter((x: Row) => x.state === "paid").length,
    payments: pending("applications"),
    claims: db.claims.filter((r: Row) => r.state === "linked").length,
    certificates: db.certificates.length,
    inbox: db.inbox.filter((x: Row) => !x.closed).length,
    moderation: db.works.filter((x: Row) => x.stage === "review").length,
    composer: db.posts.filter((x: Row) => x.kind === "announcement").length,
  }
  async function download() {
    if (!(await run("admin.export"))) return
    const lines = [
      ["Name", "Access", "Group", "Issue date"],
      ...rows("members").map((m) => [m.name, m.state, m.segment, m.date]),
    ]
    const csv = lines
      .map((line) =>
        line
          .map(
            (v) =>
              '"' +
              String(v)
                .replace(/^[\s]*[=+@-]/, "'$&")
                .replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n")
    const a = document.createElement("a")
    a.download = "GI-members.csv"
    a.href = URL.createObjectURL(
      new Blob(["\ufeff" + csv], { type: "text/csv" }),
    )
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  const postKind = (
    {
      composer: kind,
      library: "feature",
      channel: "channel",
      news: "news",
    } as Record<string, string>
  )[k]
  const filtered = rows(
    k === "payments"
      ? "applications"
      : k === "moderation"
        ? "works"
        : k === "roles"
          ? "admins"
          : k === "audit"
            ? "log"
            : db[k] && Array.isArray(db[k])
              ? k
              : "posts",
  )
  return (
    <>
      {k === "home" && (
        <>
          <CommandCenter stats={stats} />
          <div className="gc-hero">
            <small>{t("Executive overview", "Обзор руководителя")}</small>
            <h2>{t("Membership & operations", "Членство и управление")}</h2>
            <Link href="/admin/applications">
              {t("Review applications", "Проверить заявки")} →
            </Link>
          </div>
          <div className="gc-grid">
            {Object.entries(stats).map(([key, n]) => (
              <Link className="gc-stat" href={"/admin/" + key} key={key}>
                <b>{n.toLocaleString(language)}</b>
                {l(key)} ↗︎
              </Link>
            ))}
          </div>
          <p>
            {t(
              "Counts reflect linked active accounts, paid applications awaiting issuance, unverified payments, automatic activations, all certificates, open conversations, submissions awaiting review and announcements.",
              "Показаны активные аккаунты, оплаченные заявки к выдаче, неподтверждённые платежи, автоматические активации, все сертификаты, открытые диалоги, материалы на проверке и объявления.",
            )}
          </p>
        </>
      )}
      {["applications", "payments"].includes(k) && (
        <>
          {filters(
            k === "payments" ? [] : ["pending", "paid", "approved", "rejected"],
          )}
          {k === "payments" && (
            <p>
              {t(
                "Manual review only. Verify the payment outside this system before recording it.",
                "Только ручная проверка. Перед подтверждением проверьте поступление средств.",
              )}
            </p>
          )}
          {filtered
            .filter((x) => k === "applications" || x.state === "pending")
            .map((x) => (
              <details key={x.id} className="gc-card">
                <summary>
                  {x.details.name} · {l(x.state)} · {date(x.created)}
                </summary>
                <dl>
                  {Object.entries(x.details).map(([key, v]) => (
                    <div key={key}>
                      <dt>{l(key)}</dt>
                      <dd>{String(v)}</dd>
                    </div>
                  ))}
                </dl>
                <p>
                  {x.evidence} {x.note}
                </p>
                <div className="gc-tools">
                  {x.state === "pending" && btn("pay", x)}
                  {x.state === "paid" && btn("issue", x)}
                  {["pending", "paid"].includes(x.state) && btn("reject", x)}
                </div>
              </details>
            ))}
          {!(k === "payments"
            ? filtered.some((x) => x.state === "pending")
            : filtered.length) && <Blank />}
        </>
      )}
      {k === "claims" && (
        <>
          {filters(["unlinked", "issued", "linked"])}
          <p>
            {t(
              "Members activate automatically by email. No approval is needed.",
              "Участники активируют доступ по электронной почте. Подтверждение администратора не требуется.",
            )}
          </p>
          <div className="gc-activation-list">
            {filtered.map((x) => (
              <section key={x.id} className="gc-row">
                <div>
                  <strong>{x.name}</strong>
                  <p>
                    {x.kind} · {x.serial}
                  </p>
                </div>
                <div>
                  {x.email && <p>{x.email}</p>}
                  <small data-linked={x.state === "linked"}>{l(x.state)}</small>
                </div>
              </section>
            ))}
          </div>
          {!filtered.length && <Blank />}
        </>
      )}
      {k === "members" && (
        <>
          {filters(["active", "suspended", "revoked"])}
          <button onClick={download}>{label.export} ↓</button>
          {filtered.map((x) => (
            <details className="gc-card" key={x.id}>
              <summary>
                {x.name} ·{" "}
                {x.uid
                  ? l(x.state)
                  : t("Awaiting activation", "Ожидает активации")}{" "}
                · {x.segment}
              </summary>
              <p>
                {x.email} · {x.serial} · {x.type} · {date(x.date)}
              </p>
              <div className="gc-tools">
                {x.state !== "revoked" && btn("member", x)}
                {btn("replace", x)}
              </div>
            </details>
          ))}
          {!filtered.length && <Blank />}
        </>
      )}
      {k === "certificates" && (
        <>
          {filters(["verified", "expired", "revoked"])}
          <Link className="btn" href="/admin/applications">
            {t("Issue from paid application", "Выдать по оплаченной заявке")} →
          </Link>
          {filtered.map((x) => (
            <details className="gc-card" key={x.id}>
              <summary>
                {x.holder_name} · {x.serial_number} · {l(x.status)}
              </summary>
              <p>
                {x.certificate_type} · {date(x.issue_date)}
              </p>
              {x.member && (
                <p>
                  {t("Issuance history", "История выдачи")} ·{" "}
                  {db.certificates
                    .filter((v: Row) => v.member === x.member)
                    .map((v: Row) => v.serial_number)
                    .join(" / ")}
                </p>
              )}
              {x.status !== "revoked" && btn("revoke", x)}
            </details>
          ))}
        </>
      )}
      {k === "moderation" && (
        <>
          {filters(["profile", "recipe", "review", "live", "returned"])}
          {db.reports
            .filter((r: Row) => !r.resolved)
            .map((r: Row) => (
              <section className="gc-card" key={r.id}>
                <small>{t("Report", "Жалоба")}</small>
                <p>
                  {db.works.find((x: Row) => x.id === r.work)?.data.title ||
                    r.work}
                </p>
                <p>{r.reason}</p>
                {btn("resolve", r)}
              </section>
            ))}
          {filtered.map((x) => (
            <details key={x.id} className="gc-card">
              <summary>
                {x.name} · {x.data.title} · {l(x.stage)} · {l(x.visibility)}
              </summary>
              <Article work={x} />
              <div className="gc-tools">
                {x.stage === "review" && btn("moderate", x)}
                {x.stage !== "returned" && btn("moderate", x, false)}
              </div>
            </details>
          ))}
          {!filtered.length && <Blank />}
        </>
      )}
      {postKind && (
        <>
          <form
            key={k}
            className="gc-card"
            onSubmit={(e) => {
              e.preventDefault()
              const p = Object.fromEntries(
                new FormData(e.currentTarget),
              ) as Record<string, string>
              preview({
                ...p,
                url: p.url || url,
                kind: postKind,
                target: p.target || "all",
                starts: p.starts ? new Date(p.starts).toISOString() : "",
              })
            }}
          >
            {postKind === "feature" && (
              <label>
                {t("Canonical article", "Исходная статья")}
                <select
                  required
                  name="url"
                  value={url}
                  onChange={(e) => link(e.target.value)}
                >
                  <option value="">—</option>
                  {stories(language).map((s) => (
                    <option
                      key={s.url}
                      value={
                        "https://www.gastronomistinternational.com" + s.url
                      }
                    >
                      {s.title}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <div className="gc-campaign-heading"><small>GASTRONOMIST INTERNATIONAL</small><h2>{t("Campaign studio", "Студия публикаций")}</h2></div>
            <BannerField />
            <div className="gc-grid">
              {["", "ru_"].map((prefix) => (
                <div key={prefix}>
                  <label>
                    {l("title")} · {prefix ? "RU" : "EN"}
                    <input
                      name={prefix + "title"}
                      required={!prefix}
                      maxLength={180}
                    />
                  </label>
                  <label>
                    {t("Text", "Текст")} · {prefix ? "RU" : "EN"}
                    <textarea
                      name={prefix + "body"}
                      maxLength={5000}

                    />
                  </label>
                </div>
              ))}
            </div>
            <CampaignLinks bilingual destination={postKind !== "feature"} required={postKind === "channel"} />
            {k === "composer" && (
              <label>
                {t("Recipients", "Получатели")}
                <select name="target">
                  <option value="all">
                    {t("All active members", "Все активные участники")}
                  </option>
                  {Array.from(
                    new Set<string>(
                      db.members.map((m: Row) => m.segment).filter(Boolean),
                    ),
                  ).map((g) => (
                    <option key={g} value={"group:" + g}>
                      {t("Group", "Группа")} · {g}
                    </option>
                  ))}
                  {db.members
                    .filter((x: Row) => x.state === "active" && x.uid)
                    .map((x: Row) => (
                      <option key={x.id} value={"member:" + x.id}>
                        {x.name} · {x.email}
                      </option>
                    ))}
                </select>
              </label>
            )}
            <label>
              {t(
                "Schedule in local time · blank for now",
                "Местное время · пусто для публикации сейчас",
              )}
              <input type="datetime-local" name="starts" />
            </label>
            <CampaignLivePreview bilingual />
            <button className="gold">{t("Preview", "Просмотр")}</button>
          </form>
          {draft && (
            <Modal title={draft.title} close={() => preview(undefined)}>
              <CampaignContent item={draft} admin localized={false} />
              {draft.ru_title && <h3>{draft.ru_title}</h3>}
              {draft.ru_body && <CampaignContent item={{...draft, body:draft.ru_body, link_label:draft.ru_link_label, banner:""}} admin localized={false} />}
              <p>
                {draft.target} ·{" "}
                {draft.starts && time(draft.starts)}
              </p>
              <button
                className="gold"
                onClick={async () => {
                  if (await run("admin.post", draft)) preview(undefined)
                }}
              >
                {t("Confirm publication", "Подтвердить публикацию")}
              </button>
            </Modal>
          )}
          {filters([])}
          {rows("posts")
            .filter((x) => x.kind === postKind)
            .map((x) => (
              <section className="gc-card" key={x.id}>
                <small>
                  {time(x.starts)} ·{" "}
                  {new Date(x.starts) > new Date()
                    ? t("Scheduled", "Запланировано")
                    : t("Available", "Доступно")}
                </small>
                <h3>{x.title}</h3>
                <CampaignContent item={x} admin />
                <p>
                  {t("Assigned / read", "Назначено / прочитано")} · {x.assigned}{" "}
                  / {x.seen}
                </p>
                {x.receipts && (
                  <details>
                    <summary>
                      {t("Recipient log", "Журнал получателей")}
                    </summary>
                    {x.receipts.map((r: Row, i: number) => (
                      <p key={i}>
                        {r.name} ·{" "}
                        {r.read ? time(r.read) : t("Unread", "Не прочитано")}
                      </p>
                    ))}
                  </details>
                )}
                {btn("remove", x)}
              </section>
            ))}
        </>
      )}
      {k === "roles" && (
        <>
          {filtered.map((x) => (
            <section key={x.id} className="gc-card">
              <small>{t("Super Admin", "Суперадминистратор")}</small>
              <h3 style={{ overflowWrap: "anywhere" }}>{x.email}</h3>
              <p>
                {t(
                  "Only this verified account can administer Gastronomist International. Changing the owner requires a database administrator.",
                  "Управлять Gastronomist International может только эта подтверждённая учётная запись. Для смены владельца обратитесь к администратору базы данных.",
                )}
              </p>
            </section>
          ))}
        </>
      )}
      {k === "settings" && (
        <form
          className="gc-card"
          onSubmit={(e) => {
            e.preventDefault()
            const f = new FormData(e.currentTarget)
            run("admin.settings", {
              ...Object.fromEntries(f),
              accepting: f.has("accepting"),
              public_sharing: f.has("public_sharing"),
            })
          }}
        >
          <label>
            <input
              name="accepting"
              type="checkbox"
              defaultChecked={db.settings.accepting}
            />
            {t("Accept applications", "Принимать заявки")}
          </label>
          <label>
            <input
              name="public_sharing"
              type="checkbox"
              defaultChecked={db.settings.public_sharing}
            />
            {t(
              "Enable opt-in public sharing after moderation",
              "Разрешить открытые ссылки после модерации с согласия автора",
            )}
          </label>
          {["en", "ru"].map((lang) => (
            <div key={lang}>
              <label>
                {l("help")} · {lang.toUpperCase()}
                <textarea
                  maxLength={5000}
                  name={"help_" + lang}
                  defaultValue={db.settings["help_" + lang]}
                />
              </label>
              <label>
                {t(
                  "Manual payment instructions after application · leave empty until ready",
                  "Инструкции по оплате после подачи заявки · можно оставить пустым",
                )}{" "}
                · {lang.toUpperCase()}
                <textarea
                  maxLength={5000}
                  name={"payment_" + lang}
                  defaultValue={db.settings["payment_" + lang]}
                />
              </label>
            </div>
          ))}
          <button className="gold">
            {t("Save settings", "Сохранить настройки")}
          </button>
        </form>
      )}
      {k === "audit" && (
        <>
          {filters([])}
          <small>{t("Latest 500 events", "Последние 500 событий")}</small>
          {filtered.map((x) => (
            <details key={x.id} className="gc-card">
              <summary>
                {time(x.created)} ·{" "}
                {label[x.action.split(".").pop()] || x.action}
              </summary>
              <p>
                {db.admins.find((u: Row) => u.id === x.actor)?.email || x.actor}{" "}
                → {x.subject}
              </p>
              <p>{x.reason}</p>
            </details>
          ))}
        </>
      )}
      {action && (
        <Modal title={action.title} close={() => set(undefined)}>
          <p>
            {action.r.name ||
              action.r.holder_name ||
              action.r.title ||
              action.r.details?.name}{" "}
            · {action.r.email || action.r.serial_number}
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              const { r, op, approve } = action
              const res = await run("admin." + op, {
                id: r.id,
                version: r.updated,
                email: r.email,
                approve,
                ...Object.fromEntries(new FormData(e.currentTarget)),
              })
              if (res) set(undefined)
            }}
          >
            {action.op === "pay" && (
              <label>
                {t(
                  "Evidence reference · no card details",
                  "Подтверждающая ссылка или номер · без данных карты",
                )}
                <input required name="evidence" maxLength={500} />
              </label>
            )}
            {["issue", "replace"].includes(action.op) && (
              <>
                <label>
                  {t(
                    "Unique certificate number",
                    "Уникальный номер сертификата",
                  )}
                  <input
                    required
                    name="serial"
                    pattern={"[A-Za-z0-9\\-]{3,40}"}
                  />
                </label>
                <label>
                  {t("Certificate type", "Тип сертификата")}
                  <input
                    required
                    maxLength={120}
                    name="type"
                    defaultValue={action.r.type}
                  />
                </label>
              </>
            )}
            {action.op === "member" && (
              <>
                <label>
                  {t("Access", "Доступ")}
                  <select name="state" defaultValue={action.r.state}>
                    <option value="active">{l("active")}</option>
                    <option value="suspended">{l("suspended")}</option>
                  </select>
                </label>
                <label>
                  {t("Group", "Группа")}
                  <input
                    name="segment"
                    defaultValue={action.r.segment}
                    maxLength={100}
                  />
                </label>
              </>
            )}
            <label>
              {action.op === "moderate"
                ? t("Feedback visible to the author", "Отзыв для автора")
                : l("reason")}
              <textarea name="reason" maxLength={500} required />
            </label>
            <button className="gold">
              {t("Confirm", "Подтвердить")} · {action.title}
            </button>
          </form>
        </Modal>
      )}
    </>
  )
}
