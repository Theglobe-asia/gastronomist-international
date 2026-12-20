// app/chefs/page.tsx
"use client"

import React, { useMemo, useState } from "react"
import dynamic from "next/dynamic"
import { AnimatePresence, motion } from "framer-motion"
import type { MotionProps } from "framer-motion"
import type { IconType } from "react-icons"
import {
  HiOutlineGlobeAlt,
  HiOutlineSparkles,
  HiOutlineUserGroup,
  HiOutlineTrophy,
} from "react-icons/hi2"
import {
  activeMembersTotal,
  getLocalizedChefDirectoryMembers,
  type ChefDirectoryMember,
} from "@/components/data/gastronomist-members"
import { useLanguage } from "@/components/LanguageProvider"

type DivMotion = React.ForwardRefExoticComponent<
  React.PropsWithoutRef<React.ComponentPropsWithoutRef<"div"> & MotionProps> &
    React.RefAttributes<HTMLDivElement>
>

type SectionMotion = React.ForwardRefExoticComponent<
  React.PropsWithoutRef<React.ComponentPropsWithoutRef<"section"> & MotionProps> &
    React.RefAttributes<HTMLElement>
>

type ArticleMotion = React.ForwardRefExoticComponent<
  React.PropsWithoutRef<React.ComponentPropsWithoutRef<"article"> & MotionProps> &
    React.RefAttributes<HTMLElement>
>

const HolographicToque = dynamic(() => import("@/components/HolographicToque"), { ssr: false })

const MotionDiv = motion.div as DivMotion
const MotionSection = motion.section as SectionMotion
const MotionArticle = motion.article as ArticleMotion

const regionOptions = [
  { value: "All", en: "All", ru: "Все" },
  { value: "Asia", en: "Asia", ru: "Азия" },
  { value: "Europe", en: "Europe", ru: "Европа" },
  { value: "Americas", en: "Americas", ru: "Америка" },
  { value: "Oceania", en: "Oceania", ru: "Океания" },
  { value: "GCC — Middle East", en: "GCC — Middle East", ru: "GCC — Ближний Восток" },
] as const

type Region = (typeof regionOptions)[number]["value"]

