// app/about/page.tsx
// @ts-nocheck
"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import Card from "@/components/ui/Card"
import HolographicFounder from "@/components/HolographicFounder"
import {
  getLocalizedAboutLeadershipMembers,
  type AboutLeaderMember,
} from "@/components/data/gastronomist-members"
import { useLanguage } from "@/components/LanguageProvider"

const aboutCopy = {
  en: {
    heroEyebrow: "Mission • Leadership • Global Recognition",
    heroTitle: "About",
    heroAccent: "Gastronomist International",
    heroDescription:
      "Gastronomist International is a global culinary community created to connect, recognize, and elevate chefs, educators, hospitality professionals, innovators, and culinary leaders around the world.",
    exploreChefs: "Explore Our Chefs",
    readPress: "Read Press Releases",

    missionEyebrow: "Our Mission",
    missionTitle:
      "Empower culinary professionals through recognition and connection.",
    missionDescription:
      "Our mission is to provide a respected international platform where culinary professionals can be seen, celebrated, and connected. We believe talent deserves visibility, and professional excellence should be recognized beyond borders.",

    visionEyebrow: "Our Vision",
    visionTitle: "Global excellence in gastronomy.",
    visionDescription:
      "We envision a connected culinary world where chefs and hospitality professionals can collaborate, share knowledge, and represent their craft with pride.",

    leadershipEyebrow: "Leadership & Representatives",
    leadershipTitle:
      "Professional voices supporting a worldwide culinary network.",
    leadershipDescription:
      "Gastronomist International is represented by culinary leaders and professionals who support the organization’s mission across different regions and disciplines.",

    presenceEyebrow: "Worldwide Presence",
    presenceTitle: "Connecting professionals across continents.",
    presenceDescription:
      "Gastronomist International exists for chefs and culinary professionals who want to be part of a respected, visible, and globally connected community. The platform supports recognition, editorial exposure, professional identity, and international collaboration.",

    presenceItems: [
      "Chefs and executive chefs",
      "Culinary educators",
      "Hospitality leaders",
      "Restaurant professionals",
      "Gastronomy innovators",
      "Food media and consultants",
    ],

    closeModal: "Close profile",
  },
  ru: {
    heroEyebrow: "Миссия • Лидерство • Глобальное признание",
    heroTitle: "О",
    heroAccent: "Gastronomist International",
    heroDescription:
      "Gastronomist International — это глобальное кулинарное сообщество, созданное для объединения, признания и развития шеф-поваров, преподавателей, специалистов индустрии гостеприимства, новаторов и кулинарных лидеров по всему миру.",
    exploreChefs: "Наши шеф-повара",
    readPress: "Читать пресс-релизы",

    missionEyebrow: "Наша миссия",
    missionTitle:
      "Поддерживать кулинарных профессионалов через признание и связи.",
    missionDescription:
      "Наша миссия — предоставить уважаемую международную платформу, где кулинарные профессионалы могут быть замечены, отмечены и объединены. Мы верим, что талант заслуживает видимости, а профессиональное мастерство должно получать признание за пределами границ.",

    visionEyebrow: "Наше видение",
    visionTitle: "Глобальное совершенство в гастрономии.",
    visionDescription:
      "Мы видим связанную кулинарную мировую среду, где шеф-повара и специалисты индустрии гостеприимства могут сотрудничать, обмениваться знаниями и с гордостью представлять своё ремесло.",

    leadershipEyebrow: "Лидерство и представители",
    leadershipTitle:
      "Профессиональные голоса, поддерживающие мировую кулинарную сеть.",
    leadershipDescription:
      "Gastronomist International представляют кулинарные лидеры и профессионалы, которые поддерживают миссию организации в разных регионах и направлениях.",

    presenceEyebrow: "Мировое присутствие",
    presenceTitle: "Объединение профессионалов на разных континентах.",
    presenceDescription:
      "Gastronomist International создан для шеф-поваров и кулинарных профессионалов, которые хотят быть частью уважаемого, заметного и глобально связанного сообщества. Платформа поддерживает признание, редакционную видимость, профессиональную идентичность и международное сотрудничество.",

    presenceItems: [
      "Шеф-повара и исполнительные шеф-повара",
      "Кулинарные преподаватели",
      "Лидеры индустрии гостеприимства",
      "Ресторанные профессионалы",
      "Новаторы гастрономии",
      "Фуд-медиа и консультанты",
    ],

    closeModal: "Закрыть профиль",
  },
}

