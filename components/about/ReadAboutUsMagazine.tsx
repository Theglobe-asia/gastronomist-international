"use client"

import Image from "next/image"
import Link from "next/link"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from "framer-motion"
import {
  HiOutlineArrowsPointingOut,
  HiOutlineArrowsPointingIn,
  HiOutlineBookOpen,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineListBullet,
  HiOutlineMagnifyingGlassMinus,
  HiOutlineMagnifyingGlassPlus,
  HiOutlineSquares2X2,
  HiOutlineXMark,
} from "react-icons/hi2"
import {
  chapterLabels,
  chapterOrder,
  magazinePages,
  magazineUi,
  type MagazineLanguage,
  type MagazinePage,
} from "./read-about-us-content"
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react"

const LANGUAGE_STORAGE_KEY = "gastronomist-about-magazine-language"
const MEMBERSHIP_URL = "/membership-fee"
const OFFICIAL_URL = "https://www.gastronomistinternational.com"

const MotionSection = motion.section as any
const MotionDiv = motion.div as any
const MotionButton = motion.button as any
const MotionAside = motion.aside as any

function localized(value: { ru: string; en: string } | undefined, language: MagazineLanguage) {
  return value?.[language] || ""
}

function EditorialImage({ page, language, priority = false }: { page: MagazinePage; language: MagazineLanguage; priority?: boolean }) {
  if (!page.image || !page.imageAlt) return null

  return (
    <div className="ram-image-wrap">
      <Image
        src={page.image}
        alt={localized(page.imageAlt, language)}
        fill
        sizes="(max-width: 860px) 92vw, 42vw"
        priority={priority}
        className="ram-image"
      />
      <span className="ram-image-vignette" aria-hidden="true" />
    </div>
  )
}

function PageContent({
  page,
  language,
  onChapter,
  priority = false,
}: {
  page: MagazinePage
  language: MagazineLanguage
  onChapter: (chapterId: string) => void
  priority?: boolean
}) {
  const ui = magazineUi[language]
  const isCover = page.layout === "cover"
  const isBack = page.layout === "back-cover"

  if (isCover) {
    return (
      <article className="ram-page ram-cover-page" data-page-id={page.id}>
        <EditorialImage page={page} language={language} priority />
        <div className="ram-cover-overlay" />
        <div className="ram-cover-brand">
          <Image
            src="/images/Golden Gastronomist International Seal.png"
            alt={language === "ru" ? "Официальная золотая печать Gastronomist International" : "Official Gastronomist International gold seal"}
            width={126}
            height={126}
            priority
            className="ram-cover-seal"
          />
          <span>Gastronomist International</span>
        </div>
        <div className="ram-cover-copy">
          <span className="ram-kicker">{ui.edition}</span>
          <h1>{localized(page.title, language)}</h1>
          <p>{localized(page.kicker, language)}</p>
          <div className="ram-cover-rule" />
          <small>{language === "ru" ? "Международное кулинарное издание" : "International culinary publication"}</small>
        </div>
      </article>
    )
  }

  if (isBack) {
    return (
      <article className="ram-page ram-back-cover" data-page-id={page.id}>
        <div className="ram-back-halo" aria-hidden="true" />
        <Image
          src="/images/Golden Gastronomist International Seal.png"
          alt={localized(page.imageAlt, language)}
          width={330}
          height={330}
          className="ram-back-seal"
        />
        <h2>{localized(page.title, language)}</h2>
        <p>{localized(page.kicker, language)}</p>
        <div className="ram-back-actions">
          <Link href={MEMBERSHIP_URL}>{ui.join}</Link>
          <a href={OFFICIAL_URL}>{ui.website}</a>
        </div>
        <small>www.gastronomistinternational.com</small>
      </article>
    )
  }

  if (page.layout === "toc") {
    return (
      <article className="ram-page ram-toc-page" data-page-id={page.id}>
        <header className="ram-page-head">
          <span className="ram-kicker">{localized(page.kicker, language)}</span>
          <h2>{ui.contents}</h2>
          <p>{ui.tocHint}</p>
        </header>
        <div className="ram-toc-list">
          {chapterOrder.map((chapterId, index) => {
            const first = magazinePages.findIndex((item) => item.chapterId === chapterId)
            if (chapterId === "cover") return null
            return (
              <button key={chapterId} type="button" onClick={() => onChapter(chapterId)}>
                <span>{String(index).padStart(2, "0")}</span>
                <strong>{localized(chapterLabels[chapterId], language)}</strong>
                <small>{first >= 0 ? first : ""}</small>
              </button>
            )
          })}
        </div>
        <div className="ram-toc-note">{ui.dragHint}</div>
        {page.folio ? <span className="ram-folio">{page.folio}</span> : null}
      </article>
    )
  }

  const body = (
    <div className="ram-page-copy">
      <header className="ram-page-head">
        <span className="ram-kicker">{localized(page.chapter, language)}</span>
        <h2>{localized(page.title, language)}</h2>
        {page.kicker ? <p className="ram-subtitle">{localized(page.kicker, language)}</p> : null}
      </header>

      {page.paragraphs?.length ? (
        <div className="ram-paragraphs">
          {page.paragraphs.map((paragraph, index) => (
            <p key={`${page.id}-p-${index}`}>{localized(paragraph, language)}</p>
          ))}
        </div>
      ) : null}

      {page.items?.length ? (
        <div className="ram-principle-list">
          {page.items.map((item, index) => (
            <section key={`${page.id}-item-${index}`}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h3>{localized(item.title, language)}</h3>
                <p>{localized(item.body, language)}</p>
              </div>
            </section>
          ))}
        </div>
      ) : null}

      {page.quote ? <blockquote>{localized(page.quote, language)}</blockquote> : null}
    </div>
  )

  return (
    <article className={`ram-page ram-layout-${page.layout}`} data-page-id={page.id}>
      {page.layout === "photo-left" ? <EditorialImage page={page} language={language} priority={priority} /> : null}
      {page.layout === "founder" ? <EditorialImage page={page} language={language} priority={priority} /> : null}
      {body}
      {page.layout === "photo-right" ? <EditorialImage page={page} language={language} priority={priority} /> : null}
      {page.layout === "principles" && page.image ? <EditorialImage page={page} language={language} priority={priority} /> : null}
      {page.folio ? <span className="ram-folio">{page.folio}</span> : null}
    </article>
  )
}

