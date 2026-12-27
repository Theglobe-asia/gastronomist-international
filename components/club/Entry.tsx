"use client"
import { useState } from "react"
import { Row, Languages, Logout, Install, Stamp, call, useCopy } from "./Common"
export function Entry({
  session: s,
  admin = false,
  instructions,
}: {
  session: Row | null
  admin?: boolean
  instructions?: Row
}) {
  const { t, l, language } = useCopy()
  const manual = instructions?.[language] || instructions?.en
  const [step, set] = useState(admin ? "email" : "welcome")
  const [email, address] = useState("")
  const [factor, save] = useState<Row>()
  const [err, error] = useState("")
  const [busy, wait] = useState(false)
  const [done, finish] = useState(false)
  const title = admin
    ? t("Command Center", "Центр управления")
    : t("Member Portal", "Кабинет участника")
  async function submit(op: string, p: Row) {
    wait(true)
    error("")
    try {
      const value = await call(op, p)
      if (op === "otp") set("login")
      else if (op === "enroll") save(value)
      else if (op === "claim") finish(true)
      else location.replace(admin ? "/admin" : "/portal")
    } catch (e) {
      error(
        l(
          ["auth", "limited", "invalid", "conflict", "denied"].includes(
            (e as Error).message,
          )
            ? (e as Error).message
            : "unavailable",
        ),
      )
    } finally {
      wait(false)
    }
  }
  function code(op: string) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit(op, {
            email,
            code: new FormData(e.currentTarget).get("code"),
            factor: factor?.id,
          })
        }}
      >
        <label>
          {op === "mfa"
            ? t("Authenticator code", "Код из приложения")
            : t("Check your email for a sign-in code", "Введите код из письма")}
          <input
            name="code"
            required
            autoComplete="one-time-code"
            inputMode="numeric"
            pattern="[0-9]{6,10}"
          />
        </label>
        <button className="gold">{t("Continue", "Далее")} →</button>
      </form>
    )
  }
  const welcome = !admin && !s && step === "welcome"
  return (
    <main className="gc gc-entry">
      <header>
        <Stamp />
        <div className="gc-tools">
          {!admin && <Install />}
          <Languages />
          {s && <Logout />}
        </div>
      </header>
      <div className="gc-entry-grid">
        <section>
          <small className="gc-kicker">{title}</small>
          <h1>
            {step === "apply"
              ? t("Become a member", "Вступить в организацию")
              : welcome
                ? t(
                    "Are you a member of Gastronomist International?",
                    "Вы состоите в Gastronomist International?",
                  )
                : admin
                  ? title
                  : s
                    ? t("Activate your membership", "Активация членства")
                    : step === "claim"
                      ? t("Verify your identity", "Подтвердите личность")
                      : t("Welcome back", "С возвращением")}
          </h1>
          <fieldset disabled={busy}>
            {step === "apply" ? (
              <>
                {done ? (
                  <p role="status">
                    {manual
                      ? t(
                          "Your request has been received. ",
                          "Заявка получена. ",
                        ) + manual
                      : t(
                          "Your request has been received. Administration will contact you about the one-time fee. No online payment is required here.",
                          "Заявка получена. Администрация свяжется с вами по поводу разового взноса. Оплата на этой странице не требуется.",
                        )}
                  </p>
                ) : (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault()
                      wait(true)
                      error("")
                      try {
                        const res = await fetch("/api/contact", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify(
                            Object.fromEntries(new FormData(e.currentTarget)),
                          ),
                        })
                        if (!res.ok) {
                          const j = await res.json()
                          error(
                            l(
                              ["paused", "limited", "invalid"].includes(j.error)
                                ? j.error
                                : "unavailable",
                            ),
                          )
                        } else finish(true)
                      } catch {
                        error(l("unavailable"))
                      } finally {
                        wait(false)
                      }
                    }}
                  >
                    <div className="gc-grid">
                      {[
                        "name",
                        "email",
                        "countryCode",
                        "phoneNumber",
                        "currentPosition",
                        "currentCompany",
                        "experience",
                        "address",
                        "reason",
                      ].map((k) => (
                        <label key={k}>
                          {l(k)}
                          {k === "reason" ? (
                            <textarea name={k} maxLength={5000} />
                          ) : (
                            <input
                              name={k}
                              type={k === "email" ? "email" : "text"}
                              required={[
                                "name",
                                "email",
                                "countryCode",
                                "phoneNumber",
                                "currentPosition",
                              ].includes(k)}
                              maxLength={k === "name" ? 160 : 500}
                            />
                          )}
                        </label>
                      ))}
                    </div>
                    <button className="gold">
                      {t("Submit application", "Отправить заявку")}
                    </button>
                  </form>
                )}
                <button
                  className="gc-link"
                  onClick={() => {
                    set("welcome")
                    finish(false)
                  }}
                >
                  ← {t("Back", "Назад")}
                </button>
              </>
            ) : welcome ? (
              <>
                <div className="gc-tools">
                  <button className="gold" onClick={() => set("claim")}>
                    {t("Yes, activate", "Да, активировать")} ↗︎
                  </button>
                  <button onClick={() => set("apply")}>
                    {t("No, become a member", "Нет, вступить")}
                  </button>
                </div>
                <button className="gc-link" onClick={() => set("email")}>
                  {t("Already activated? Sign in", "Уже активировали? Войти")} →
                </button>
              </>
            ) : !s ? (
              step === "login" ? (
                <>
                  {code("login")}
                  <button onClick={() => set("email")}>
                    {t("Change email", "Изменить почту")}
                  </button>
                </>
              ) : (
                <>
                  <p>
                    {t(
                      "Enter your email for a one-time code. Existing certificate holders never pay again.",
                      "Введите почту для разового кода. Повторная оплата действующим участникам не требуется.",
                    )}
                  </p>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      submit("otp", { email })
                    }}
                  >
                    <label>
                      {l("email")}
                      <input
                        value={email}
                        onChange={(e) => address(e.target.value)}
                        type="email"
                        required
                        autoComplete="email"
                      />
                    </label>
                    <button className="gold">
                      {t("Send code", "Получить код")} →
                    </button>
                  </form>
                  {!admin && (
                    <button className="gc-link" onClick={() => set("welcome")}>
                      ← {t("Back", "Назад")}
                    </button>
                  )}
                </>
              )
            ) : admin ? (
              !s.admin ? (
                <p>{l("denied")}</p>
              ) : s.factor || factor ? (
                <>
                  {factor && (
                    <>
                      <p>
                        {t(
                          "Add this setup key to your authenticator. Keep it private.",
                          "Добавьте ключ в приложение-аутентификатор. Храните его в тайне.",
                        )}
                      </p>
                      <code>{factor.secret}</code>
                    </>
                  )}
                  {code("mfa")}
                </>
              ) : (
                <button className="gold" onClick={() => submit("enroll", {})}>
                  {t("Set up authenticator", "Настроить аутентификатор")}
                </button>
              )
            ) : s.state ? (
              <p>
                {l(s.state)} ·{" "}
                {t(
                  "Please contact administration.",
                  "Свяжитесь с администрацией.",
                )}
              </p>
            ) : done ? (
              <p role="status">
                {t(
                  "If the certificate is eligible, our team will review your identity. Sign in again after approval.",
                  "Если сертификат подходит, мы проверим вашу личность. Войдите снова после одобрения.",
                )}
              </p>
            ) : (
              <>
                {s.application && (
                  <p>
                    {t("Application", "Заявка")} · {l(s.application)}
                  </p>
                )}
                {s.application === "pending" && manual && <p>{manual}</p>}
                <p>
                  {t(
                    "For your protection, administration confirms each certificate holder before granting access.",
                    "Администрация подтверждает личность владельца каждого сертификата до открытия доступа.",
                  )}
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    submit("claim", {
                      serial: new FormData(e.currentTarget).get("serial"),
                    })
                  }}
                >
                  <label>
                    {t("Certificate number", "Номер сертификата")}
                    <input
                      required
                      name="serial"
                      minLength={3}
                      maxLength={40}
                      autoComplete="off"
                    />
                  </label>
                  <button className="gold">
                    {t("Request activation", "Запросить активацию")}
                  </button>
                </form>
              </>
            )}
          </fieldset>
          {(busy || err) && (
            <div role="status">
              {busy ? t("Please wait…", "Подождите…") : err}
            </div>
          )}
        </section>
        <aside className="gc-photo">
          <div>
            <small>Gastronomist International</small>
            <span>
              {admin
                ? t("Administration", "Администрация")
                : t("Lifetime membership", "Бессрочное членство")}
            </span>
          </div>
        </aside>
      </div>
    </main>
  )
}