export default function AboutPage() {
  const [selectedLeader, setSelectedLeader] = useState<AboutLeaderMember | null>(null)
  const { language } = useLanguage()
  const copy = aboutCopy[language]
  const leaders = getLocalizedAboutLeadershipMembers(language)

  return (
    <main className="about-page">
      <section className="about-hero">
        <div className="about-hero-copy">
          <span className="about-eyebrow">{copy.heroEyebrow}</span>
          <h1>
            {copy.heroTitle} <span>{copy.heroAccent}</span>
          </h1>
          <div className="about-divider" />
          <p>{copy.heroDescription}</p>

          <div className="about-hero-links">
            <a href="/chefs">{copy.exploreChefs}</a>
            <a href="/press">{copy.readPress}</a>
          </div>
        </div>

        <div className="about-founder-visual">
          <HolographicFounder />
        </div>
      </section>

      <section className="about-grid">
        <Card className="about-card about-card-large">
          <span className="about-eyebrow">{copy.missionEyebrow}</span>
          <h2>{copy.missionTitle}</h2>
          <p>{copy.missionDescription}</p>
        </Card>

        <Card className="about-card">
          <span className="about-eyebrow">{copy.visionEyebrow}</span>
          <h2>{copy.visionTitle}</h2>
          <p>{copy.visionDescription}</p>
        </Card>
      </section>

      <section className="about-section">
        <div className="about-section-head">
          <span className="about-eyebrow">{copy.leadershipEyebrow}</span>
          <h2>{copy.leadershipTitle}</h2>
          <p>{copy.leadershipDescription}</p>
        </div>

        <div className="leader-grid">
          {leaders.map((leader) => (
            <motion.article
              key={leader.name}
              className="leader-card"
              whileHover={{ y: -8 }}
              transition={{ duration: 0.25 }}
              onClick={() => setSelectedLeader(leader)}
            >
              <div className="leader-image">
                <img src={leader.img} alt={leader.name} />
              </div>
              <div className="leader-content">
                <span>{leader.region}</span>
                <h3>{leader.name}</h3>
                <p>{leader.role}</p>
                <small>{leader.focus}</small>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="about-presence">
        <div>
          <span className="about-eyebrow">{copy.presenceEyebrow}</span>
          <h2>{copy.presenceTitle}</h2>
          <p>{copy.presenceDescription}</p>
        </div>

        <div className="presence-list">
          {copy.presenceItems.map((item) => (
            <div key={item}>{item}</div>
          ))}
        </div>
      </section>

      <AnimatePresence>
        {selectedLeader && (
          <motion.div
            className="leader-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedLeader(null)}
          >
            <motion.div
              className="leader-modal-card"
              initial={{ scale: 0.94, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedLeader(null)}
                aria-label={copy.closeModal}
              >
                ✕
              </button>
              <img src={selectedLeader.img} alt={selectedLeader.name} />
              <span>{selectedLeader.region}</span>
              <h3>{selectedLeader.name}</h3>
              <p className="role">{selectedLeader.role}</p>
              <p>{selectedLeader.blurb}</p>
              <small>{selectedLeader.focus}</small>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style jsx global>{`
        .about-page {
          width: min(1440px, calc(100% - 40px));
          margin: 0 auto;
          padding: 70px 0 40px;
          color: #f7f0df;
        }

        .about-hero {
          display: grid;
          grid-template-columns: 0.9fr 1.1fr;
          gap: 34px;
          align-items: center;
          margin-bottom: 34px;
        }

        .about-hero-copy h1,
        .about-grid h2,
        .about-section-head h2,
        .about-presence h2 {
          font-family: Georgia, "Times New Roman", serif;
          color: #fff;
          font-weight: 500;
          letter-spacing: -0.045em;
        }

        .about-hero-copy h1 {
          font-size: clamp(48px, 6vw, 92px);
          line-height: 0.98;
        }

        .about-hero-copy h1 span {
          color: #d9a331;
        }

        .about-eyebrow {
          display: block;
          margin-bottom: 16px;
          color: #d9a331;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }

        .about-divider {
          width: 210px;
          height: 1px;
          margin: 26px 0;
          background: linear-gradient(90deg, transparent, #d9a331, transparent);
          position: relative;
        }

        .about-divider::after {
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

        .about-hero-copy p,
        .about-card p,
        .about-section-head p,
        .about-presence p,
        .leader-content p,
        .leader-modal-card p {
          color: rgba(247, 240, 223, 0.76);
          line-height: 1.72;
        }

        .about-hero-copy p {
          max-width: 620px;
          font-size: 16px;
        }

        .about-hero-links {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          margin-top: 32px;
        }

        .about-hero-links a {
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

        .about-hero-links a:hover {
          border-color: rgba(244, 217, 138, 0.85);
          background: rgba(217, 163, 49, 0.12);
          transform: translateY(-2px);
        }

        .about-founder-visual {
          position: relative;
          width: min(100%, 550px);
          aspect-ratio: 1;
          min-width: 0;
          margin-inline: auto;
          background: transparent;
          border: 0;
          overflow: hidden;
        }

        .about-grid {
          display: grid;
          grid-template-columns: 1.2fr 0.8fr;
          gap: 22px;
          margin-bottom: 54px;
        }

        .about-card {
          padding: 28px;
        }

        .about-card h2,
        .about-section-head h2,
        .about-presence h2 {
          font-size: clamp(32px, 4vw, 56px);
          line-height: 1.05;
        }

        .about-section {
          margin-bottom: 58px;
        }

        .about-section-head {
          max-width: 900px;
          margin-bottom: 28px;
        }

        .leader-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        .leader-card {
          overflow: hidden;
          cursor: pointer;
        }

        .leader-image {
          height: 330px;
          overflow: hidden;
          background: rgba(255, 255, 255, 0.03);
        }

        .leader-image img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          padding: 14px;
          transition: 0.4s ease;
        }

        .leader-card:hover .leader-image img {
          transform: scale(1.05);
        }

        .leader-content {
          padding: 20px;
        }

        .leader-content span,
        .leader-modal-card span {
          display: block;
          color: #d9a331;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        .leader-content h3,
        .leader-modal-card h3 {
          color: #fff;
          margin-top: 8px;
          font-size: 20px;
        }

        .leader-content small,
        .leader-modal-card small {
          display: block;
          margin-top: 12px;
          color: #f4d98a;
        }

        .about-presence {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 26px;
          align-items: center;
          padding: 30px;
          margin-bottom: 40px;
        }

        .presence-list {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }

        .presence-list div {
          border: 1px solid rgba(217, 163, 49, 0.22);
          border-radius: 16px;
          padding: 14px 16px;
          color: rgba(247, 240, 223, 0.78);
          background: rgba(255, 255, 255, 0.03);
        }

        .leader-modal {
          position: fixed;
          inset: 0;
          z-index: 100;
          display: grid;
          place-items: center;
          padding: 20px;
          background: rgba(0, 0, 0, 0.78);
          backdrop-filter: blur(10px);
        }

        .leader-modal-card {
          position: relative;
          width: min(520px, 100%);
          max-height: 90vh;
          overflow: auto;
          border: 1px solid rgba(217, 163, 49, 0.28);
          border-radius: 26px;
          padding: 24px;
          background: #070707;
          box-shadow: 0 40px 140px rgba(0, 0, 0, 0.7);
        }

        .leader-modal-card button {
          position: absolute;
          right: 18px;
          top: 18px;
          border: 1px solid rgba(217, 163, 49, 0.25);
          border-radius: 12px;
          padding: 8px 11px;
          color: #fff;
          background: rgba(255, 255, 255, 0.04);
        }

        .leader-modal-card img {
          width: 100%;
          height: 420px;
          object-fit: contain;
          border-radius: 20px;
          margin-bottom: 18px;
          background: rgba(255, 255, 255, 0.03);
        }

        .leader-modal-card .role {
          color: #d9a331;
        }

        @media (max-width: 1180px) {
          .about-hero,
          .about-grid,
          .about-presence {
            grid-template-columns: 1fr;
          }

          .leader-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 720px) {
          .about-page {
            width: min(100% - 24px, 1440px);
            padding-top: 46px;
          }

          .leader-grid,
          .presence-list {
            grid-template-columns: 1fr;
          }

          .about-founder-visual {
            width: min(100%, 460px);
          }

          .leader-image {
            height: 300px;
          }
        }


      `}</style>
    </main>
  )
}