const chefsPageCopy = {
  en: {
    heroEyebrow: "Global Members • Editorial Directory",
    heroTitle: "Our",
    heroAccent: "Chefs",
    heroDescription:
      "Meet culinary professionals worldwide — connected through recognition, collaboration, and modern gastronomy.",
    aboutLink: "About Gastronomist",
    pressLink: "Press Release",

    dashboardEyebrow: "Member Dashboard",
    dashboardTitle: "Browse chefs by region.",
    dashboardDescription:
      "Presented in a premium editorial format, each profile reflects professional recognition, global visibility, and culinary contribution.",

    statsActiveMembers: "Active Members",
    statsGlobalCoverage: "Global Coverage",
    statsRecognition: "Recognition",
    statsModernGastronomy: "Modern Gastronomy",
    statsWorldwide: "Worldwide",
    statsOfficial: "Official",
    statsInnovation: "Innovation",

    filterEyebrow: "Filter by Region",
    filterDescription: "A quick editorial filter for the global member directory.",

    sectionEyebrow: "Leadership & Ambassadors",
    sectionTitle: "Professional members across the global culinary community.",
    sectionDescription:
      "Click a profile to view the full editorial card. All images are shown in full view without cropping.",

    missionEyebrow: "Editorial Mission",
    missionTitle: "Recognition, connection, and global professionalism.",
    missionQuote:
      "“We embrace the diversity of talent and expertise within the culinary community — modern techniques, global recognition, and real collaboration.”",

    standardsTitle: "Standards",
    standardsText: "A consistent platform for recognition and global professionalism.",
    communityTitle: "Community",
    communityText: "Members worldwide connected through shared purpose and craft.",
    innovationTitle: "Innovation",
    innovationText: "Modern gastronomy techniques and education presented with clarity.",

    close: "Close",
    leaderProfile: "Leader Profile",
    regionLabel: "Region",
    focusLabel: "Focus",
  },
  ru: {
    heroEyebrow: "Глобальные участники • редакционный каталог",
    heroTitle: "Наши",
    heroAccent: "Шеф-повара",
    heroDescription:
      "Познакомьтесь с кулинарными профессионалами со всего мира, объединёнными признанием, сотрудничеством и современной гастрономией.",
    aboutLink: "О Gastronomist",
    pressLink: "Пресс-релизы",

    dashboardEyebrow: "Панель участников",
    dashboardTitle: "Просматривайте шеф-поваров по регионам.",
    dashboardDescription:
      "Каждый профиль представлен в премиальном редакционном формате и отражает профессиональное признание, глобальную видимость и кулинарный вклад.",

    statsActiveMembers: "Активные участники",
    statsGlobalCoverage: "Глобальный охват",
    statsRecognition: "Признание",
    statsModernGastronomy: "Современная гастрономия",
    statsWorldwide: "Весь мир",
    statsOfficial: "Официально",
    statsInnovation: "Инновации",

    filterEyebrow: "Фильтр по региону",
    filterDescription: "Быстрый редакционный фильтр для глобального каталога участников.",

    sectionEyebrow: "Лидерство и амбассадоры",
    sectionTitle: "Профессиональные участники мирового кулинарного сообщества.",
    sectionDescription:
      "Нажмите на профиль, чтобы открыть полную редакционную карточку. Все изображения показаны полностью, без обрезки.",

    missionEyebrow: "Редакционная миссия",
    missionTitle: "Признание, связи и глобальный профессионализм.",
    missionQuote:
      "«Мы ценим разнообразие талантов и опыта в кулинарном сообществе — современные техники, глобальное признание и настоящее сотрудничество».",

    standardsTitle: "Стандарты",
    standardsText: "Единая платформа для признания и глобального профессионализма.",
    communityTitle: "Сообщество",
    communityText: "Участники по всему миру, объединённые общей целью и ремеслом.",
    innovationTitle: "Инновации",
    innovationText: "Современные гастрономические техники и обучение, представленные ясно и профессионально.",

    close: "Закрыть",
    leaderProfile: "Профиль лидера",
    regionLabel: "Регион",
    focusLabel: "Направление",
  },
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
}

const cardVariants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" } },
}