export default function ReadAboutUsMagazine() {
  const [language, setLanguage] = useState<MagazineLanguage>("ru")
  const [currentPage, setCurrentPage] = useState(0)
  const [isMobile, setIsMobile] = useState(false)
  const [thumbnailsOpen, setThumbnailsOpen] = useState(false)
  const [continuous, setContinuous] = useState(false)
  const [introVisible, setIntroVisible] = useState(true)
  const [turning, setTurning] = useState<"next" | "prev" | null>(null)
  const [fullscreen, setFullscreen] = useState(false)
  const [zoom, setZoom] = useState(1)
  const rootRef = useRef<HTMLElement>(null)
  const dragGuard = useRef(false)
  const turnTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const reduceMotion = useReducedMotion()

  const nextDrag = useMotionValue(0)
  const prevDrag = useMotionValue(0)
  const nextDragRotation = useTransform(nextDrag, [-190, 0], [-62, 0])
  const nextDragOpacity = useTransform(nextDrag, [-8, -1, 0], [1, 0.7, 0])
  const prevDragRotation = useTransform(prevDrag, [0, 190], [0, 62])
  const prevDragOpacity = useTransform(prevDrag, [0, 1, 8], [0, 0.7, 1])

  const ui = magazineUi[language]
  const lastIndex = magazinePages.length - 1

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
      if (saved === "ru" || saved === "en") setLanguage(saved)
    } catch {}
  }, [])

  useEffect(() => {
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
    } catch {}
  }, [language])

  useEffect(() => {
    const media = window.matchMedia("(max-width: 860px)")
    const sync = () => setIsMobile(media.matches)
    sync()
    media.addEventListener("change", sync)
    return () => media.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => setIntroVisible(false), reduceMotion ? 400 : 2800)
    return () => window.clearTimeout(timer)
  }, [reduceMotion])

  useEffect(() => {
    const onFullscreenChange = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener("fullscreenchange", onFullscreenChange)
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange)
  }, [])

  const spreadStart = useMemo(() => {
    if (isMobile || currentPage === 0 || currentPage === lastIndex) return currentPage
    return currentPage % 2 === 1 ? currentPage : Math.max(1, currentPage - 1)
  }, [currentPage, isMobile, lastIndex])

  const goToPage = useCallback(
    (pageIndex: number) => {
      const bounded = Math.max(0, Math.min(lastIndex, pageIndex))
      if (isMobile || bounded === 0 || bounded === lastIndex) {
        setCurrentPage(bounded)
      } else {
        setCurrentPage(bounded % 2 === 1 ? bounded : bounded - 1)
      }
    },
    [isMobile, lastIndex]
  )

  const performTurn = useCallback(
    (direction: "next" | "prev") => {
      if (turning || continuous) return

      const target = (() => {
        if (direction === "next") {
          if (currentPage >= lastIndex) return currentPage
          if (isMobile) return currentPage + 1
          if (currentPage === 0) return 1
          if (currentPage + 2 >= lastIndex) return lastIndex
          return currentPage + 2
        }

        if (currentPage <= 0) return currentPage
        if (isMobile) return currentPage - 1
        if (currentPage === lastIndex) return Math.max(1, lastIndex - 2)
        if (currentPage <= 1) return 0
        return currentPage - 2
      })()

      if (target === currentPage) return

      if (reduceMotion) {
        setCurrentPage(target)
        return
      }

      setTurning(direction)
      if (turnTimer.current) clearTimeout(turnTimer.current)
      turnTimer.current = setTimeout(() => {
        setCurrentPage(target)
        setTimeout(() => setTurning(null), 240)
      }, 360)
    },
    [continuous, currentPage, isMobile, lastIndex, reduceMotion, turning]
  )

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target?.closest("input, textarea, select, [contenteditable=true]")) return
      if (event.key === "ArrowRight") {
        event.preventDefault()
        performTurn("next")
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault()
        performTurn("prev")
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [performTurn])

  useEffect(() => {
    return () => {
      if (turnTimer.current) clearTimeout(turnTimer.current)
    }
  }, [])

  const changeLanguage = (next: MagazineLanguage) => {
    if (next === language) return
    const chapterId = magazinePages[currentPage]?.chapterId
    setLanguage(next)
    const sameChapter = magazinePages.findIndex((page) => page.chapterId === chapterId)
    if (sameChapter >= 0) goToPage(sameChapter)
  }

  const goToChapter = (chapterId: string) => {
    const index = magazinePages.findIndex((page) => page.chapterId === chapterId)
    if (index >= 0) {
      goToPage(index)
      setThumbnailsOpen(false)
    }
  }

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) await rootRef.current?.requestFullscreen()
      else await document.exitFullscreen()
    } catch {}
  }

  const progress = Math.round((currentPage / lastIndex) * 100)
  const leftPage = magazinePages[spreadStart]
  const rightPage = !isMobile && spreadStart > 0 && spreadStart < lastIndex ? magazinePages[spreadStart + 1] : undefined
  const turnPage = turning === "next" ? rightPage || leftPage : leftPage

  const style = { "--ram-zoom": zoom } as CSSProperties

  return (
    <main className="ram-shell" ref={rootRef} style={style}>
      <AnimatePresence>
        {introVisible ? (
          <MotionSection
            className="ram-intro"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: reduceMotion ? 0 : 0.45 } }}
            aria-label={language === "ru" ? "Вступление к журналу" : "Magazine introduction"}
          >
            <MotionDiv
              className="ram-intro-seal-wrap"
              initial={reduceMotion ? false : { opacity: 0, scale: 0.86 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7 }}
            >
              <Image
                src="/images/Golden Gastronomist International Seal.png"
                alt={language === "ru" ? "Официальная золотая печать Gastronomist International" : "Official Gastronomist International gold seal"}
                width={240}
                height={240}
                priority
                className="ram-intro-seal"
              />
              <span className="ram-intro-sweep" aria-hidden="true" />
            </MotionDiv>
            <MotionDiv
              className="ram-intro-copy"
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduceMotion ? 0 : 0.45, duration: 0.6 }}
            >
              <span>Gastronomist International</span>
              <h1>{localized(magazinePages[0].title, language)}</h1>
            </MotionDiv>
            <button type="button" onClick={() => setIntroVisible(false)}>{ui.skipIntro}</button>
          </MotionSection>
        ) : null}
      </AnimatePresence>

      <section className="ram-topbar" aria-label={language === "ru" ? "Панель управления журналом" : "Magazine controls"}>
        <div className="ram-topbar-title">
          <span>{ui.edition}</span>
          <strong>{ui.title}</strong>
        </div>

        <div className="ram-control-group ram-language-switch" aria-label={ui.language}>
          <button type="button" data-active={language === "ru"} onClick={() => changeLanguage("ru")}>RU</button>
          <span aria-hidden="true">|</span>
          <button type="button" data-active={language === "en"} onClick={() => changeLanguage("en")}>EN</button>
        </div>

        <div className="ram-control-group ram-reader-controls">
          <button type="button" onClick={() => setZoom((value) => Math.max(0.82, Number((value - 0.08).toFixed(2))))} aria-label={ui.zoomOut} title={ui.zoomOut}><HiOutlineMagnifyingGlassMinus /></button>
          <span className="ram-zoom-value">{Math.round(zoom * 100)}%</span>
          <button type="button" onClick={() => setZoom((value) => Math.min(1.18, Number((value + 0.08).toFixed(2))))} aria-label={ui.zoomIn} title={ui.zoomIn}><HiOutlineMagnifyingGlassPlus /></button>
          <button type="button" onClick={() => setThumbnailsOpen(true)} aria-label={ui.thumbnails} title={ui.thumbnails}><HiOutlineSquares2X2 /></button>
          <button type="button" onClick={() => setContinuous((value) => !value)} aria-pressed={continuous} aria-label={continuous ? ui.book : ui.continuous} title={continuous ? ui.book : ui.continuous}>{continuous ? <HiOutlineBookOpen /> : <HiOutlineListBullet />}</button>
          <button type="button" onClick={toggleFullscreen} aria-label={fullscreen ? ui.exitFullscreen : ui.fullscreen} title={fullscreen ? ui.exitFullscreen : ui.fullscreen}>{fullscreen ? <HiOutlineArrowsPointingIn /> : <HiOutlineArrowsPointingOut />}</button>
        </div>
      </section>

      <div className="ram-progress" role="progressbar" aria-label={ui.progress} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
        <span style={{ width: `${progress}%` }} />
      </div>

      {continuous ? (
        <section className="ram-continuous" aria-label={ui.continuous}>
          {magazinePages.map((page, index) => (
            <div key={page.id} className="ram-continuous-page" id={`ram-continuous-${page.id}`}>
              <PageContent page={page} language={language} onChapter={goToChapter} priority={index < 2} />
            </div>
          ))}
        </section>
      ) : (
        <section className="ram-reader" aria-live="polite">
          <div className="ram-reader-meta">
            <span>{localized(chapterLabels[magazinePages[currentPage]?.chapterId] || magazinePages[currentPage]?.chapter, language)}</span>
            <span>{ui.page} {currentPage === 0 ? "—" : Math.min(currentPage, lastIndex - 1)} / {lastIndex - 1}</span>
          </div>

          <div className="ram-book-stage">
            <div className="ram-book-shadow" aria-hidden="true" />
            <div className={`ram-book ${currentPage === 0 ? "is-cover" : ""} ${currentPage === lastIndex ? "is-back" : ""}`}>
              {currentPage === 0 || currentPage === lastIndex || isMobile ? (
                <div className="ram-single-page">
                  <PageContent page={magazinePages[currentPage]} language={language} onChapter={goToChapter} priority={currentPage === 0} />
                </div>
              ) : (
                <>
                  <div className="ram-spread-page ram-left-page">
                    <PageContent page={leftPage} language={language} onChapter={goToChapter} />
                  </div>
                  <div className="ram-spine" aria-hidden="true" />
                  {rightPage ? (
                    <div className="ram-spread-page ram-right-page">
                      <PageContent page={rightPage} language={language} onChapter={goToChapter} />
                    </div>
                  ) : null}
                </>
              )}

              <MotionDiv className="ram-drag-sheet ram-drag-sheet-next" aria-hidden="true" style={{ rotateY: nextDragRotation, opacity: nextDragOpacity }} />
              <MotionDiv className="ram-drag-sheet ram-drag-sheet-prev" aria-hidden="true" style={{ rotateY: prevDragRotation, opacity: prevDragOpacity }} />

              <AnimatePresence>
                {turning && turnPage ? (
                  <MotionDiv
                    className={`ram-turn-sheet ram-turn-${turning}`}
                    initial={{ rotateY: 0 }}
                    animate={{ rotateY: turning === "next" ? -180 : 180 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.7, ease: [0.24, 0.78, 0.22, 1] }}
                    aria-hidden="true"
                  >
                    <div className="ram-turn-paper-front" />
                    <div className="ram-turn-paper-back" />
                  </MotionDiv>
                ) : null}
              </AnimatePresence>

              {currentPage > 0 ? (
                <MotionButton
                  type="button"
                  className="ram-edge ram-edge-prev"
                  drag="x"
                  dragConstraints={{ left: 0, right: 190 }}
                  dragElastic={0.04}
                  dragSnapToOrigin
                  style={{ x: prevDrag }}
                  onDragStart={() => { dragGuard.current = true }}
                  onDragEnd={(_event: unknown, info: PanInfo) => {
                    if (info.offset.x > 54 || info.velocity.x > 520) performTurn("prev")
                    prevDrag.set(0)
                    window.setTimeout(() => { dragGuard.current = false }, 80)
                  }}
                  onClick={() => { if (!dragGuard.current) performTurn("prev") }}
                  aria-label={ui.previous}
                >
                  <HiOutlineChevronLeft />
                </MotionButton>
              ) : null}

              {currentPage < lastIndex ? (
                <MotionButton
                  type="button"
                  className="ram-edge ram-edge-next"
                  drag="x"
                  dragConstraints={{ left: -190, right: 0 }}
                  dragElastic={0.04}
                  dragSnapToOrigin
                  style={{ x: nextDrag }}
                  onDragStart={() => { dragGuard.current = true }}
                  onDragEnd={(_event: unknown, info: PanInfo) => {
                    if (info.offset.x < -54 || info.velocity.x < -520) performTurn("next")
                    nextDrag.set(0)
                    window.setTimeout(() => { dragGuard.current = false }, 80)
                  }}
                  onClick={() => { if (!dragGuard.current) performTurn("next") }}
                  aria-label={ui.next}
                >
                  <HiOutlineChevronRight />
                </MotionButton>
              ) : null}
            </div>
          </div>

          <div className="ram-reader-actions">
            <button type="button" onClick={() => performTurn("prev")} disabled={currentPage <= 0}><HiOutlineChevronLeft /> {ui.previous}</button>
            {currentPage === 0 ? <button type="button" className="ram-open-button" onClick={() => performTurn("next")}>{ui.openMagazine}</button> : null}
            <button type="button" onClick={() => performTurn("next")} disabled={currentPage >= lastIndex}>{ui.next} <HiOutlineChevronRight /></button>
          </div>
        </section>
      )}

      <AnimatePresence>
        {thumbnailsOpen ? (
          <MotionAside className="ram-thumbnails" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} aria-label={ui.thumbnails}>
            <MotionDiv className="ram-thumbnails-panel" initial={{ y: 32 }} animate={{ y: 0 }} exit={{ y: 32 }}>
              <header>
                <div><span>{ui.edition}</span><h2>{ui.contents}</h2></div>
                <button type="button" onClick={() => setThumbnailsOpen(false)} aria-label={ui.closeThumbnails}><HiOutlineXMark /></button>
              </header>
              <div className="ram-thumbnail-grid">
                {magazinePages.map((page, index) => (
                  <button key={page.id} type="button" data-active={index === currentPage || (!isMobile && index === currentPage + 1)} onClick={() => { goToPage(index); setThumbnailsOpen(false) }}>
                    <span>{index === 0 ? "C" : index === lastIndex ? "BC" : String(page.folio || index).padStart(2, "0")}</span>
                    <strong>{localized(page.title, language)}</strong>
                    <small>{localized(page.chapter, language)}</small>
                  </button>
                ))}
              </div>
            </MotionDiv>
          </MotionAside>
        ) : null}
      </AnimatePresence>
    </main>
  )
}
