// components/ContactWidget.tsx
'use client'

import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { HiOutlineUserPlus } from 'react-icons/hi2'
import { useLanguage } from '@/components/LanguageProvider'

type SubmissionToastStatus = 'sending' | 'success' | 'error'

const contactWidgetCopy = {
  en: {
    applyMembership: 'Apply for Membership',
    organization: 'Gastronomist International',
    title: 'Membership Application',
    description:
      'Submit your professional details first. After submission, you will be redirected to complete the membership fee.',
    fullName: 'Full name',
    email: 'Email',
    countryCode: 'Country code (e.g. +389)',
    phoneNumber: 'Telephone number',
    address: 'Address',
    currentPosition: 'Current position',
    currentCompany: 'Current company',
    experience: 'Experience (e.g. 1-5 years)',
    reason: 'Tell us why you want to join',
    submitting: 'Submitting…',
    submitApplication: 'Submit Application',
    cancel: 'Cancel',
    close: 'Close membership application',
    success: 'Application submitted ✓ Redirecting to membership fee…',
    sendFailed: 'Send failed',

    toastSendingTitle: 'Sending Application',
    toastSendingMessage: 'Please wait while your membership application is being submitted.',
    toastSuccessTitle: 'Application Sent Successfully',
    toastSuccessMessage: 'Your application was submitted. You will now be redirected to complete the membership fee.',
    toastErrorTitle: 'Submission Failed',
  },
  ru: {
    applyMembership: 'Подать заявку на членство',
    organization: 'Gastronomist International',
    title: 'Заявка на членство',
    description:
      'Сначала отправьте свои профессиональные данные. После отправки вы будете перенаправлены для завершения оплаты членского взноса.',
    fullName: 'Полное имя',
    email: 'Электронная почта',
    countryCode: 'Код страны (например, +389)',
    phoneNumber: 'Номер телефона',
    address: 'Адрес',
    currentPosition: 'Текущая должность',
    currentCompany: 'Текущая компания',
    experience: 'Опыт работы (например, 1–5 лет)',
    reason: 'Расскажите, почему вы хотите присоединиться',
    submitting: 'Отправка…',
    submitApplication: 'Отправить заявку',
    cancel: 'Отмена',
    close: 'Закрыть заявку на членство',
    success: 'Заявка отправлена ✓ Перенаправление к оплате членского взноса…',
    sendFailed: 'Не удалось отправить',

    toastSendingTitle: 'Отправка заявки',
    toastSendingMessage: 'Пожалуйста, подождите, пока ваша заявка на членство отправляется.',
    toastSuccessTitle: 'Заявка успешно отправлена',
    toastSuccessMessage: 'Ваша заявка отправлена. Сейчас вы будете перенаправлены к оплате членского взноса.',
    toastErrorTitle: 'Ошибка отправки',
  },
}