export default function ChefsPage() {
  const [selectedChef, setSelectedChef] = useState<ChefDirectoryMember | null>(null)
  const [region, setRegion] = useState<Region>("All")
  const { language } = useLanguage()
  const copy = chefsPageCopy[language]

  const stats: {
    label: string
    value: string
    icon: IconType
  }[] = [
    { label: copy.statsActiveMembers, value: `${activeMembersTotal}`, icon: HiOutlineUserGroup },
    { label: copy.statsGlobalCoverage, value: copy.statsWorldwide, icon: HiOutlineGlobeAlt },
    { label: copy.statsRecognition, value: copy.statsOfficial, icon: HiOutlineTrophy },
    { label: copy.statsModernGastronomy, value: copy.statsInnovation, icon: HiOutlineSparkles },
  ]

  const filtered = useMemo(
    () => getLocalizedChefDirectoryMembers(language, region),
    [language, region]
  )

  return (
    <main className="chefs-page">
      <section className="chefs-hero">
        <div className="chefs-hero-copy">
          <span className="chefs-eyebrow">{copy.heroEyebrow}</span>
          <h1>
            {copy.heroTitle} <span>{copy.heroAccent}</span>
          </h1>
          <div className="chefs-divider" />
          <p>{copy.heroDescription}</p>

          <div className="chefs-hero-links">
            <a href="/about">{copy.aboutLink}</a>
            <a href="/press">{copy.pressLink}</a>
          </div>
        </div>

        <div className="chefs-toque-visual">
          <HolographicToque />
        </div>
      </section>

      <section className="chefs-dashboard">
        <div className="chefs-dashboard-main">
          <span className="chefs-eyebrow">{copy.dashboardEyebrow}</span>
          <h2>{copy.dashboardTitle}</h2>
          <p>{copy.dashboardDescription}</p>

          <div className="chefs-stats">
            {stats.map((item) => {
              const Icon = item.icon

              return (
                <article key={item.label}>
                  <Icon className="chefs-stat-icon" aria-hidden />
                  <strong>{item.value}</strong>
                  <span>{item.label}</span>
                </article>
              )
            })}
          </div>
        </div>

        <div className="chefs-filter-card">
          <span className="chefs-eyebrow">{copy.filterEyebrow}</span>
          <p>{copy.filterDescription}</p>

          <div className="chefs-filter-list">
            {regionOptions.map((item) => {
              const active = region === item.value

              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setRegion(item.value)}
                  aria-pressed={active}
                  className={active ? "active" : ""}
                >
                  {item[language]}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <section className="chefs-section">
        <div className="chefs-section-head">
          <span className="chefs-eyebrow">{copy.sectionEyebrow}</span>
          <h2>{copy.sectionTitle}</h2>
          <p>{copy.sectionDescription}</p>
        </div>

        <MotionSection
          key={region}
          className="chefs-grid"
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          {filtered.map((chef) => (
            <MotionArticle
              key={chef.name}
              variants={cardVariants}
              className="chef-card"
              role="button"
              tabIndex={0}
              onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelectedChef(chef) } }}
              onClick={() => setSelectedChef(chef)}
            >
              <div className="chef-image">
                <img src={chef.img} alt={chef.name} loading="lazy" decoding="async" />
              </div>

              <div className="chef-content">
                <div className="chef-meta">
                  <span>{chef.region}</span>
                  <small>{chef.specialty}</small>
                </div>

                <h3>{chef.name}</h3>
                <p className="chef-role">{chef.role}</p>
                <p>{chef.blurb}</p>
              </div>
            </MotionArticle>
          ))}
        </MotionSection>
      </section>

      <section className="chefs-notes">
        <article>
          <span className="chefs-eyebrow">{copy.missionEyebrow}</span>
          <h2>{copy.missionTitle}</h2>
          <p>{copy.missionQuote}</p>
        </article>

        <div className="chefs-note-list">
          <div>
            <strong>{copy.standardsTitle}</strong>
            <span>{copy.standardsText}</span>
          </div>

          <div>
            <strong>{copy.communityTitle}</strong>
            <span>{copy.communityText}</span>
          </div>

          <div>
            <strong>{copy.innovationTitle}</strong>
            <span>{copy.innovationText}</span>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {selectedChef && (
          <>
            <MotionDiv
              className="chef-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedChef(null)}
            />

            <MotionDiv
              className="chef-modal-wrap"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.22 }}
            >
              <div className="chef-modal">
                <button
                  type="button"
                  onClick={() => setSelectedChef(null)}
                  aria-label={copy.close}
                  className="chef-modal-close"
                >
                  ✕
                </button>

                <div className="chef-modal-image">
                  <img src={selectedChef.img} alt={selectedChef.name} />
                </div>

                <div className="chef-modal-content">
                  <span className="chefs-eyebrow">
                    {copy.leaderProfile} • {selectedChef.region}
                  </span>
                  <h2>{selectedChef.name}</h2>
                  <p className="chef-modal-role">{selectedChef.role}</p>
                  <p>{selectedChef.blurb}</p>

                  <div className="chef-modal-grid">
                    <div>
                      <small>{copy.regionLabel}</small>
                      <strong>{selectedChef.region}</strong>
                    </div>

                    <div>
                      <small>{copy.focusLabel}</small>
                      <strong>{selectedChef.specialty}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </MotionDiv>
          </>
        )}
      </AnimatePresence>

      <style jsx global>{`
        .chefs-page {
          width: min(1440px, calc(100% - 40px));
          margin: 0 auto;
          padding: 70px 0 40px;
          color: #f7f0df;
        }

        .chefs-hero {
          display: grid;
          grid-template-columns: 0.9fr 1.1fr;
          gap: 34px;
          align-items: center;
          margin-bottom: 34px;
        }

        .chefs-hero-copy h1,
        .chefs-dashboard-main h2,
        .chefs-section-head h2,
        .chefs-notes h2,
        .chef-modal-content h2 {
          font-family: Georgia, "Times New Roman", serif;
          color: #fff;
          font-weight: 500;
          letter-spacing: -0.045em;
        }

        .chefs-hero-copy h1 {
          font-size: clamp(48px, 6vw, 92px);
          line-height: 0.98;
        }

        .chefs-hero-copy h1 span {
          color: #d9a331;
        }

        .chefs-eyebrow {
          display: block;
          margin-bottom: 16px;
          color: #d9a331;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }

        .chefs-divider {
          width: 210px;
          height: 1px;
          margin: 26px 0;
          background: linear-gradient(90deg, transparent, #d9a331, transparent);
          position: relative;
        }

        .chefs-divider::after {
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

        .chefs-hero-copy p,
        .chefs-dashboard-main p,
        .chefs-filter-card p,
        .chefs-section-head p,
        .chef-content p,
        .chefs-notes p,
        .chefs-note-list span,
        .chef-modal-content p {
          color: rgba(247, 240, 223, 0.76);
          line-height: 1.72;
        }

        .chefs-hero-copy p {
          max-width: 620px;
          font-size: 16px;
        }

        .chefs-hero-links {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          margin-top: 32px;
        }

        .chefs-hero-links a {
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

        .chefs-hero-links a:hover {
          border-color: rgba(244, 217, 138, 0.85);
          background: rgba(217, 163, 49, 0.12);
          transform: translateY(-2px);
        }

        .chefs-toque-visual {
          position: relative;
          width: min(100%, 550px);
          aspect-ratio: 1.2;
          max-height: 445px;
          min-width: 0;
          margin-inline: auto;
          background: transparent;
          border: 0;
          overflow: hidden;
        }

        .chefs-dashboard {
          display: grid;
          grid-template-columns: 1fr 0.42fr;
          gap: 22px;
          margin-bottom: 54px;
        }

        .chefs-dashboard-main,
        .chefs-filter-card,
        .chef-card,
        .chefs-notes,
        .chefs-note-list div,
        .chef-modal {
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

        .chefs-dashboard-main,
        .chefs-filter-card {
          padding: 28px;
        }

        .chefs-dashboard-main h2,
        .chefs-section-head h2,
        .chefs-notes h2 {
          font-size: clamp(32px, 4vw, 56px);
          line-height: 1.05;
        }

        .chefs-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
          margin-top: 24px;
        }

        .chefs-stats article {
          border: 1px solid rgba(217, 163, 49, 0.22);
          border-radius: 16px;
          padding: 16px;
          background: rgba(255, 255, 255, 0.03);
        }

        .chefs-stat-icon {
          width: 22px;
          height: 22px;
          color: #d9a331;
          margin-bottom: 10px;
        }

        .chefs-stats strong {
          display: block;
          color: #fff;
          font-size: 20px;
        }

        .chefs-stats span {
          display: block;
          color: rgba(247, 240, 223, 0.62);
          font-size: 11px;
          margin-top: 4px;
        }

        .chefs-filter-list {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 18px;
        }

        .chefs-filter-list button {
          border: 1px solid rgba(217, 163, 49, 0.22);
          border-radius: 999px;
          padding: 10px 14px;
          color: rgba(247, 240, 223, 0.8);
          background: rgba(255, 255, 255, 0.03);
          transition: 0.25s ease;
        }

        .chefs-filter-list button:hover,
        .chefs-filter-list button.active {
          border-color: rgba(217, 163, 49, 0.72);
          color: #f4d98a;
          background: rgba(217, 163, 49, 0.12);
        }

        .chefs-section {
          margin-bottom: 58px;
        }

        .chefs-section-head {
          max-width: 900px;
          margin-bottom: 28px;
        }

        .chefs-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        .chef-card {
          overflow: hidden;
          cursor: pointer;
          transition: border-color 0.25s ease, transform 0.25s ease;
        }

        .chef-card:hover {
          border-color: rgba(217, 163, 49, 0.68);
        }

        .chef-image {
          height: 340px;
          overflow: hidden;
          background:
            radial-gradient(circle at center, rgba(217, 163, 49, 0.08), transparent 58%),
            rgba(255, 255, 255, 0.025);
          display: flex;
          align-items: center;
          justify-content: center;
          border-bottom: 1px solid rgba(217, 163, 49, 0.16);
        }

        .chef-image img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          padding: 16px;
          transition: 0.4s ease;
        }

        .chef-card:hover .chef-image img {
          transform: scale(1.035);
        }

        .chef-content {
          padding: 20px;
        }

        .chef-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 12px;
        }

        .chef-meta span,
        .chef-meta small {
          color: #d9a331;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        .chef-meta small {
          color: rgba(247, 240, 223, 0.58);
          text-align: right;
        }

        .chef-content h3 {
          color: #fff;
          font-size: 21px;
          margin-bottom: 4px;
        }

        .chef-role {
          color: #d9a331 !important;
          font-size: 13px;
          margin-bottom: 10px;
        }

        .chefs-notes {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 26px;
          align-items: center;
          padding: 30px;
          margin-bottom: 40px;
        }

        .chefs-note-list {
          display: grid;
          gap: 12px;
        }

        .chefs-note-list div {
          padding: 16px;
        }

        .chefs-note-list strong {
          display: block;
          color: #fff;
          margin-bottom: 6px;
        }

        .chefs-note-list span {
          display: block;
          font-size: 14px;
        }

        .chef-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 90;
          background: rgba(0, 0, 0, 0.78);
          backdrop-filter: blur(10px);
        }

        .chef-modal-wrap {
          position: fixed;
          inset: 0;
          z-index: 91;
          display: grid;
          place-items: center;
          padding: 20px;
        }

        .chef-modal {
          position: relative;
          width: min(980px, 100%);
          max-height: 90vh;
          overflow: auto;
          display: grid;
          grid-template-columns: 0.9fr 1.1fr;
          gap: 24px;
          padding: 24px;
        }

        .chef-modal-close {
          position: absolute;
          right: 18px;
          top: 18px;
          z-index: 5;
          border: 1px solid rgba(217, 163, 49, 0.25);
          border-radius: 12px;
          padding: 8px 11px;
          color: #fff;
          background: rgba(255, 255, 255, 0.04);
          transition: 0.25s ease;
        }

        .chef-modal-close:hover {
          border-color: rgba(217, 163, 49, 0.6);
          color: #f4d98a;
        }

        .chef-modal-image {
          min-height: 520px;
          border: 1px solid rgba(217, 163, 49, 0.18);
          border-radius: 20px;
          background:
            radial-gradient(circle at center, rgba(217, 163, 49, 0.08), transparent 58%),
            rgba(255, 255, 255, 0.025);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        .chef-modal-image img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          padding: 18px;
        }

        .chef-modal-content {
          padding: 34px 12px 12px;
        }

        .chef-modal-content h2 {
          font-size: clamp(34px, 4vw, 54px);
          line-height: 1.05;
        }

        .chef-modal-role {
          color: #d9a331 !important;
          margin-top: 8px;
          margin-bottom: 16px;
        }

        .chef-modal-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
          margin-top: 26px;
        }

        .chef-modal-grid div {
          border: 1px solid rgba(217, 163, 49, 0.18);
          border-radius: 16px;
          padding: 16px;
          background: rgba(255, 255, 255, 0.03);
        }

        .chef-modal-grid small,
        .chef-modal-grid strong {
          display: block;
        }

        .chef-modal-grid small {
          color: rgba(247, 240, 223, 0.58);
          font-size: 11px;
          margin-bottom: 6px;
        }

        .chef-modal-grid strong {
          color: #fff;
        }

        @media (max-width: 1180px) {
          .chefs-hero,
          .chefs-dashboard,
          .chefs-notes,
          .chef-modal {
            grid-template-columns: 1fr;
          }

          .chefs-stats,
          .chefs-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 720px) {
          .chefs-page {
            width: min(100% - 24px, 1440px);
            padding-top: 46px;
          }

          .chefs-stats,
          .chefs-grid {
            grid-template-columns: 1fr;
          }

          .chefs-toque-visual {
            width: 100%;
            aspect-ratio: 1.12;
            max-height: 380px;
          }

          .chef-image {
            height: 320px;
          }

          .chef-modal-image {
            min-height: 420px;
          }

          .chef-modal-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </main>
  )
}
