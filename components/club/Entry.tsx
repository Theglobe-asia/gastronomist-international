"use client"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import {
  HiOutlineArrowRight,
  HiOutlineEnvelope,
  HiOutlineIdentification,
  HiOutlineLockClosed,
} from "react-icons/hi2"
import { Row, Languages, Logout, Install, Stamp, call, useCopy } from "./Common"

function MemberMasthead() {
  return (
    <Link
      className="gc-masthead"
      href="/"
      aria-label="Gastronomist International"
    >
      <span className="gc-plate">
        <Image
          priority
          unoptimized
          src="/portal/member-seal.webp"
          alt=""
          width={1267}
          height={1241}
        />
      </span>
      <span className="gc-wordmark">
        Gastronomist
        <br />
        International App
      </span>
    </Link>
  )
}

function World() {
  return (
    <div className="gc-world" aria-hidden="true">
      <div>
        <i />
        <i />
        <i />
        <i />
      </div>
    </div>
  )
}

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
  const [step, set] = useState<
    "start" | "register" | "login" | "apply" | "result"
  >("start")
  const [email, address] = useState("")
  const [serial, setSerial] = useState("")
  const [factor, save] = useState<Row>()
  const [statusOnly, track] = useState(false)
  const [result, status] = useState("")
  const [err, error] = useState("")
  const [busy, wait] = useState(false)
  const [done, finish] = useState(false)
  const [delay, count] = useState(0)
  const field = useRef<HTMLInputElement>(null)
  const staffAuth = admin && !!s?.admin
  const title = admin
    ? t("Command Center", "Центр управления")
    : t("Member Portal", "Кабинет участника")
  const entry = admin || statusOnly || step === "register"
  useEffect(() => {
    if (!delay) return
    const timer = setTimeout(() => count(delay - 1), 1000)
    return () => clearTimeout(timer)
  }, [delay])
  useEffect(() => {
    if (step === "register" || step === "login" || statusOnly)
      field.current?.focus()
  }, [step, statusOnly, busy])
  function reset() {
    set("start")
    error("")
    track(false)
    address("")
    setSerial("")
    finish(false)
    status("")
  }
  async function submit(op: string, code?: string) {
    if (busy) return
    wait(true)
    error("")
    try {
      const data = await call(op, {
        email,
        serial,
        code,
        statusOnly,
        factor: factor?.id,
      })
      if (op === "otp") {
        if (data.needsEmail) set("register")
        else {
          if (step === "login" && field.current) field.current.value = ""
          set("login")
          count(60)
        }
      } else if (op === "enroll") save(data)
      else if (statusOnly) {
        status(data.application || "")
        set("result")
      } else
        location.replace(
          admin ? (op === "login" ? "/access" : "/admin/home") : "/portal/home",
        )
    } catch (e) {
      const key = (e as Error).message
      error(
        l(
          [
            "membership",
            "limited",
            "invalid",
            "conflict",
            "auth",
            "denied",
          ].includes(key)
            ? key
            : "unavailable",
        ),
      )
    } finally {
      wait(false)
    }
  }
  const heading =
    step === "apply"
      ? t("Become a member", "Вступить в организацию")
      : step === "login"
        ? t("Check your email", "Проверьте почту")
        : step === "register"
          ? t("Your email", "Ваша почта")
          : statusOnly
            ? t("Application status", "Статус заявки")
            : staffAuth
              ? t("Confirm sign-in", "Подтвердите вход")
              : admin
                ? t("Welcome back", "С возвращением")
                : title
  function codeForm(mfa: boolean) {
    return (
      <form
        key={mfa ? "factor" : "emailCode"}
        onSubmit={(e) => {
          e.preventDefault()
          submit(
            mfa ? "mfa" : "login",
            String(new FormData(e.currentTarget).get("code")).trim(),
          )
        }}
      >
        <label>
          {mfa
            ? t("Authenticator code", "Код из приложения")
            : t("Email code", "Код из письма")}
          <input
            ref={field}
            className="gc-code"
            autoComplete="one-time-code"
            autoCapitalize="off"
            name="code"
            required
            inputMode="numeric"
            pattern={mfa ? "[0-9]{6}" : "[0-9]{6,10}"}
            maxLength={mfa ? 6 : 10}
          />
        </label>
        <button className="gold">
          {t("Continue", "Продолжить")} <HiOutlineArrowRight />
        </button>
      </form>
    )
  }
  return (
    <main className="gc gc-entry" data-admin={admin}>
      <header>
        {admin && <Stamp />}
        <div className="gc-tools">
          {!admin && <Install />}
          <Languages />
          {s && <Logout />}
        </div>
      </header>
      <div className="gc-entry-grid" data-step={step}>
        {!admin && <MemberMasthead />}
        <section>
          {admin ? <small className="gc-kicker">{title}</small> : null}
          <h1>{heading}</h1>
          <fieldset key={step} disabled={busy} aria-busy={busy}>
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
                    reset()
                    finish(false)
                  }}
                >
                  ← {t("Back", "Назад")}
                </button>
              </>
            ) : step === "result" ? (
              <>
                <p role="status">
                  {result
                    ? l(result)
                    : t(
                        "No application found for this email.",
                        "Заявка с этой почтой не найдена.",
                      )}
                </p>
                {result === "pending" && manual && <p>{manual}</p>}
                <button className="gc-link" onClick={reset}>
                  ← {t("Back", "Назад")}
                </button>
              </>
            ) : staffAuth ? (
              s?.factor || factor ? (
                <>
                  {factor && (
                    <>
                      <p>
                        {t(
                          "Add this private key to your authenticator.",
                          "Добавьте секретный ключ в приложение-аутентификатор.",
                        )}
                      </p>
                      <code>{factor.secret}</code>
                    </>
                  )}
                  {codeForm(true)}
                </>
              ) : (
                <button className="gold" onClick={() => submit("enroll")}>
                  {t("Set up authenticator", "Настроить аутентификатор")}
                </button>
              )
            ) : s && admin ? (
              <p>{l("denied")}</p>
            ) : !admin && s?.state ? (
              <p>
                {t(
                  "Membership access is unavailable. Please contact administration.",
                  "Доступ к кабинету закрыт. Свяжитесь с администрацией.",
                )}
              </p>
            ) : step === "login" ? (
              <>
                <p>
                  {email
                    ? t(
                        "Enter the code sent to ",
                        "Введите код, отправленный на ",
                      ) + email
                    : t(
                        "Enter the code sent to your registered email.",
                        "Введите код, отправленный на вашу почту.",
                      )}
                </p>
                {codeForm(false)}
                <div className="gc-row">
                  <button className="gc-link" onClick={reset}>
                    ← {t("Start over", "Сначала")}
                  </button>
                  <button
                    className="gc-link"
                    disabled={delay > 0}
                    onClick={() => submit("otp")}
                  >
                    {t("Resend code", "Отправить ещё раз")}
                    {delay > 0 ? " · " + delay : ""}
                  </button>
                </div>
              </>
            ) : (
              <>
                <p
                  className={entry ? undefined : "gc-serial-note"}
                  id="gc-entry-hint"
                >
                  {step === "register"
                    ? t(
                        "Enter your email once to activate your membership.",
                        "Укажите почту один раз для активации членства.",
                      )
                    : statusOnly
                      ? t(
                          "Use the email on your application.",
                          "Введите почту из вашей заявки.",
                        )
                      : admin
                        ? t(
                            "Enter your administrator email to sign in.",
                            "Введите почту администратора для входа.",
                          )
                        : t(
                            "Enter the number on your certificate to activate your membership or sign in.",
                            "Введите номер сертификата для активации членства или входа.",
                          )}
                </p>
                <form
                  key={entry ? "email" : "serial"}
                  onSubmit={(e) => {
                    e.preventDefault()
                    submit("otp")
                  }}
                >
                  {entry ? (
                    <label>
                      {l("email")}
                      <span className="gc-key">
                        <HiOutlineEnvelope />
                        <input
                          ref={field}
                          value={email}
                          onChange={(e) => address(e.target.value)}
                          type="email"
                          name="email"
                          maxLength={254}
                          required
                          autoComplete="email"
                          placeholder="name@example.com"
                        />
                      </span>
                    </label>
                  ) : (
                    <label>
                      <span className="sr-only">
                        {t("Membership code", "Номер участника")}
                      </span>
                      <span className="gc-key">
                        <HiOutlineIdentification />
                        <input
                          name="serial"
                          aria-describedby="gc-entry-hint"
                          placeholder={t(
                            "Enter your membership code",
                            "Введите номер участника",
                          )}
                          value={serial}
                          onChange={(e) =>
                            setSerial(e.target.value.toUpperCase())
                          }
                          required
                          spellCheck={false}
                          autoCapitalize="characters"
                          autoComplete="off"
                          maxLength={55}
                        />
                      </span>
                    </label>
                  )}
                  <button className="gold">
                    {entry
                      ? t("Send code", "Получить код")
                      : t("Continue", "Продолжить")}{" "}
                    <HiOutlineArrowRight />
                  </button>
                </form>
                {step === "register" || statusOnly ? (
                  <button className="gc-link" onClick={reset}>
                    ← {t("Back", "Назад")}
                  </button>
                ) : (
                  <>
                    <p className="gc-trust">
                      <HiOutlineLockClosed />
                      {t(
                        "You’ll stay signed in on this device.",
                        "Вход сохранится на этом устройстве.",
                      )}
                    </p>
                    {!admin && (
                      <div className="gc-entry-links">
                        <button
                          className="gc-link"
                          onClick={() => {
                            error("")
                            set("apply")
                          }}
                        >
                          {t("Become a member", "Стать участником")}
                        </button>
                        <button
                          className="gc-link"
                          onClick={() => {
                            error("")
                            track(true)
                          }}
                        >
                          {t("Check application", "Статус заявки")}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </fieldset>
          {busy && <div role="status">{t("Please wait…", "Подождите…")}</div>}
          {err && (
            <p className="gc-alert" role="alert">
              {err}
            </p>
          )}
        </section>
        {admin ? (
          <aside className="gc-photo" aria-hidden="true">
            <div>
              <small>Gastronomist International</small>
              <span>{t("Administration", "Администрация")}</span>
            </div>
          </aside>
        ) : (
          <World />
        )}
      </div>
    </main>
  )
}
