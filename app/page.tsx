// app/page.tsx
// @ts-nocheck
"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { HiArrowUpRight, HiOutlineChevronDown, HiOutlineNewspaper, HiOutlineShieldCheck } from "react-icons/hi2"
import LatestStory from "@/components/blog/latest-story"
import { getLatestPost } from "@/components/blog/posts"
import { getLatestEditorialMagazinePost } from "@/components/editorial-magazine/posts"
import { useLanguage, type Language } from "@/components/LanguageProvider"

const HolographicEarth = dynamic(() => import("@/components/HolographicEarth"), {
  ssr: false,
  loading: () => <div className="gi-earth-placeholder" aria-hidden="true" />,
})

const ASSET_V = "2026-01-28-1"
const img = (path: string) => `${path}?v=${ASSET_V}`

const REAL_CHEF_HAT_SRC = "/images/chef-hat-no-bg.png"

const HOME_COPY: Record<Language, Record<string, string>> = {
  en: {
    heroEyebrow: "Global Culinary Community",
    heroTitlePrefix: "Uniting Culinary",
    heroTitleHighlight: "Excellence",
    heroTitleSuffix: "Around the World",
    heroDescription:
      "Gastronomist International embraces the diversity of talent and expertise within the culinary community, with a focus on modern gastronomy, professional recognition, and global connection.",
    discoverMore: "Discover More",
    viewRecognition: "View Recognition",
    editorialMagazineEyebrow: "Editorial Magazine",
    editorialMagazineTitle: "The Latest Culinary Editorial",
    editorialMagazineDescription:
      "A modern magazine-style feature space for chef stories, culinary culture, global gastronomy, and the professional voices shaping hospitality today.",
    editorialMagazineLatest: "Latest Issue Feature",
    editorialMagazineRead: "Read Editorial",
    editorialMagazineExplore: "Explore Magazine",
    editorialMagazineDate: "Published",
    worldwideMembers: "Worldwide Members",
    networkTitle: "A Global Network of Culinary Excellence",
    networkDescription:
      "A refined international platform for chefs, hospitality leaders, educators, and gastronomy professionals connected through recognition, collaboration, and shared standards of excellence.",
    benefitsEyebrow: "Member Benefits & Recognition",
    benefitsTitle: "Honoring Excellence. Empowering Chefs.",
    benefitsCarouselLabel: "Member benefits carousel",
    benefitsControlsLabel: "Member benefit controls",
    previousBenefit: "Previous member benefit",
    nextBenefit: "Next member benefit",
    viewBenefit: "View",
    testimonialsEyebrow: "Global Voices",
    testimonialsTitle: "Professional Recognition Across Borders",
    testimonialsCarouselLabel: "Global voices carousel",
    carouselControls: "Carousel controls",
    previousVoice: "Previous global voice",
    nextVoice: "Next global voice",
    viewVoice: "View",
  },
  ru: {
    heroEyebrow: "Глобальное кулинарное сообщество",
    heroTitlePrefix: "Объединяя кулинарное",
    heroTitleHighlight: "совершенство",
    heroTitleSuffix: "по всему миру",
    heroDescription:
      "Gastronomist International объединяет разнообразные таланты и профессиональный опыт кулинарного сообщества, уделяя особое внимание современной гастрономии, профессиональному признанию и международным связям.",
    discoverMore: "Узнать больше",
    viewRecognition: "Смотреть признание",
    editorialMagazineEyebrow: "Редакционный журнал",
    editorialMagazineTitle: "Новая кулинарная редакционная публикация",
    editorialMagazineDescription:
      "Современное журнальное пространство для историй шеф-поваров, кулинарной культуры, мировой гастрономии и профессиональных голосов, формирующих индустрию гостеприимства сегодня.",
    editorialMagazineLatest: "Новая публикация выпуска",
    editorialMagazineRead: "Читать материал",
    editorialMagazineExplore: "Открыть журнал",
    editorialMagazineDate: "Опубликовано",
    worldwideMembers: "Участники по всему миру",
    networkTitle: "Глобальная сеть кулинарного совершенства",
    networkDescription:
      "Изысканная международная платформа для шеф-поваров, лидеров индустрии гостеприимства, преподавателей и специалистов гастрономии, объединённых признанием, сотрудничеством и общими стандартами совершенства.",
    benefitsEyebrow: "Преимущества и признание участников",
    benefitsTitle: "Отмечаем совершенство. Поддерживаем шеф-поваров.",
    benefitsCarouselLabel: "Карусель преимуществ участников",
    benefitsControlsLabel: "Управление преимуществами участников",
    previousBenefit: "Предыдущее преимущество",
    nextBenefit: "Следующее преимущество",
    viewBenefit: "Смотреть",
    testimonialsEyebrow: "Голоса мира",
    testimonialsTitle: "Профессиональное признание без границ",
    testimonialsCarouselLabel: "Карусель отзывов мирового сообщества",
    carouselControls: "Управление каруселью",
    previousVoice: "Предыдущий отзыв",
    nextVoice: "Следующий отзыв",
    viewVoice: "Смотреть",
  },
}

const POPUP_COPY: Record<Language, Record<string, string>> = {
  en: {
    fallbackTitle: "Latest from the Journal",
    fallbackDescription:
      "Read the newest chef feature and editorial story from the Gastronomist International Journal.",
    closeLabel: "Close latest journal feature notification",
    eyebrow: "Latest Journal Feature",
    readStory: "Read Story",
  },
  ru: {
    fallbackTitle: "Новое из журнала",
    fallbackDescription:
      "Читайте новую публикацию о шеф-поваре и редакционную историю от Gastronomist International Journal.",
    closeLabel: "Закрыть уведомление о новой публикации журнала",
    eyebrow: "Новая публикация журнала",
    readStory: "Читать историю",
  },
}

const VERIFIER_COPY: Record<Language, any> = {
  en: {
    eyebrow: "Certificate Authenticity Verifier",
    title: "Verify Official Certificate",
    highlight: "Serial Number",
    description:
      "Enter the SN printed on the certificate seal to verify authenticity through the official Gastronomist International registry.",
    button: "Verify Certificate",
    verifyingButton: "Verifying…",

    modalEyebrow: "Official Verification",
    modalTitle: "Scanning Certificate Registry",
    modalDescription:
      "Please wait while we validate the serial number, holder record, issue data, and current certificate status.",
    close: "Close verification result",
    verifyingStatus: "Verification in progress",
    processing: "Processing official registry check",
    completed: "Verification completed",
    resultTitleVerified: "Verified & Authentic",
    resultTitleExpired: "Certificate Expired",
    resultTitleRevoked: "Certificate Revoked",
    resultTitleInvalid: "Certificate Not Found",
    resultTitleRateLimited: "Too Many Attempts",
    resultTitleError: "Verification Unavailable",
    resultMessageVerified:
      "This certificate serial number matches an official Gastronomist International record.",
    resultMessageExpired:
      "This certificate exists in the official registry, but its current status is expired.",
    resultMessageRevoked:
      "This certificate exists in the official registry, but its current status is revoked.",
    resultMessageInvalid:
      "No official certificate record matched the serial number provided.",
    resultMessageRateLimited:
      "Too many verification attempts were detected. Please try again later.",
    resultMessageError:
      "The verification service is temporarily unavailable. Please try again shortly.",
    holderName: "Certificate Holder",
    certificateType: "Certificate Type",
    serialNumber: "Serial Number",
    issueDate: "Issue Date",
    currentStatus: "Current Status",
    tryAgain: "Verify Another Serial",
    invalidInput: "Please enter a valid serial number.",

    stages: [
      "Reading serial number",
      "Checking official registry",
      "Validating holder record",
      "Reviewing certificate status",
      "Preparing verification result",
    ],
  },
  ru: {
    eyebrow: "Проверка подлинности сертификата",
    title: "Проверить официальный",
    highlight: "серийный номер",
    description:
      "Введите SN, указанный на печати сертификата, чтобы проверить подлинность через официальный реестр Gastronomist International.",
    button: "Проверить сертификат",
    verifyingButton: "Проверка…",

    modalEyebrow: "Официальная проверка",
    modalTitle: "Сканирование реестра сертификатов",
    modalDescription:
      "Пожалуйста, подождите, пока мы проверяем серийный номер, запись владельца, дату выдачи и текущий статус сертификата.",
    close: "Закрыть результат проверки",
    verifyingStatus: "Проверка выполняется",
    processing: "Обработка официальной проверки реестра",
    completed: "Проверка завершена",
    resultTitleVerified: "Подтверждено и подлинно",
    resultTitleExpired: "Сертификат истёк",
    resultTitleRevoked: "Сертификат отозван",
    resultTitleInvalid: "Сертификат не найден",
    resultTitleRateLimited: "Слишком много попыток",
    resultTitleError: "Проверка недоступна",
    resultMessageVerified:
      "Этот серийный номер сертификата совпадает с официальной записью Gastronomist International.",
    resultMessageExpired:
      "Этот сертификат существует в официальном реестре, но его текущий статус истёк.",
    resultMessageRevoked:
      "Этот сертификат существует в официальном реестре, но его текущий статус отозван.",
    resultMessageInvalid:
      "Официальная запись сертификата не найдена по указанному серийному номеру.",
    resultMessageRateLimited:
      "Обнаружено слишком много попыток проверки. Пожалуйста, попробуйте позже.",
    resultMessageError:
      "Сервис проверки временно недоступен. Пожалуйста, попробуйте немного позже.",
    holderName: "Владелец сертификата",
    certificateType: "Тип сертификата",
    serialNumber: "Серийный номер",
    issueDate: "Дата выдачи",
    currentStatus: "Текущий статус",
    tryAgain: "Проверить другой номер",
    invalidInput: "Пожалуйста, введите действительный серийный номер.",

    stages: [
      "Чтение серийного номера",
      "Проверка официального реестра",
      "Проверка записи владельца",
      "Проверка статуса сертификата",
      "Подготовка результата проверки",
    ],
  },
}