export default function ContactWidget() {
  const router = useRouter()
  const { language } = useLanguage()
  const copy = contactWidgetCopy[language]

  const [open, setOpen] = useState(false)
  const [sending, setSending] = useState(false)
  const [ok, setOk] = useState<null | string>(null)
  const [err, setErr] = useState<null | string>(null)
  const [toastStatus, setToastStatus] = useState<null | SubmissionToastStatus>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const params = new URLSearchParams(window.location.search)

    if (params.get('register') === '1') {
      setOpen(true)
    }
  }, [])

  function closeModal() {
    setOpen(false)
    setOk(null)
    setErr(null)
    setToastStatus(null)

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)

      if (params.get('register') === '1') {
        router.replace('/')
      }
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const form = e.currentTarget

    setSending(true)
    setOk(null)
    setErr(null)
    setToastStatus('sending')

    const data = Object.fromEntries(new FormData(form).entries())

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j.error || `HTTP ${res.status}`)
      }

      form.reset()

      setOk(copy.success)
      setToastStatus('success')

      setTimeout(() => {
        setOk(null)
        setToastStatus(null)
        setOpen(false)
        router.push('/membership-fee')
      }, 5000)
    } catch (e: any) {
      const errorMessage = e?.message || copy.sendFailed

      setErr(errorMessage)
      setToastStatus('error')
    } finally {
      setSending(false)
    }
  }

  const toastTitle =
    toastStatus === 'sending'
      ? copy.toastSendingTitle
      : toastStatus === 'success'
        ? copy.toastSuccessTitle
        : copy.toastErrorTitle

  const toastMessage =
    toastStatus === 'sending'
      ? copy.toastSendingMessage
      : toastStatus === 'success'
        ? copy.toastSuccessMessage
        : err || copy.sendFailed

  return (
    <>
      <div className="gi-membership-launcher">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="gi-membership-launcher-button"
          aria-label={copy.applyMembership}
          title={copy.applyMembership}
        >
          <HiOutlineUserPlus aria-hidden="true" />
          <span>{language === "ru" ? "Вступить" : "Join"}</span>
        </button>
      </div>

      {toastStatus && (
        <div className="gi-submit-toast-screen" role="status" aria-live="polite">
          <div className={`gi-submit-toast gi-submit-toast-${toastStatus}`}>
            <div className="gi-toast-icon-wrap" aria-hidden="true">
              {toastStatus === 'sending' && (
                <div className="gi-toast-motion-lines">
                  <span />
                  <span />
                  <span />
                </div>
              )}

              <div
                className={`gi-toast-envelope ${
                  toastStatus === 'sending'
                    ? 'is-sending'
                    : toastStatus === 'success'
                      ? 'is-success'
                      : 'is-error'
                }`}
              >
                <span className="gi-toast-envelope-flap" />
                <span className="gi-toast-envelope-body" />

                {toastStatus === 'success' && (
                  <svg
                    className="gi-toast-check"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 12.5l4.2 4.2L19 7"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}

                {toastStatus === 'error' && (
                  <span className="gi-toast-error-mark">!</span>
                )}
              </div>
            </div>

            <div className="gi-submit-toast-copy">
              <strong>{toastTitle}</strong>
              <span>{toastMessage}</span>
            </div>
          </div>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-md"
            onClick={closeModal}
          />

          <div className="gi-membership-modal relative w-full max-w-2xl rounded-2xl border border-yellow-400/25 bg-[#10151d] p-4 sm:p-6 shadow-lg">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                background: `
                  radial-gradient(700px 260px at 20% 0%, rgba(212,163,54,0.18), transparent 60%),
                  radial-gradient(600px 240px at 90% 10%, rgba(255,230,160,0.10), transparent 62%),
                  linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.015))
                `,
              }}
            />

            <div className="relative">
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-yellow-300">
                    {copy.organization}
                  </p>

                  <h3 className="mt-2 text-2xl font-semibold text-white">
                    {copy.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-neutral-300">
                    {copy.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  aria-label={copy.close}
                  className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-neutral-300 transition hover:border-yellow-400/40 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={onSubmit} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    name="name"
                    placeholder={copy.fullName}
                    required
                    className="w-full rounded-xl border border-yellow-400/15 bg-black/40 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-yellow-400/50"
                  />

                  <input
                    name="email"
                    type="email"
                    placeholder={copy.email}
                    required
                    className="w-full rounded-xl border border-yellow-400/15 bg-black/40 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-yellow-400/50"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-[0.72fr_1.28fr]">
                  <input
                    name="countryCode"
                    type="tel"
                    placeholder={copy.countryCode}
                    required
                    className="w-full rounded-xl border border-yellow-400/15 bg-black/40 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-yellow-400/50"
                  />

                  <input
                    name="phoneNumber"
                    type="tel"
                    placeholder={copy.phoneNumber}
                    required
                    className="w-full rounded-xl border border-yellow-400/15 bg-black/40 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-yellow-400/50"
                  />
                </div>

                <input
                  name="address"
                  placeholder={copy.address}
                  className="w-full rounded-xl border border-yellow-400/15 bg-black/40 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-yellow-400/50"
                />

                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    name="currentPosition"
                    placeholder={copy.currentPosition}
                    className="w-full rounded-xl border border-yellow-400/15 bg-black/40 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-yellow-400/50"
                  />

                  <input
                    name="currentCompany"
                    placeholder={copy.currentCompany}
                    className="w-full rounded-xl border border-yellow-400/15 bg-black/40 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-yellow-400/50"
                  />
                </div>

                <input
                  name="experience"
                  placeholder={copy.experience}
                  className="w-full rounded-xl border border-yellow-400/15 bg-black/40 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-yellow-400/50"
                />

                <textarea
                  name="reason"
                  placeholder={copy.reason}
                  className="min-h-[110px] w-full rounded-xl border border-yellow-400/15 bg-black/40 px-4 py-3 text-white outline-none transition placeholder:text-neutral-500 focus:border-yellow-400/50"
                />

                <div className="flex flex-wrap items-center gap-3 pt-3">
                  <button
                    type="submit"
                    disabled={sending}
                    className="rounded-xl border border-yellow-400/50 bg-gradient-to-r from-yellow-500 to-yellow-200 px-5 py-3 font-semibold text-black transition hover:scale-[1.02] disabled:opacity-60"
                  >
                    {sending ? copy.submitting : copy.submitApplication}
                  </button>

                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-xl border border-white/15 px-5 py-3 text-white transition hover:border-yellow-400/40"
                  >
                    {copy.cancel}
                  </button>

                  {ok && <span className="text-sm text-green-400">{ok}</span>}
                  {err && <span className="text-sm text-red-400">{err}</span>}
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        .gi-submit-toast-screen {
          position: fixed;
          inset: 0;
          z-index: 90;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          background: rgba(0, 0, 0, 0.78);
          backdrop-filter: blur(12px);
          animation: giToastScreenEnter 0.26s ease-out both;
        }

        .gi-submit-toast {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 18px;
          width: min(430px, 100%);
          min-height: 280px;
          border: 1px solid rgba(212, 163, 54, 0.34);
          border-radius: 28px;
          padding: 34px 28px;
          text-align: center;
          background:
            radial-gradient(520px 190px at 50% 0%, rgba(212, 163, 54, 0.24), transparent 62%),
            linear-gradient(180deg, rgba(20, 20, 20, 0.98), rgba(6, 6, 6, 0.96));
          box-shadow:
            0 28px 90px rgba(0, 0, 0, 0.58),
            inset 0 1px 0 rgba(255, 255, 255, 0.08);
          backdrop-filter: blur(18px);
          animation: giToastEnter 0.34s ease-out both;
        }

        .gi-submit-toast-success {
          border-color: rgba(74, 222, 128, 0.48);
        }

        .gi-submit-toast-error {
          border-color: rgba(248, 113, 113, 0.48);
        }

        .gi-toast-icon-wrap {
          position: relative;
          display: grid;
          place-items: center;
          width: 128px;
          height: 100px;
          flex: 0 0 auto;
        }

        .gi-toast-motion-lines {
          position: absolute;
          left: 2px;
          top: 34px;
          display: grid;
          gap: 8px;
        }

        .gi-toast-motion-lines span {
          display: block;
          width: 34px;
          height: 3px;
          border-radius: 999px;
          background: rgba(244, 217, 138, 0.82);
          animation: giMotionLine 0.72s ease-in-out infinite;
        }

        .gi-toast-motion-lines span:nth-child(2) {
          width: 24px;
          animation-delay: 0.1s;
        }

        .gi-toast-motion-lines span:nth-child(3) {
          width: 29px;
          animation-delay: 0.2s;
        }

        .gi-toast-envelope {
          position: relative;
          width: 86px;
          height: 62px;
          color: #111;
          border: 3px solid rgba(244, 217, 138, 0.96);
          border-radius: 14px;
          background: linear-gradient(135deg, #f7d66d, #fff0ad);
          overflow: hidden;
          box-shadow: 0 16px 36px rgba(212, 163, 54, 0.28);
        }

        .gi-toast-envelope.is-sending {
          animation: giEnvelopeSend 0.9s ease-in-out infinite;
        }

        .gi-toast-envelope.is-success {
          border-color: rgba(74, 222, 128, 0.95);
          background: linear-gradient(135deg, #86efac, #dcfce7);
          animation: giEnvelopeSuccess 0.42s ease-out both;
        }

        .gi-toast-envelope.is-error {
          border-color: rgba(248, 113, 113, 0.95);
          background: linear-gradient(135deg, #fecaca, #fee2e2);
          animation: giEnvelopeError 0.42s ease-out both;
        }

        .gi-toast-envelope-flap {
          position: absolute;
          left: 8px;
          right: 8px;
          top: -28px;
          height: 56px;
          border-right: 3px solid rgba(17, 17, 17, 0.34);
          border-bottom: 3px solid rgba(17, 17, 17, 0.34);
          transform: rotate(45deg);
          transform-origin: center;
        }

        .gi-toast-envelope-body {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(135deg, transparent 48%, rgba(17, 17, 17, 0.24) 49%, transparent 51%),
            linear-gradient(225deg, transparent 48%, rgba(17, 17, 17, 0.2) 49%, transparent 51%);
          opacity: 0.75;
        }

        .gi-toast-check {
          position: absolute;
          inset: 0;
          width: 42px;
          height: 42px;
          margin: auto;
          color: #14532d;
          filter: drop-shadow(0 1px 0 rgba(255, 255, 255, 0.4));
        }

        .gi-toast-check path {
          stroke-dasharray: 28;
          stroke-dashoffset: 28;
          animation: giCheckDraw 0.48s ease-out 0.12s forwards;
        }

        .gi-toast-error-mark {
          position: absolute;
          inset: 0;
          display: grid;
          place-items: center;
          color: #7f1d1d;
          font-size: 40px;
          font-weight: 900;
          line-height: 1;
        }

        .gi-submit-toast-copy {
          max-width: 340px;
          min-width: 0;
        }

        .gi-submit-toast-copy strong,
        .gi-submit-toast-copy span {
          display: block;
        }

        .gi-submit-toast-copy strong {
          color: #fff;
          font-size: 19px;
          font-weight: 900;
          letter-spacing: 0.01em;
        }

        .gi-submit-toast-copy span {
          margin-top: 8px;
          color: rgba(247, 240, 223, 0.78);
          font-size: 14px;
          line-height: 1.6;
        }

        @keyframes giToastScreenEnter {
          from {
            opacity: 0;
          }

          to {
            opacity: 1;
          }
        }

        @keyframes giToastEnter {
          from {
            opacity: 0;
            transform: translate3d(0, 12px, 0) scale(0.98);
          }

          to {
            opacity: 1;
            transform: translate3d(0, 0, 0) scale(1);
          }
        }

        @keyframes giEnvelopeSend {
          0%,
          100% {
            transform: translate3d(0, 0, 0) rotate(0deg);
          }

          45% {
            transform: translate3d(12px, -5px, 0) rotate(4deg);
          }
        }

        @keyframes giEnvelopeSuccess {
          0% {
            transform: scale(0.94);
          }

          70% {
            transform: scale(1.08);
          }

          100% {
            transform: scale(1);
          }
        }

        @keyframes giEnvelopeError {
          0%,
          100% {
            transform: translateX(0);
          }

          25% {
            transform: translateX(-4px);
          }

          55% {
            transform: translateX(4px);
          }

          80% {
            transform: translateX(-3px);
          }
        }

        @keyframes giMotionLine {
          0% {
            opacity: 0;
            transform: translateX(0);
          }

          45% {
            opacity: 1;
          }

          100% {
            opacity: 0;
            transform: translateX(-18px);
          }
        }

        @keyframes giCheckDraw {
          to {
            stroke-dashoffset: 0;
          }
        }

        @media (max-width: 640px) {
          .gi-submit-toast-screen {
            padding: 16px;
          }

          .gi-submit-toast {
            min-height: 260px;
            padding: 30px 22px;
          }

          .gi-submit-toast-copy strong {
            font-size: 17px;
          }

          .gi-submit-toast-copy span {
            font-size: 13px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .gi-submit-toast-screen,
          .gi-submit-toast,
          .gi-toast-envelope,
          .gi-toast-motion-lines span,
          .gi-toast-check path {
            animation: none !important;
          }

          .gi-toast-check path {
            stroke-dashoffset: 0;
          }
        }
      `}</style>
    </>
  )
}