const FEATURES_BY_LANGUAGE: Record<Language, [string, string][]> = {
  en: [
    ["Global Culinary Network", "Connecting chefs, culinary leaders, educators, and hospitality professionals worldwide."],
    ["Professional Recognition", "A platform for honoring culinary excellence, leadership, and achievement."],
    ["Leader Collaboration", "Creating international connections through shared knowledge, programs, and partnerships."],
    ["Worldwide Community", "A growing global presence across countries, continents, and culinary cultures."],
  ],
  ru: [
    ["Глобальная кулинарная сеть", "Объединяем шеф-поваров, кулинарных лидеров, преподавателей и специалистов индустрии гостеприимства по всему миру."],
    ["Профессиональное признание", "Платформа для признания кулинарного совершенства, лидерства и достижений."],
    ["Сотрудничество лидеров", "Создаём международные связи через обмен знаниями, программы и партнёрства."],
    ["Мировое сообщество", "Растущее глобальное присутствие в разных странах, континентах и кулинарных культурах."],
  ],
}

const BENEFITS_BY_LANGUAGE: Record<Language, [string, string, string][]> = {
  en: [
    ["Chef Recognition", "Honoring culinary professionals and their achievements.", img("/images/recognition.png")],
    ["Excellence Award", "Recognizing outstanding culinary excellence worldwide.", img("/images/cube-logo.png")],
    ["Membership Medal", "Symbol of honor, dedication, and professional excellence.", img("/images/medal.png")],
    ["Certificates & Badges", "Authentication of skills, expertise, and achievement.", img("/images/partnership.png")],
  ],
  ru: [
    ["Признание шеф-поваров", "Отмечаем кулинарных профессионалов и их достижения.", img("/images/recognition.png")],
    ["Награда за совершенство", "Признание выдающегося кулинарного мастерства по всему миру.", img("/images/cube-logo.png")],
    ["Медаль участника", "Символ чести, преданности делу и профессионального совершенства.", img("/images/medal.png")],
    ["Сертификаты и бейджи", "Подтверждение навыков, экспертности и достижений.", img("/images/partnership.png")],
  ],
}

const TESTIMONIALS_BY_LANGUAGE = {
  en: [
    {
      quote:
        "The platform gives chefs a more professional way to present international recognition and connect with serious culinary leaders.",
      name: "Chef Alessio Romano",
      role: "Executive Chef & Owner",
      location: "Rome, Italy",
    },
    {
      quote:
        "Recognition from a global culinary community brings credibility, pride, and meaningful visibility to professionals in education and hospitality.",
      name: "Chef Amina Benali",
      role: "Culinary Instructor",
      location: "Marrakech, Morocco",
    },
    {
      quote:
        "For chefs working across hotels and restaurants, international affiliation matters. This gives the recognition a polished and professional home.",
      name: "Chef Kenji Watanabe",
      role: "Hotel Executive Chef",
      location: "Tokyo, Japan",
    },
  ],
  ru: [
    {
      quote:
        "Эта платформа даёт шеф-поварам более профессиональный способ представить международное признание и установить связь с серьёзными кулинарными лидерами.",
      name: "Chef Alessio Romano",
      role: "Шеф-повар и владелец",
      location: "Рим, Италия",
    },
    {
      quote:
        "Признание от глобального кулинарного сообщества приносит доверие, гордость и значимую видимость специалистам в образовании и гостеприимстве.",
      name: "Chef Amina Benali",
      role: "Кулинарный преподаватель",
      location: "Марракеш, Марокко",
    },
    {
      quote:
        "Для шеф-поваров, работающих в отелях и ресторанах, международная принадлежность имеет значение. Это создаёт достойное и профессиональное пространство для признания.",
      name: "Chef Kenji Watanabe",
      role: "Executive Chef отеля",
      location: "Токио, Япония",
    },
  ],
}

const NETWORK_STATS_BY_LANGUAGE = {
  en: [
    { value: 25, suffix: "K+", label: "Members Worldwide" },
    { value: 100, suffix: "+", label: "Countries Represented" },
    { value: 200, suffix: "+", label: "Culinary Associations" },
    { value: 6, suffix: "", label: "Continents Connected" },
  ],
  ru: [
    { value: 25, suffix: "K+", label: "Участников по всему миру" },
    { value: 100, suffix: "+", label: "Представленных стран" },
    { value: 200, suffix: "+", label: "Кулинарных ассоциаций" },
    { value: 6, suffix: "", label: "Связанных континентов" },
  ],
}


function Benefits3DSpinCarousel() {
  const { language } = useLanguage()
  const copy = HOME_COPY[language] || HOME_COPY.en
  const benefits = BENEFITS_BY_LANGUAGE[language] || BENEFITS_BY_LANGUAGE.en
  const [activeIndex, setActiveIndex] = useState(0)
  const total = benefits.length

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches

    if (prefersReduced || total <= 1) return

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % total)
    }, 3800)

    return () => window.clearInterval(timer)
  }, [total])

  const moveCarousel = (direction: number) => {
    setActiveIndex((current) => (current + direction + total) % total)
  }

  const getOffset = (index: number) => {
    let offset = index - activeIndex

    if (offset > total / 2) {
      offset -= total
    }

    if (offset < total / -2) {
      offset += total
    }

    return offset
  }

  return (
    <section className="gi-section gi-benefits-spin-section">
      <span className="gi-eyebrow gi-center">{copy.benefitsEyebrow}</span>
      <h2 className="gi-section-title">{copy.benefitsTitle}</h2>

      <div className="gi-benefit-spin-carousel" aria-label={copy.benefitsCarouselLabel}>
        <div className="gi-benefit-spin-stage">
          {benefits.map(([title, desc, image], index) => {
            const offset = getOffset(index)
            const distance = Math.min(Math.abs(offset), 2)
            const isActive = offset === 0

            return (
              <article
                className={`gi-benefit-card gi-benefit-spin-card ${
                  isActive ? "is-active" : ""
                }`}
                key={title}
                style={{
                  "--benefitX": `${offset * 44}%`,
                  "--benefitZ": `${distance * -155}px`,
                  "--benefitRotateY": `${offset * -38}deg`,
                  "--benefitRotateZ": `${offset * -3}deg`,
                  "--benefitScale": `${1 - distance * 0.08}`,
                  "--benefitOpacity": `${distance > 1 ? 0 : isActive ? 1 : 0.52}`,
                  "--mobileBenefitX": `${offset * 78}%`,
                  "--mobileBenefitRotateY": `${offset * -9}deg`,
                  "--mobileBenefitScale": `${1 - distance * 0.1}`,
                  zIndex: 20 - distance,
                }}
                aria-hidden={!isActive}
              >
                <div className="gi-benefit-card-shine" />
                <div className="gi-benefit-img">
                  <img src={image} alt={title} loading="lazy" />
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            )
          })}
        </div>

        <div className="gi-benefit-carousel-controls" aria-label={copy.benefitsControlsLabel}>
          <button
            type="button"
            onClick={() => moveCarousel(-1)}
            aria-label={copy.previousBenefit}
          >
            ‹
          </button>

          <div className="gi-benefit-carousel-dots">
            {benefits.map(([title], index) => (
              <button
                type="button"
                key={title}
                className={index === activeIndex ? "active" : ""}
                onClick={() => setActiveIndex(index)}
                aria-label={`${copy.viewBenefit} ${title}`}
                aria-pressed={index === activeIndex}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => moveCarousel(1)}
            aria-label={copy.nextBenefit}
          >
            ›
          </button>
        </div>
      </div>
    </section>
  )
}

function Testimonials3DCarousel() {
  const { language } = useLanguage()
  const copy = HOME_COPY[language] || HOME_COPY.en
  const testimonials = TESTIMONIALS_BY_LANGUAGE[language] || TESTIMONIALS_BY_LANGUAGE.en
  const [activeIndex, setActiveIndex] = useState(0)
  const total = testimonials.length

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches

    if (prefersReduced || total <= 1) return

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % total)
    }, 4200)

    return () => window.clearInterval(timer)
  }, [total])

  const moveCarousel = (direction: number) => {
    setActiveIndex((current) => (current + direction + total) % total)
  }

  const getOffset = (index: number) => {
    let offset = index - activeIndex

    if (offset > total / 2) {
      offset -= total
    }

    if (offset < total / -2) {
      offset += total
    }

    return offset
  }

  return (
    <section className="gi-testimonials">
      <div className="gi-testimonial-head">
        <div>
          <span className="gi-eyebrow">{copy.testimonialsEyebrow}</span>
          <h2>{copy.testimonialsTitle}</h2>
        </div>
      </div>

      <div className="gi-testimonial-carousel" aria-label={copy.testimonialsCarouselLabel}>
        <div className="gi-testimonial-stage">
          {testimonials.map((item, index) => {
            const offset = getOffset(index)
            const distance = Math.min(Math.abs(offset), 2)
            const isActive = offset === 0

            return (
              <article
                className={`gi-testimonial-card gi-carousel-card ${
                  isActive ? "is-active" : ""
                }`}
                key={item.name}
                style={{
                  "--cardX": `${offset * 48}%`,
                  "--cardZ": `${distance * -120}px`,
                  "--cardRotate": `${offset * -18}deg`,
                  "--cardScale": `${1 - distance * 0.08}`,
                  "--cardOpacity": `${distance > 1 ? 0 : isActive ? 1 : 0.58}`,
                  "--mobileCardX": `${offset * 78}%`,
                  "--mobileCardRotate": `${offset * -6}deg`,
                  "--mobileCardScale": `${1 - distance * 0.1}`,
                  zIndex: 20 - distance,
                }}
                aria-hidden={!isActive}
              >
                <div className="gi-card-shine" />
                <div className="gi-quote-mark">“</div>
                <p>“{item.quote}”</p>
                <strong>{item.name}</strong>
                <span>{item.role}</span>
                <small>{item.location}</small>
              </article>
            )
          })}
        </div>

        <div className="gi-carousel-controls" aria-label={copy.carouselControls}>
          <button
            type="button"
            onClick={() => moveCarousel(-1)}
            aria-label={copy.previousVoice}
          >
            ‹
          </button>

          <div className="gi-carousel-dots">
            {testimonials.map((item, index) => (
              <button
                type="button"
                key={item.name}
                className={index === activeIndex ? "active" : ""}
                onClick={() => setActiveIndex(index)}
                aria-label={`${copy.viewVoice} ${item.name}`}
                aria-pressed={index === activeIndex}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => moveCarousel(1)}
            aria-label={copy.nextVoice}
          >
            ›
          </button>
        </div>
      </div>
    </section>
  )
}

function LatestFeaturePopup({
  visible,
  onClose,
  latestPost,
}: {
  visible: boolean
  onClose: () => void
  latestPost: any
}) {
  const { language } = useLanguage()
  const popupCopy = POPUP_COPY[language] || POPUP_COPY.en

  if (!visible || !latestPost) return null

  const featureHref = latestPost.slug ? `/blog/${latestPost.slug}` : "/blog"
  const featureTitle = latestPost.title || popupCopy.fallbackTitle
  const featureDescription =
    latestPost.description ||
    popupCopy.fallbackDescription

  return (
    <aside className="gi-feature-popup" role="status" aria-live="polite">
      <div className="gi-feature-popup-glow" />
      <button
        type="button"
        className="gi-feature-popup-close"
        onClick={onClose}
        aria-label={popupCopy.closeLabel}
      >
        ×
      </button>

      <div className="gi-feature-popup-mark">
        {latestPost.banner ? (
          <img src={latestPost.banner} alt={featureTitle} loading="lazy" />
        ) : (
          <span>✦</span>
        )}
      </div>

      <div className="gi-feature-popup-content">
        <span>{popupCopy.eyebrow}</span>
        <h3>{featureTitle}</h3>
        <p>{featureDescription}</p>

        {latestPost.date ? <small>{latestPost.date}</small> : null}

        <a href={featureHref} onClick={onClose}>
          {popupCopy.readStory}
        </a>
      </div>
    </aside>
  )
}


function LatestEditorialMagazineFeature({ post }: { post: any }) {
  const { language } = useLanguage()
  const copy = HOME_COPY[language] || HOME_COPY.en

  if (!post) return null

  const editorialHref = post.slug
    ? `/editorial-magazine/${post.slug}`
    : "/editorial-magazine"
  const editorialTitle = post.title || copy.editorialMagazineTitle
  const editorialDescription =
    post.description || copy.editorialMagazineDescription
  const editorialImage = post.banner || "/images/andrey.png"
  const editorialCategory = post.category || copy.editorialMagazineEyebrow
  const editorialIssue = post.issue || copy.editorialMagazineLatest
  const editorialReadTime = post.readTime || "5 min read"

  return (
    <section className="gi-editorial-magazine-feature" id="editorial-magazine">
      <div className="gi-editorial-orbit" aria-hidden="true" />
      <div className="gi-editorial-gridline" aria-hidden="true" />

      <div className="gi-editorial-magazine-copy">
        <span className="gi-eyebrow">{copy.editorialMagazineEyebrow}</span>
        <h2>{copy.editorialMagazineTitle}</h2>
        <p>{copy.editorialMagazineDescription}</p>

        <div className="gi-editorial-magazine-actions">
          <a href={editorialHref}>{copy.editorialMagazineRead}</a>
          <Link href="/editorial-magazine">{copy.editorialMagazineExplore}</Link>
        </div>
      </div>

      <article className="gi-editorial-magazine-card">
        <div className="gi-editorial-card-shine" aria-hidden="true" />

        <div className="gi-editorial-magazine-image">
          <img src={editorialImage} alt={editorialTitle} loading="lazy" />
          <div className="gi-editorial-image-overlay" />
          <span>{editorialCategory}</span>
        </div>

        <div className="gi-editorial-magazine-body">
          <div className="gi-editorial-kicker-row">
            <small>{editorialIssue}</small>
            <small>{editorialReadTime}</small>
          </div>

          <h3>{editorialTitle}</h3>
          <p>{editorialDescription}</p>

          <div className="gi-editorial-meta-row">
            <span>
              {copy.editorialMagazineDate}: {post.date || "—"}
            </span>
            <a href={editorialHref}>{copy.editorialMagazineRead}</a>
          </div>
        </div>
      </article>
    </section>
  )
}


function CertificateVerifier() {
  const { language } = useLanguage()
  const copy = VERIFIER_COPY[language] || VERIFIER_COPY.en
  const [serialNumber, setSerialNumber] = useState("")
  const [modalOpen, setModalOpen] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [stageIndex, setStageIndex] = useState(0)
  const [result, setResult] = useState<any>(null)
  const [verificationStartedAt, setVerificationStartedAt] = useState<number | null>(null)

  useEffect(() => {
    if (!modalOpen || !verifying || !verificationStartedAt) return

    const timer = window.setInterval(() => {
      const elapsed = Date.now() - verificationStartedAt
      const nextProgress = Math.min(Math.round((elapsed / 10000) * 100), 99)
      const nextStage = Math.min(
        Math.floor((elapsed / 10000) * copy.stages.length),
        copy.stages.length - 1
      )

      setProgress(nextProgress)
      setStageIndex(nextStage)
    }, 120)

    return () => window.clearInterval(timer)
  }, [copy.stages.length, modalOpen, verifying, verificationStartedAt])

  const resetVerifier = () => {
    setResult(null)
    setProgress(0)
    setStageIndex(0)
    setVerificationStartedAt(null)
  }

  const closeVerifier = () => {
    if (verifying) return

    setModalOpen(false)
    resetVerifier()
  }

  const getResultTitle = (resultType: string) => {
    if (resultType === "verified") return copy.resultTitleVerified
    if (resultType === "expired") return copy.resultTitleExpired
    if (resultType === "revoked") return copy.resultTitleRevoked
    if (resultType === "rate_limited") return copy.resultTitleRateLimited
    if (resultType === "server_error") return copy.resultTitleError

    return copy.resultTitleInvalid
  }

  const getResultMessage = (resultType: string) => {
    if (resultType === "verified") return copy.resultMessageVerified
    if (resultType === "expired") return copy.resultMessageExpired
    if (resultType === "revoked") return copy.resultMessageRevoked
    if (resultType === "rate_limited") return copy.resultMessageRateLimited
    if (resultType === "server_error") return copy.resultMessageError

    return copy.resultMessageInvalid
  }

  const verifyCertificate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const normalizedSerial = serialNumber.trim().toUpperCase().replace(/\s+/g, "")

    if (!/^[A-Z0-9-]{3,40}$/.test(normalizedSerial)) {
      setModalOpen(true)
      setVerifying(false)
      setProgress(100)
      setResult({
        result: "invalid",
        message: copy.invalidInput,
      })
      return
    }

    setSerialNumber(normalizedSerial)
    setModalOpen(true)
    setVerifying(true)
    setResult(null)
    setProgress(0)
    setStageIndex(0)
    setVerificationStartedAt(Date.now())

    const minimumWait = new Promise((resolve) => window.setTimeout(resolve, 10000))

    try {
      const request = fetch("/api/verify-certificate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          serialNumber: normalizedSerial,
        }),
      }).then(async (response) => {
        const data = await response.json().catch(() => ({}))

        return {
          response,
          data,
        }
      })

      const [{ response, data }] = await Promise.all([request, minimumWait])

      setProgress(100)
      setStageIndex(copy.stages.length - 1)

      if (!response.ok && data?.result !== "rate_limited") {
        setResult({
          result: data?.result || "server_error",
          message: data?.message || copy.resultMessageError,
        })
      } else {
        setResult(data)
      }
    } catch {
      await minimumWait

      setProgress(100)
      setStageIndex(copy.stages.length - 1)
      setResult({
        result: "server_error",
        message: copy.resultMessageError,
      })
    } finally {
      setVerifying(false)
      setVerificationStartedAt(null)
    }
  }

  const resultType = result?.result || "invalid"
  const certificate = result?.certificate

  return (
    <section className="gi-verifier-section" id="certificate-verifier">
      <div className="gi-verifier-panel">
        <div className="gi-verifier-copy">
          <span className="gi-eyebrow">{copy.eyebrow}</span>
          <h2>
            {copy.title} <span>{copy.highlight}</span>
          </h2>
          <p>{copy.description}</p>
        </div>

        <form className="gi-verifier-form" onSubmit={verifyCertificate}>
          <label htmlFor="certificate-sn" className="sr-only">
            {copy.serialNumber}
          </label>
          <input
            id="certificate-sn"
            placeholder={copy.serialNumber}
            type="text"
            value={serialNumber}
            onChange={(event) => setSerialNumber(event.target.value)}
            autoComplete="off"
            spellCheck={false}
          />

          <button type="submit" disabled={verifying}>
            {verifying ? copy.verifyingButton : copy.button}
          </button>

        </form>
      </div>

      {modalOpen ? (
        <div className="gi-verifier-modal-wrap" role="dialog" aria-modal="true">
          <div className="gi-verifier-modal-backdrop" onClick={closeVerifier} />

          <div className="gi-verifier-modal">
            <button
              type="button"
              className="gi-verifier-close"
              onClick={closeVerifier}
              aria-label={copy.close}
              disabled={verifying}
            >
              ×
            </button>

            <div className={`gi-scanner-emblem ${resultType}`}>
              <div className="gi-scanner-ring" />
              <div className="gi-scanner-line" />
              <span>{verifying ? "SN" : resultType === "verified" ? "✓" : "!"}</span>
            </div>

            <span className="gi-eyebrow">{copy.modalEyebrow}</span>
            <h3>{verifying ? copy.modalTitle : getResultTitle(resultType)}</h3>
            <p>
              {verifying
                ? copy.modalDescription
                : result?.message || getResultMessage(resultType)}
            </p>

            <div className="gi-verifier-progress">
              <div
                className="gi-verifier-progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="gi-verifier-stage">
              <strong>{verifying ? copy.verifyingStatus : copy.completed}</strong>
              <span>
                {verifying
                  ? copy.stages[stageIndex] || copy.processing
                  : `${progress}%`}
              </span>
            </div>

            {certificate ? (
              <div className="gi-verifier-result-grid">
                <div>
                  <small>{copy.holderName}</small>
                  <strong>{certificate.holderName}</strong>
                </div>
                <div>
                  <small>{copy.certificateType}</small>
                  <strong>{certificate.certificateType}</strong>
                </div>
                <div>
                  <small>{copy.serialNumber}</small>
                  <strong>{certificate.serialNumber}</strong>
                </div>
                <div>
                  <small>{copy.issueDate}</small>
                  <strong>{certificate.issueDate}</strong>
                </div>
                <div>
                  <small>{copy.currentStatus}</small>
                  <strong>{certificate.status}</strong>
                </div>
              </div>
            ) : null}

            {!verifying ? (
              <button
                type="button"
                className="gi-verifier-again"
                onClick={() => {
                  setModalOpen(false)
                  resetVerifier()
                }}
              >
                {copy.tryAgain}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  )
}

export default function Page() {
  const { language } = useLanguage()
  const copy = HOME_COPY[language] || HOME_COPY.en
  const features = FEATURES_BY_LANGUAGE[language] || FEATURES_BY_LANGUAGE.en
  const networkStats = NETWORK_STATS_BY_LANGUAGE[language] || NETWORK_STATS_BY_LANGUAGE.en
  const latestPost = getLatestPost(language)
  const latestEditorialMagazinePost = getLatestEditorialMagazinePost(language)
  const [showFeatureNotice, setShowFeatureNotice] = useState(false)
  const [recognitionOpen, setRecognitionOpen] = useState(false)
  const [voicesOpen, setVoicesOpen] = useState(false)
  const ru = language === "ru"

  useEffect(() => {
    const sync = () => { if (window.location.hash === "#recognition") setRecognitionOpen(true) }
    sync()
    window.addEventListener("hashchange", sync)
    return () => window.removeEventListener("hashchange", sync)
  }, [])

  return (
    <main className="gi-page gi-modern-home">
      <LatestFeaturePopup visible={showFeatureNotice} latestPost={latestPost} onClose={() => setShowFeatureNotice(false)} />
      <section className="gi-hero">
        <div className="gi-hero-copy">
          <span className="gi-eyebrow">{copy.heroEyebrow}</span>
          <h1>{ru ? <>Гастрономия <span>без границ.</span></> : <>Gastronomy <span>without borders.</span></>}</h1>
          <p>{ru ? "Международное сообщество шеф-поваров и лидеров гастрономии." : "The international community of chefs and culinary leaders."}</p>
          <div className="gi-hero-actions">
            <Link href="/chefs">{ru ? "Наши шеф-повара" : "Meet our chefs"} <HiArrowUpRight aria-hidden="true" /></Link>
            <a href="#certificate-verifier"><HiOutlineShieldCheck aria-hidden="true" /> {ru ? "Проверить сертификат" : "Verify certificate"}</a>
          </div>
          {latestPost && <button className="gi-news-trigger" type="button" aria-expanded={showFeatureNotice} onClick={() => setShowFeatureNotice(open => !open)}><HiOutlineNewspaper aria-hidden="true" />{ru ? "Последняя история" : "Latest from the journal"}<HiArrowUpRight aria-hidden="true" /></button>}
        </div>
        <div className="gi-map-stage"><HolographicEarth /></div>
      </section>

      <section id="global-network" className="gi-network-panel">
        <div className="gi-network-info">
          <h2>{ru ? "Глобальная сеть" : "Our global network"}</h2>
          <details className="gi-inline-details"><summary>{ru ? "О сети" : "About the network"}</summary><p>{copy.networkDescription}</p></details>
          <div className="gi-stat-grid">
            {networkStats.map(stat => <article className="gi-modern-stat" key={stat.label}><strong>{stat.value}{stat.suffix}</strong><span>{stat.label}</span></article>)}
          </div>
        </div>
      </section>

      <CertificateVerifier />

      <LatestEditorialMagazineFeature post={latestEditorialMagazinePost} />

      <section className="gi-home-accordions" aria-label={ru ? "Подробнее" : "Explore more"}>
        <details className="gi-home-accordion">
          <summary>{ru ? "Наши ценности" : "Our values"}<HiOutlineChevronDown aria-hidden="true" /></summary>
          <div className="gi-feature-row">
            {features.map(([title, desc]) => <article className="gi-feature-card" key={title}><div className="gi-feature-icon"><img src={REAL_CHEF_HAT_SRC} alt="" loading="lazy" /></div><h3>{title}</h3><p>{desc}</p></article>)}
          </div>
        </details>
        <details id="recognition" className="gi-home-accordion" open={recognitionOpen} onToggle={event => setRecognitionOpen(event.currentTarget.open)}>
          <summary>{copy.benefitsEyebrow}<HiOutlineChevronDown aria-hidden="true" /></summary>
          {recognitionOpen && <Benefits3DSpinCarousel />}
        </details>
        <details className="gi-home-accordion" open={voicesOpen} onToggle={event => setVoicesOpen(event.currentTarget.open)}>
          <summary>{copy.testimonialsEyebrow}<HiOutlineChevronDown aria-hidden="true" /></summary>
          {voicesOpen && <Testimonials3DCarousel />}
        </details>
        <details className="gi-home-accordion">
          <summary>{ru ? "Последние истории" : "Latest journal stories"}<HiOutlineChevronDown aria-hidden="true" /></summary>
          <LatestStory />
        </details>
      </section>

      <style jsx global>{`
        .gi-page {
          min-height: 100vh;
          color: #f7f0df;
          overflow: hidden;
        }

        .gi-hero {
          width: min(1800px, calc(100% - 40px));
          margin: 0 auto;
        }

        .gi-feature-row,
        .gi-network-panel,
        .gi-editorial-magazine-feature,
        .gi-section,
        .gi-testimonials {
          width: min(1440px, calc(100% - 40px));
          margin: 0 auto;
        }

        .gi-feature-popup {
          position: fixed;
          right: 24px;
          bottom: 24px;
          z-index: 80;
          width: min(480px, calc(100vw - 32px));
          overflow: hidden;
          border: 1px solid rgba(217, 163, 49, 0.34);
          border-radius: 24px;
          padding: 18px;
          display: grid;
          grid-template-columns: 104px 1fr;
          gap: 14px;
          background:
            radial-gradient(360px 220px at 18% 0%, rgba(217, 163, 49, 0.18), transparent 64%),
            linear-gradient(180deg, rgba(18, 15, 10, 0.96), rgba(5, 5, 5, 0.94));
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.09),
            0 28px 80px rgba(0, 0, 0, 0.52),
            0 0 44px rgba(217, 163, 49, 0.12);
          backdrop-filter: blur(18px);
          animation: giFeaturePopupIn 0.72s cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        .gi-feature-popup-glow {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            120deg,
            transparent 8%,
            rgba(255, 238, 177, 0.11) 44%,
            transparent 74%
          );
          transform: translateX(-92%);
          animation: giFeaturePopupShine 5.2s ease-in-out infinite;
          pointer-events: none;
        }

        .gi-feature-popup-close {
          position: absolute;
          right: 12px;
          top: 12px;
          z-index: 3;
          width: 32px;
          height: 32px;
          border: 1px solid rgba(217, 163, 49, 0.26);
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.045);
          color: rgba(247, 240, 223, 0.86);
          cursor: pointer;
          font-size: 20px;
          line-height: 1;
          transition:
            transform 0.22s ease,
            border-color 0.22s ease,
            background 0.22s ease;
        }

        .gi-feature-popup-close:hover {
          transform: rotate(90deg);
          border-color: rgba(244, 217, 138, 0.72);
          background: rgba(217, 163, 49, 0.12);
        }

        .gi-feature-popup-mark {
          position: relative;
          z-index: 2;
          width: 104px;
          height: 104px;
          border: 1px solid rgba(217, 163, 49, 0.34);
          border-radius: 18px;
          display: grid;
          place-items: center;
          color: #d9a331;
          background:
            radial-gradient(circle, rgba(217, 163, 49, 0.18), transparent 62%),
            rgba(255, 255, 255, 0.035);
          box-shadow: 0 0 28px rgba(217, 163, 49, 0.12);
          overflow: hidden;
        }

        .gi-feature-popup-mark img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .gi-feature-popup-mark span {
          animation: giFeaturePopupPulse 1.8s ease-in-out infinite;
        }

        .gi-feature-popup-content {
          position: relative;
          z-index: 2;
          padding-right: 26px;
        }

        .gi-feature-popup-content span {
          display: block;
          margin-bottom: 6px;
          color: #d9a331;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }

        .gi-feature-popup-content h3 {
          color: #fff;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 22px;
          line-height: 1.08;
          font-weight: 500;
          letter-spacing: -0.035em;
          margin-bottom: 8px;
        }

        .gi-feature-popup-content p {
          color: rgba(247, 240, 223, 0.74);
          font-size: 13px;
          line-height: 1.58;
          margin-bottom: 10px;
        }

        .gi-feature-popup-content small {
          display: block;
          margin-bottom: 14px;
          color: rgba(247, 240, 223, 0.54);
          font-size: 11px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .gi-feature-popup-content a {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 38px;
          padding: 0 14px;
          border: 1px solid rgba(217, 163, 49, 0.42);
          border-radius: 999px;
          background: rgba(217, 163, 49, 0.1);
          color: #f4d98a;
          text-decoration: none;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          transition:
            transform 0.22s ease,
            border-color 0.22s ease,
            background 0.22s ease;
        }

        .gi-feature-popup-content a:hover {
          transform: translateY(-2px);
          border-color: rgba(244, 217, 138, 0.84);
          background: rgba(217, 163, 49, 0.16);
        }

        .gi-hero {
          display: grid;
          grid-template-columns: minmax(340px, 0.42fr) minmax(840px, 1.58fr);
          gap: 20px;
          align-items: center;
          padding: 78px 0 34px;
          overflow: visible;
        }

        .gi-map-stage {
          position: relative;
          min-width: 0;
          overflow: visible;
        }

        .gi-hero-copy {
          position: relative;
          z-index: 4;
        }

        .gi-hero-copy h1,
        .gi-network-info h2,
        .gi-section-title,
        .gi-testimonial-head h2 {
          font-family: Georgia, "Times New Roman", serif;
          color: #fff;
          font-weight: 500;
          letter-spacing: -0.045em;
        }

        .gi-hero-copy h1 {
          font-size: clamp(48px, 6vw, 92px);
          line-height: 0.98;
        }

        .gi-hero-copy h1 span {
          color: #d9a331;
        }

        .gi-eyebrow {
          display: block;
          margin-bottom: 16px;
          color: #d9a331;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }

        .gi-center {
          text-align: center;
        }

        .gi-divider {
          width: 210px;
          height: 1px;
          margin: 26px 0;
          background: linear-gradient(90deg, transparent, #d9a331, transparent);
          position: relative;
        }

        .gi-divider::after {
          content: "";
          position: absolute;
          left: 50%;
          top: 50%;
          width: 9px;
          height: 9px;
          border: 1px solid #d9a331;
          transform: translate(-50%, -50%) rotate(45deg);
          background: #050505;
        }

        .gi-hero-copy p,
        .gi-network-info p,
        .gi-feature-card p,
        .gi-benefit-card p,
        .gi-testimonial-card p {
          color: rgba(247, 240, 223, 0.76);
          line-height: 1.72;
        }

        .gi-hero-copy p {
          max-width: 560px;
          font-size: 16px;
        }

        .gi-hero-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          margin-top: 32px;
        }

        .gi-hero-actions a {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 46px;
          padding: 0 20px;
          border-radius: 12px;
          border: 1px solid rgba(217, 163, 49, 0.45);
          background: rgba(255, 255, 255, 0.035);
          color: #f4d98a;
          text-decoration: none;
          font-size: 13px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          transition: 0.25s ease;
        }

        .gi-hero-actions a:hover {
          border-color: rgba(244, 217, 138, 0.85);
          background: rgba(217, 163, 49, 0.12);
          transform: translateY(-2px);
        }


        .gi-editorial-magazine-feature {
          position: relative;
          display: grid;
          grid-template-columns: minmax(0, 0.72fr) minmax(420px, 1fr);
          gap: 28px;
          align-items: stretch;
          overflow: hidden;
          margin-bottom: 52px;
          border: 1px solid rgba(217, 163, 49, 0.3);
          border-radius: 30px;
          padding: 30px;
          background:
            radial-gradient(820px 380px at 12% 8%, rgba(217, 163, 49, 0.18), transparent 62%),
            radial-gradient(780px 420px at 92% 24%, rgba(255, 238, 177, 0.09), transparent 66%),
            linear-gradient(135deg, rgba(255, 255, 255, 0.065), rgba(255, 255, 255, 0.018));
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.1),
            0 34px 120px rgba(0, 0, 0, 0.52),
            0 0 70px rgba(217, 163, 49, 0.1);
          backdrop-filter: blur(20px);
        }

        .gi-editorial-orbit {
          position: absolute;
          right: -130px;
          top: -170px;
          width: 420px;
          height: 420px;
          border-radius: 999px;
          border: 1px solid rgba(217, 163, 49, 0.18);
          background:
            conic-gradient(from 0deg, transparent, rgba(217, 163, 49, 0.12), transparent 34%, rgba(244, 217, 138, 0.08), transparent),
            radial-gradient(circle, rgba(217, 163, 49, 0.1), transparent 62%);
          animation: giEditorialOrbit 16s linear infinite;
          pointer-events: none;
        }

        .gi-editorial-gridline {
          position: absolute;
          inset: 0;
          opacity: 0.22;
          background-image:
            linear-gradient(rgba(244, 217, 138, 0.08) 1px, transparent 1px),
            linear-gradient(90deg, rgba(244, 217, 138, 0.08) 1px, transparent 1px);
          background-size: 44px 44px;
          mask-image: radial-gradient(circle at 70% 40%, black, transparent 74%);
          pointer-events: none;
        }

        .gi-editorial-magazine-copy,
        .gi-editorial-magazine-card {
          position: relative;
          z-index: 2;
        }

        .gi-editorial-magazine-copy {
          display: flex;
          flex-direction: column;
          justify-content: center;
          min-height: 470px;
        }

        .gi-editorial-magazine-copy h2 {
          max-width: 620px;
          color: #fff;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(40px, 4.8vw, 74px);
          font-weight: 500;
          line-height: 0.98;
          letter-spacing: -0.052em;
        }

        .gi-editorial-magazine-copy p {
          max-width: 620px;
          margin-top: 22px;
          color: rgba(247, 240, 223, 0.74);
          line-height: 1.75;
        }

        .gi-editorial-magazine-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 28px;
        }

        .gi-editorial-magazine-actions a,
        .gi-editorial-meta-row a {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 44px;
          border-radius: 999px;
          text-decoration: none;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          transition:
            transform 0.24s ease,
            border-color 0.24s ease,
            background 0.24s ease,
            box-shadow 0.24s ease;
        }

        .gi-editorial-magazine-actions a:first-child {
          padding: 0 18px;
          border: 1px solid rgba(217, 163, 49, 0.6);
          background: linear-gradient(135deg, #d9a331, #f4d98a);
          color: #090909;
          box-shadow: 0 16px 38px rgba(217, 163, 49, 0.18);
        }

        .gi-editorial-magazine-actions a:last-child,
        .gi-editorial-meta-row a {
          padding: 0 18px;
          border: 1px solid rgba(217, 163, 49, 0.36);
          background: rgba(255, 255, 255, 0.035);
          color: #f4d98a;
        }

        .gi-editorial-magazine-actions a:hover,
        .gi-editorial-meta-row a:hover {
          transform: translateY(-2px);
          border-color: rgba(244, 217, 138, 0.86);
          background: rgba(217, 163, 49, 0.14);
        }

        .gi-editorial-magazine-actions a:first-child:hover {
          background: linear-gradient(135deg, #f4d98a, #fff0ad);
          box-shadow: 0 20px 44px rgba(217, 163, 49, 0.24);
        }

        .gi-editorial-magazine-card {
          display: grid;
          grid-template-columns: minmax(210px, 0.72fr) minmax(0, 1fr);
          overflow: hidden;
          border: 1px solid rgba(217, 163, 49, 0.34);
          border-radius: 26px;
          background:
            radial-gradient(520px 260px at 20% 0%, rgba(217, 163, 49, 0.15), transparent 60%),
            linear-gradient(145deg, rgba(10, 8, 5, 0.92), rgba(0, 0, 0, 0.72));
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.1),
            0 30px 90px rgba(0, 0, 0, 0.46);
          transform: perspective(1100px) rotateY(-4deg) rotateX(1deg);
          transform-origin: center;
          transition:
            transform 0.5s cubic-bezier(0.16, 1, 0.3, 1),
            border-color 0.32s ease,
            box-shadow 0.32s ease;
        }

        .gi-editorial-magazine-card:hover {
          transform: perspective(1100px) rotateY(0deg) rotateX(0deg) translateY(-6px);
          border-color: rgba(244, 217, 138, 0.74);
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.12),
            0 40px 118px rgba(0, 0, 0, 0.58),
            0 0 74px rgba(217, 163, 49, 0.14);
        }

        .gi-editorial-card-shine {
          position: absolute;
          inset: 0;
          z-index: 4;
          background: linear-gradient(
            120deg,
            transparent 10%,
            rgba(255, 238, 177, 0.14) 46%,
            transparent 72%
          );
          opacity: 0;
          transform: translateX(-90%);
          pointer-events: none;
        }

        .gi-editorial-magazine-card:hover .gi-editorial-card-shine {
          animation: giCarouselShine 4.2s ease-in-out infinite;
        }

        .gi-editorial-magazine-image {
          position: relative;
          min-height: 100%;
          overflow: hidden;
          background: rgba(255, 255, 255, 0.035);
        }

        .gi-editorial-magazine-image img {
          width: 100%;
          height: 100%;
          min-height: 470px;
          display: block;
          object-fit: cover;
          filter: saturate(1.05) contrast(1.04);
          transform: scale(1.02);
          transition: transform 0.72s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .gi-editorial-magazine-card:hover .gi-editorial-magazine-image img {
          transform: scale(1.08);
        }

        .gi-editorial-image-overlay {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(180deg, rgba(0, 0, 0, 0.04), rgba(0, 0, 0, 0.54)),
            radial-gradient(circle at 50% 20%, transparent, rgba(0, 0, 0, 0.48));
        }

        .gi-editorial-magazine-image span {
          position: absolute;
          left: 16px;
          top: 16px;
          border: 1px solid rgba(244, 217, 138, 0.5);
          border-radius: 999px;
          padding: 8px 12px;
          background: rgba(0, 0, 0, 0.58);
          color: #f4d98a;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 0.09em;
          text-transform: uppercase;
          backdrop-filter: blur(12px);
        }

        .gi-editorial-magazine-body {
          position: relative;
          z-index: 3;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 28px;
        }

        .gi-editorial-kicker-row,
        .gi-editorial-meta-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
        }

        .gi-editorial-kicker-row small,
        .gi-editorial-meta-row span {
          color: rgba(244, 217, 138, 0.82);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .gi-editorial-magazine-body h3 {
          margin-top: 20px;
          color: #fff;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(30px, 3.4vw, 52px);
          font-weight: 500;
          line-height: 1.03;
          letter-spacing: -0.048em;
        }

        .gi-editorial-magazine-body p {
          margin-top: 16px;
          color: rgba(247, 240, 223, 0.74);
          line-height: 1.72;
        }

        .gi-editorial-meta-row {
          margin-top: 24px;
          padding-top: 18px;
          border-top: 1px solid rgba(217, 163, 49, 0.18);
        }

        @keyframes giEditorialOrbit {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }


        .gi-feature-row {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 18px;
          padding: 22px 0 44px;
        }

        .gi-feature-card,
        .gi-network-panel,
        .gi-benefit-card,
        .gi-testimonials {
          border: 1px solid rgba(217, 163, 49, 0.26);
          background:
            radial-gradient(700px 260px at 20% 0%, rgba(217, 163, 49, 0.12), transparent 64%),
            linear-gradient(180deg, rgba(255, 255, 255, 0.055), rgba(255, 255, 255, 0.018));
          border-radius: 22px;
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.08),
            0 30px 100px rgba(0, 0, 0, 0.48);
          backdrop-filter: blur(18px);
        }

        .gi-feature-card {
          padding: 28px 20px;
          text-align: center;
          transition: 0.25s ease;
        }

        .gi-feature-card:hover,
        .gi-benefit-card:hover {
          transform: translateY(-6px);
          border-color: rgba(217, 163, 49, 0.68);
        }

        .gi-feature-icon {
          width: 82px;
          height: 82px;
          margin: 0 auto 18px;
          display: grid;
          place-items: center;
          background: transparent;
          border: none;
          box-shadow: none;
          overflow: visible;
        }

        .gi-feature-icon img {
          width: 82px;
          height: 82px;
          object-fit: contain;
          display: block;
          transform: none;
          filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.42));
        }

        .gi-feature-card h3,
        .gi-benefit-card h3 {
          color: #d9a331;
          text-transform: uppercase;
          font-size: 15px;
          line-height: 1.3;
          margin-bottom: 10px;
        }

        .gi-feature-card p {
          font-size: 13px;
        }

        .gi-network-panel {
          display: block;
          padding: 28px;
          margin-bottom: 52px;
        }

        .gi-network-info {
          max-width: 100%;
        }

        .gi-network-info p {
          max-width: 820px;
        }

        .gi-network-info h2,
        .gi-testimonial-head h2,
        .gi-section-title {
          font-size: clamp(34px, 4vw, 56px);
          line-height: 1.05;
        }

        .gi-stat-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
          margin-top: 28px;
          max-width: 100%;
        }

        .gi-section {
          padding: 30px 0 54px;
        }

        .gi-section-title {
          text-align: center;
          margin-bottom: 30px;
        }

        .gi-benefit-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 22px;
        }

        .gi-benefit-card {
          padding: 18px;
          text-align: center;
          transition: 0.25s ease;
        }

        .gi-benefit-img {
          height: 270px;
          border-radius: 18px;
          overflow: hidden;
          border: 1px solid rgba(217, 163, 49, 0.26);
          background: radial-gradient(circle, rgba(217, 163, 49, 0.12), rgba(255, 255, 255, 0.02));
          margin-bottom: 18px;
        }

        .gi-benefit-img img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .gi-benefits-spin-section {
          position: relative;
          overflow: hidden;
        }

        .gi-benefits-spin-section::before {
          content: "";
          position: absolute;
          left: 50%;
          top: 52%;
          width: min(720px, 90vw);
          height: min(720px, 90vw);
          border-radius: 999px;
          background:
            radial-gradient(circle, rgba(217, 163, 49, 0.16), transparent 58%),
            conic-gradient(from 0deg, transparent, rgba(217, 163, 49, 0.12), transparent);
          transform: translate(-50%, -50%);
          animation: giBenefitAuraSpin 18s linear infinite;
          pointer-events: none;
        }

        .gi-benefit-spin-carousel {
          position: relative;
          z-index: 2;
          display: grid;
          gap: 22px;
          margin-top: 10px;
        }

        .gi-benefit-spin-stage {
          position: relative;
          min-height: 500px;
          perspective: 1500px;
          transform-style: preserve-3d;
          overflow: hidden;
        }

        .gi-benefit-spin-card {
          position: absolute;
          left: 50%;
          top: 50%;
          width: min(390px, 68%);
          min-height: 430px;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          overflow: hidden;
          opacity: var(--benefitOpacity);
          transform:
            translate(-50%, -50%)
            translateX(var(--benefitX))
            translateZ(var(--benefitZ))
            rotateY(var(--benefitRotateY))
            rotateZ(var(--benefitRotateZ))
            scale(var(--benefitScale));
          transform-style: preserve-3d;
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.1),
            0 28px 80px rgba(0, 0, 0, 0.42);
          transition:
            opacity 0.68s ease,
            transform 0.82s cubic-bezier(0.16, 1, 0.3, 1),
            border-color 0.35s ease,
            box-shadow 0.35s ease;
        }

        .gi-benefit-spin-card.is-active {
          border-color: rgba(244, 217, 138, 0.72);
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.12),
            0 38px 110px rgba(0, 0, 0, 0.52),
            0 0 64px rgba(217, 163, 49, 0.18);
        }

        .gi-benefit-card-shine {
          position: absolute;
          inset: 0;
          z-index: 2;
          background: linear-gradient(
            120deg,
            transparent 8%,
            rgba(255, 238, 177, 0.16) 44%,
            transparent 70%
          );
          opacity: 0;
          transform: translateX(-95%);
          pointer-events: none;
        }

        .gi-benefit-spin-card.is-active .gi-benefit-card-shine {
          animation: giCarouselShine 4.2s ease-in-out infinite;
        }

        .gi-benefit-spin-card .gi-benefit-img {
          position: relative;
          z-index: 1;
          height: 260px;
        }

        .gi-benefit-spin-card h3,
        .gi-benefit-spin-card p {
          position: relative;
          z-index: 3;
        }

        .gi-benefit-carousel-controls {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
        }

        .gi-benefit-carousel-controls > button {
          width: 44px;
          height: 44px;
          border: 1px solid rgba(217, 163, 49, 0.34);
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.035);
          color: #f4d98a;
          font-size: 26px;
          line-height: 1;
          cursor: pointer;
          transition:
            transform 0.24s ease,
            border-color 0.24s ease,
            background 0.24s ease;
        }

        .gi-benefit-carousel-controls > button:hover {
          transform: translateY(-2px);
          border-color: rgba(244, 217, 138, 0.85);
          background: rgba(217, 163, 49, 0.12);
        }

        .gi-benefit-carousel-dots {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .gi-benefit-carousel-dots button {
          width: 10px;
          height: 10px;
          border: 1px solid rgba(217, 163, 49, 0.34);
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.08);
          cursor: pointer;
          transition:
            width 0.28s ease,
            background 0.28s ease,
            border-color 0.28s ease;
        }

        .gi-benefit-carousel-dots button.active {
          width: 30px;
          border-color: rgba(244, 217, 138, 0.9);
          background: #d9a331;
        }

        .gi-testimonials {
          position: relative;
          padding: 28px;
          margin-bottom: 44px;
          overflow: hidden;
        }

        .gi-testimonials::before {
          content: "";
          position: absolute;
          inset: -40% 10% auto;
          height: 260px;
          background: radial-gradient(circle, rgba(217, 163, 49, 0.16), transparent 68%);
          pointer-events: none;
        }

        .gi-testimonial-head {
          position: relative;
          z-index: 3;
        }

        .gi-testimonial-carousel {
          position: relative;
          z-index: 3;
          margin-top: 24px;
          display: grid;
          gap: 20px;
        }

        .gi-testimonial-stage {
          position: relative;
          min-height: 310px;
          perspective: 1400px;
          transform-style: preserve-3d;
          overflow: hidden;
        }

        .gi-testimonial-card {
          border: 1px solid rgba(217, 163, 49, 0.22);
          border-radius: 18px;
          padding: 22px;
          background: rgba(255, 255, 255, 0.03);
        }

        .gi-carousel-card {
          position: absolute;
          left: 50%;
          top: 50%;
          width: min(620px, 72%);
          min-height: 250px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          overflow: hidden;
          background:
            radial-gradient(circle at 12% 8%, rgba(217, 163, 49, 0.18), transparent 34%),
            linear-gradient(145deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.025));
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.09),
            0 26px 70px rgba(0, 0, 0, 0.4);
          opacity: var(--cardOpacity);
          transform:
            translate(-50%, -50%)
            translateX(var(--cardX))
            translateZ(var(--cardZ))
            rotateY(var(--cardRotate))
            scale(var(--cardScale));
          transform-style: preserve-3d;
          transition:
            opacity 0.65s ease,
            transform 0.75s cubic-bezier(0.16, 1, 0.3, 1),
            border-color 0.35s ease,
            box-shadow 0.35s ease;
        }

        .gi-carousel-card.is-active {
          border-color: rgba(244, 217, 138, 0.68);
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.12),
            0 34px 100px rgba(0, 0, 0, 0.5),
            0 0 52px rgba(217, 163, 49, 0.16);
        }

        .gi-card-shine {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            120deg,
            transparent 10%,
            rgba(255, 238, 177, 0.12) 46%,
            transparent 72%
          );
          opacity: 0;
          transform: translateX(-90%);
          pointer-events: none;
        }

        .gi-carousel-card.is-active .gi-card-shine {
          animation: giCarouselShine 4.2s ease-in-out infinite;
        }

        .gi-quote-mark {
          position: absolute;
          right: 24px;
          top: 10px;
          color: rgba(217, 163, 49, 0.15);
          font-family: Georgia, "Times New Roman", serif;
          font-size: 120px;
          line-height: 1;
          pointer-events: none;
        }

        .gi-testimonial-card strong,
        .gi-testimonial-card span,
        .gi-testimonial-card small {
          display: block;
          position: relative;
          z-index: 2;
        }

        .gi-testimonial-card strong {
          color: #fff;
          margin-top: 18px;
        }

        .gi-testimonial-card span {
          color: rgba(247, 240, 223, 0.64);
          font-size: 12px;
          margin-top: 4px;
        }

        .gi-testimonial-card small {
          color: #d9a331;
          margin-top: 8px;
        }

        .gi-carousel-controls {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
        }

        .gi-carousel-controls > button {
          width: 44px;
          height: 44px;
          border: 1px solid rgba(217, 163, 49, 0.34);
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.035);
          color: #f4d98a;
          font-size: 26px;
          line-height: 1;
          cursor: pointer;
          transition:
            transform 0.24s ease,
            border-color 0.24s ease,
            background 0.24s ease;
        }

        .gi-carousel-controls > button:hover {
          transform: translateY(-2px);
          border-color: rgba(244, 217, 138, 0.85);
          background: rgba(217, 163, 49, 0.12);
        }

        .gi-carousel-dots {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .gi-carousel-dots button {
          width: 10px;
          height: 10px;
          border: 1px solid rgba(217, 163, 49, 0.34);
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.08);
          cursor: pointer;
          transition:
            width 0.28s ease,
            background 0.28s ease,
            border-color 0.28s ease;
        }

        .gi-carousel-dots button.active {
          width: 30px;
          border-color: rgba(244, 217, 138, 0.9);
          background: #d9a331;
        }

        @keyframes giDash {
          to {
            stroke-dashoffset: -90;
          }
        }

        @keyframes giPulseRing {
          0%, 100% {
            r: 2.2;
            opacity: 0.4;
          }
          50% {
            r: 5.2;
            opacity: 1;
          }
        }

        @keyframes giNumberGlow {
          0%, 100% {
            text-shadow: 0 0 12px rgba(231, 178, 60, 0.08);
          }
          50% {
            text-shadow: 0 0 22px rgba(231, 178, 60, 0.22);
          }
        }

        @keyframes giCarouselShine {
          0%, 28% {
            opacity: 0;
            transform: translateX(-90%);
          }
          42% {
            opacity: 1;
          }
          62%, 100% {
            opacity: 0;
            transform: translateX(90%);
          }
        }

        @keyframes giBenefitAuraSpin {
          from {
            transform: translate(-50%, -50%) rotate(0deg);
          }
          to {
            transform: translate(-50%, -50%) rotate(360deg);
          }
        }


        .gi-verifier-section {
          width: min(1440px, calc(100% - 40px));
          margin: 0 auto 52px;
        }

        .gi-verifier-panel {
          position: relative;
          overflow: hidden;
          display: grid;
          grid-template-columns: 1fr 0.82fr;
          gap: 26px;
          align-items: center;
          border: 1px solid rgba(217, 163, 49, 0.3);
          border-radius: 26px;
          padding: 30px;
          background:
            radial-gradient(760px 280px at 14% 0%, rgba(217, 163, 49, 0.16), transparent 64%),
            radial-gradient(620px 260px at 100% 12%, rgba(255, 238, 177, 0.09), transparent 64%),
            linear-gradient(180deg, rgba(255, 255, 255, 0.055), rgba(255, 255, 255, 0.018));
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.08),
            0 30px 100px rgba(0, 0, 0, 0.48);
          backdrop-filter: blur(18px);
        }

        .gi-verifier-panel::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(
            120deg,
            transparent 8%,
            rgba(255, 238, 177, 0.08) 44%,
            transparent 74%
          );
          transform: translateX(-95%);
          animation: giVerifierPanelShine 6.8s ease-in-out infinite;
          pointer-events: none;
        }

        .gi-verifier-copy,
        .gi-verifier-form {
          position: relative;
          z-index: 2;
        }

        .gi-verifier-copy h2 {
          color: #fff;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(34px, 4vw, 56px);
          font-weight: 500;
          line-height: 1.05;
          letter-spacing: -0.045em;
        }

        .gi-verifier-copy h2 span {
          color: #d9a331;
        }

        .gi-verifier-copy p {
          max-width: 720px;
          margin-top: 16px;
          color: rgba(247, 240, 223, 0.76);
          line-height: 1.72;
        }

        .gi-verifier-form {
          display: grid;
          gap: 12px;
          border: 1px solid rgba(217, 163, 49, 0.24);
          border-radius: 22px;
          padding: 20px;
          background: rgba(0, 0, 0, 0.28);
        }

        .gi-verifier-form input {
          width: 100%;
          min-height: 54px;
          border: 1px solid rgba(217, 163, 49, 0.28);
          border-radius: 16px;
          padding: 0 16px;
          background: rgba(0, 0, 0, 0.42);
          color: #fff;
          font-size: 15px;
          font-weight: 800;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          outline: none;
          transition:
            border-color 0.24s ease,
            background 0.24s ease,
            box-shadow 0.24s ease;
        }

        .gi-verifier-form input::placeholder {
          color: rgba(247, 240, 223, 0.42);
        }

        .gi-verifier-form input:focus {
          border-color: rgba(244, 217, 138, 0.86);
          background: rgba(0, 0, 0, 0.56);
          box-shadow: 0 0 0 4px rgba(217, 163, 49, 0.1);
        }

        .gi-verifier-form button,
        .gi-verifier-again {
          min-height: 48px;
          border: 1px solid rgba(217, 163, 49, 0.56);
          border-radius: 16px;
          background: linear-gradient(135deg, #d9a331, #f4d98a);
          color: #090909;
          cursor: pointer;
          font-size: 13px;
          font-weight: 900;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          transition:
            transform 0.24s ease,
            box-shadow 0.24s ease,
            opacity 0.24s ease;
        }

        .gi-verifier-form button:hover,
        .gi-verifier-again:hover {
          transform: translateY(-2px);
          box-shadow: 0 18px 38px rgba(217, 163, 49, 0.2);
        }

        .gi-verifier-form button:disabled,
        .gi-verifier-close:disabled {
          cursor: not-allowed;
          opacity: 0.62;
        }

        .gi-verifier-form small {
          color: rgba(244, 217, 138, 0.82);
          font-size: 11px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .gi-verifier-form p {
          color: rgba(247, 240, 223, 0.6);
          font-size: 12px;
          line-height: 1.6;
        }

        .gi-verifier-modal-wrap,
        .gi-verifier-modal-backdrop {
          position: fixed;
          inset: 0;
        }

        .gi-verifier-modal-wrap {
          z-index: 110;
          display: grid;
          place-items: center;
          padding: 18px;
        }

        .gi-verifier-modal-backdrop {
          background: rgba(0, 0, 0, 0.78);
          backdrop-filter: blur(12px);
        }

        .gi-verifier-modal {
          position: relative;
          width: min(720px, 100%);
          max-height: 92vh;
          overflow: auto;
          border: 1px solid rgba(217, 163, 49, 0.32);
          border-radius: 28px;
          padding: 30px;
          background:
            radial-gradient(620px 260px at 50% 0%, rgba(217, 163, 49, 0.18), transparent 62%),
            linear-gradient(180deg, rgba(18, 15, 10, 0.98), rgba(5, 5, 5, 0.96));
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.1),
            0 34px 120px rgba(0, 0, 0, 0.72),
            0 0 60px rgba(217, 163, 49, 0.14);
          text-align: center;
        }

        .gi-verifier-close {
          position: absolute;
          right: 16px;
          top: 16px;
          width: 36px;
          height: 36px;
          border: 1px solid rgba(217, 163, 49, 0.26);
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.045);
          color: rgba(247, 240, 223, 0.86);
          cursor: pointer;
          font-size: 22px;
          line-height: 1;
        }

        .gi-scanner-emblem {
          position: relative;
          width: 132px;
          height: 132px;
          margin: 6px auto 22px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(217, 163, 49, 0.34);
          border-radius: 999px;
          background:
            radial-gradient(circle, rgba(217, 163, 49, 0.18), transparent 62%),
            rgba(255, 255, 255, 0.035);
          overflow: hidden;
        }

        .gi-scanner-emblem.verified {
          border-color: rgba(93, 255, 168, 0.52);
          box-shadow: 0 0 42px rgba(93, 255, 168, 0.14);
        }

        .gi-scanner-emblem.expired,
        .gi-scanner-emblem.revoked,
        .gi-scanner-emblem.invalid,
        .gi-scanner-emblem.not_found,
        .gi-scanner-emblem.rate_limited,
        .gi-scanner-emblem.server_error {
          border-color: rgba(255, 102, 102, 0.52);
          box-shadow: 0 0 42px rgba(255, 102, 102, 0.14);
        }

        .gi-scanner-ring {
          position: absolute;
          inset: 14px;
          border: 1px dashed rgba(244, 217, 138, 0.44);
          border-radius: 999px;
          animation: giVerifierSpin 5.8s linear infinite;
        }

        .gi-scanner-line {
          position: absolute;
          left: 18px;
          right: 18px;
          height: 2px;
          background: linear-gradient(90deg, transparent, #f4d98a, transparent);
          box-shadow: 0 0 18px rgba(244, 217, 138, 0.56);
          animation: giVerifierScan 1.5s ease-in-out infinite;
        }

        .gi-scanner-emblem span {
          position: relative;
          z-index: 2;
          color: #f4d98a;
          font-size: 26px;
          font-weight: 900;
          letter-spacing: 0.08em;
        }

        .gi-verifier-modal h3 {
          color: #fff;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(30px, 4vw, 48px);
          font-weight: 500;
          line-height: 1.05;
          letter-spacing: -0.045em;
        }

        .gi-verifier-modal p {
          max-width: 560px;
          margin: 14px auto 0;
          color: rgba(247, 240, 223, 0.74);
          line-height: 1.72;
        }

        .gi-verifier-progress {
          position: relative;
          height: 12px;
          margin-top: 24px;
          overflow: hidden;
          border: 1px solid rgba(217, 163, 49, 0.25);
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.045);
        }

        .gi-verifier-progress-fill {
          height: 100%;
          border-radius: inherit;
          background: linear-gradient(90deg, #d9a331, #f4d98a, #fff0ad);
          box-shadow: 0 0 18px rgba(244, 217, 138, 0.32);
          transition: width 0.22s linear;
        }

        .gi-verifier-stage {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          margin-top: 12px;
          color: rgba(247, 240, 223, 0.74);
          font-size: 12px;
        }

        .gi-verifier-stage strong {
          color: #f4d98a;
        }

        .gi-verifier-result-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
          margin-top: 24px;
          text-align: left;
        }

        .gi-verifier-result-grid div {
          border: 1px solid rgba(217, 163, 49, 0.2);
          border-radius: 16px;
          padding: 14px;
          background: rgba(255, 255, 255, 0.035);
        }

        .gi-verifier-result-grid small,
        .gi-verifier-result-grid strong {
          display: block;
        }

        .gi-verifier-result-grid small {
          margin-bottom: 6px;
          color: rgba(247, 240, 223, 0.54);
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }

        .gi-verifier-result-grid strong {
          color: #fff;
          line-height: 1.35;
        }

        .gi-verifier-again {
          margin-top: 24px;
          padding: 0 18px;
        }

        @keyframes giVerifierPanelShine {
          0%, 45% {
            opacity: 0;
            transform: translateX(-95%);
          }

          55% {
            opacity: 1;
          }

          100% {
            opacity: 0;
            transform: translateX(92%);
          }
        }

        @keyframes giVerifierSpin {
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes giVerifierScan {
          0%, 100% {
            top: 22px;
            opacity: 0.3;
          }

          50% {
            top: calc(100% - 24px);
            opacity: 1;
          }
        }

        @keyframes giFeaturePopupIn {
          from {
            opacity: 0;
            transform: translateY(24px) scale(0.96);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes giFeaturePopupShine {
          0%, 26% {
            opacity: 0;
            transform: translateX(-92%);
          }
          42% {
            opacity: 1;
          }
          62%, 100% {
            opacity: 0;
            transform: translateX(92%);
          }
        }

        @keyframes giFeaturePopupPulse {
          0%, 100% {
            transform: scale(1) rotate(0deg);
            opacity: 0.82;
          }
          50% {
            transform: scale(1.18) rotate(12deg);
            opacity: 1;
          }
        }

        @media (max-width: 1280px) {
          .gi-hero {
            grid-template-columns: minmax(320px, 0.5fr) minmax(620px, 1.5fr);
          }
        }

        @media (max-width: 1180px) {
          .gi-hero {
            grid-template-columns: 1fr;
          }

          .gi-map-stage {
            min-height: 560px;
          }

          .gi-feature-row {
            grid-template-columns: repeat(2, 1fr);
          }

          .gi-benefit-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .gi-stat-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .gi-editorial-magazine-feature,
          .gi-editorial-magazine-card {
            grid-template-columns: 1fr;
          }

          .gi-editorial-magazine-copy {
            min-height: auto;
          }
        }

        @media (max-width: 720px) {
          .gi-hero,
          .gi-feature-row,
          .gi-network-panel,
          .gi-editorial-magazine-feature,
          .gi-section,
          .gi-testimonials {
            width: min(100% - 24px, 1440px);
          }

          .gi-hero {
            padding-top: 46px;
          }

          .gi-feature-row,
          .gi-benefit-grid,
          .gi-stat-grid {
            grid-template-columns: 1fr;
          }

          .gi-map-stage {
            min-height: 430px;
          }

          .gi-benefit-img {
            height: 230px;
          }

          .gi-benefit-spin-stage {
            min-height: 520px;
          }

          .gi-benefit-spin-card {
            width: min(100%, 340px);
            min-height: 450px;
            transform:
              translate(-50%, -50%)
              translateX(var(--mobileBenefitX))
              translateZ(0)
              rotateY(var(--mobileBenefitRotateY))
              scale(var(--mobileBenefitScale));
          }

          .gi-benefit-spin-card .gi-benefit-img {
            height: 245px;
          }

          .gi-benefit-carousel-controls {
            gap: 12px;
          }

          .gi-testimonials {
            padding: 22px 14px;
          }

          .gi-testimonial-stage {
            min-height: 390px;
          }

          .gi-editorial-magazine-feature {
            padding: 20px;
            border-radius: 24px;
          }

          .gi-editorial-magazine-card {
            border-radius: 22px;
            transform: none;
          }

          .gi-editorial-magazine-image img {
            min-height: 300px;
          }

          .gi-editorial-magazine-body {
            padding: 22px;
          }

          .gi-editorial-kicker-row,
          .gi-editorial-meta-row {
            align-items: flex-start;
            flex-direction: column;
          }

          .gi-carousel-card {
            width: min(100%, 360px);
            min-height: 330px;
            padding: 22px 18px;
            transform:
              translate(-50%, -50%)
              translateX(var(--mobileCardX))
              translateZ(0)
              rotateY(var(--mobileCardRotate))
              scale(var(--mobileCardScale));
          }

          .gi-carousel-controls {
            gap: 12px;
          }

          .gi-feature-popup {
            left: 12px;
            right: 12px;
            bottom: 14px;
            width: auto;
            grid-template-columns: 74px 1fr;
            gap: 12px;
            padding: 14px;
            border-radius: 20px;
          }

          .gi-feature-popup-mark {
            width: 74px;
            height: 74px;
            border-radius: 15px;
          }

          .gi-feature-popup-content {
            padding-right: 22px;
          }

          .gi-feature-popup-content h3 {
            font-size: 19px;
          }

          .gi-feature-popup-content p {
            font-size: 12px;
          }
        }


        @media (max-width: 960px) {
          .gi-verifier-panel {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 720px) {
          .gi-verifier-section {
            width: min(100% - 24px, 1440px);
          }

          .gi-verifier-panel,
          .gi-verifier-modal {
            padding: 22px;
            border-radius: 22px;
          }

          .gi-verifier-result-grid {
            grid-template-columns: 1fr;
          }

          .gi-verifier-stage {
            flex-direction: column;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .gi-carousel-card.is-active .gi-card-shine,
          .gi-benefits-spin-section::before,
          .gi-benefit-spin-card.is-active .gi-benefit-card-shine,
          .gi-feature-popup,
          .gi-feature-popup-glow,
          .gi-feature-popup-mark span,
          .gi-editorial-orbit,
          .gi-editorial-magazine-card:hover .gi-editorial-card-shine,
          .gi-verifier-panel::before,
          .gi-scanner-ring,
          .gi-scanner-line {
            animation: none !important;
          }

          .gi-carousel-card,
          .gi-benefit-spin-card,
          .gi-feature-popup-close,
          .gi-feature-popup-content a,
          .gi-editorial-magazine-card,
          .gi-editorial-magazine-image img,
          .gi-editorial-magazine-actions a,
          .gi-editorial-meta-row a,
          .gi-verifier-form button,
          .gi-verifier-again,
          .gi-verifier-progress-fill {
            transition: none !important;
          }
        }
      `}</style>
    </main>
  )
}

