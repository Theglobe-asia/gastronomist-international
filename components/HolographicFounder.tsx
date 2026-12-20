"use client"

import { useEffect, useRef, useState } from "react"
import { HiOutlinePause, HiOutlinePlay } from "react-icons/hi2"
import { useLanguage } from "./LanguageProvider"
import { FOUNDER_LAND_DOTS } from "./founder-globe-dots"

const SIZE = 1254
const TAU = 2 * Math.PI
const CX = 605, CY = 449, RADIUS = 389
const radians = Math.PI / 180
const tilt = 10 * radians
const cosTilt = Math.cos(tilt), sinTilt = Math.sin(tilt)

// Use a geographic point sphere rather than spinning a flat picture. All
// coordinates are precomputed from Natural Earth land data, so the animation
// needs neither WebGL nor any additional third-party dependency.
type Point3 = readonly [number, number, number]
const land: Point3[] = []
for (let i = 0; i < FOUNDER_LAND_DOTS.length; i += 2) {
  const lon = FOUNDER_LAND_DOTS[i] * radians / 10
  const lat = FOUNDER_LAND_DOTS[i + 1] * radians / 10
  land.push([Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)])
}
const spherePoint = (lon: number, lat: number): Point3 => [
  Math.cos(lat * radians) * Math.sin(lon * radians),
  Math.sin(lat * radians),
  Math.cos(lat * radians) * Math.cos(lon * radians),
]
const graticule: Point3[][] = []
for (let lon = -180; lon < 180; lon += 20) {
  graticule.push(Array.from({ length: 61 }, (_, i) => spherePoint(lon, -90 + i * 3)))
}
for (let lat = -60; lat <= 60; lat += 20) {
  graticule.push(Array.from({ length: 121 }, (_, i) => spherePoint(-180 + i * 3, lat)))
}

/*
 * A visual exclusion path in reference-image coordinates. The original image
 * is not edited: this only prevents dynamic globe graphics and beams being
 * painted over the face, chef uniform, official patch, seated pose or stool.
 * The outline is deliberately generous to retain the original neon edge.
 */
function founderMask() {
  const path = new Path2D()
  path.moveTo(498, 100)
  path.bezierCurveTo(510, 16, 549, -2, 600, 4)
  path.bezierCurveTo(645, 3, 677, 32, 679, 90)
  path.bezierCurveTo(687, 135, 672, 176, 653, 204)
  path.lineTo(670, 221)
  path.bezierCurveTo(720, 228, 743, 249, 750, 284)
  path.bezierCurveTo(754, 319, 779, 357, 805, 396)
  path.bezierCurveTo(837, 434, 861, 467, 874, 505)
  path.bezierCurveTo(890, 525, 896, 550, 900, 564)
  path.bezierCurveTo(926, 592, 928, 644, 907, 679)
  path.bezierCurveTo(882, 716, 863, 739, 861, 755)
  path.bezierCurveTo(904, 802, 929, 876, 950, 951)
  path.lineTo(972, 1036)
  path.bezierCurveTo(986, 1075, 1060, 1108, 1080, 1130)
  path.bezierCurveTo(1094, 1156, 1075, 1173, 1040, 1174)
  path.lineTo(922, 1168)
  path.bezierCurveTo(883, 1154, 878, 1123, 872, 1087)
  path.lineTo(848, 1005)
  path.bezierCurveTo(830, 946, 799, 894, 765, 839)
  path.lineTo(735, 868)
  path.bezierCurveTo(720, 897, 743, 943, 729, 974)
  path.bezierCurveTo(711, 1004, 680, 987, 643, 966)
  path.lineTo(677, 1131)
  path.lineTo(687, 1148)
  path.lineTo(639, 1151)
  path.lineTo(610, 1027)
  path.lineTo(443, 1027)
  path.lineTo(415, 1141)
  path.lineTo(354, 1148)
  path.lineTo(425, 721)
  path.bezierCurveTo(405, 727, 379, 723, 368, 691)
  path.lineTo(358, 663)
  path.bezierCurveTo(335, 668, 323, 655, 318, 636)
  path.bezierCurveTo(293, 564, 271, 523, 274, 487)
  path.bezierCurveTo(277, 445, 301, 401, 323, 353)
  path.bezierCurveTo(339, 317, 353, 263, 397, 242)
  path.bezierCurveTo(424, 224, 471, 211, 504, 198)
  path.bezierCurveTo(499, 169, 495, 142, 498, 100)
  path.closePath()
  return path
}

function drawGlobe(
  ctx: CanvasRenderingContext2D,
  scale: number,
  time: number,
  matte: HTMLCanvasElement,
) {
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  ctx.clearRect(0, 0, SIZE, SIZE)
  ctx.save()
  ctx.beginPath()
  ctx.arc(CX, CY, RADIUS, 0, TAU)
  ctx.clip()
  // No opaque ocean or disk: the holographic points and grid are projected
  // directly onto the transparent canvas, so the actual site shows through.

  const yaw = (24 + time * 8) * radians
  const c = Math.cos(yaw), s = Math.sin(yaw)
  // Rotate the real spherical coordinates around the vertical axis, with
  // a slight polar tilt. Only the front hemisphere is projected.
  const projected: [number, number, number] = [0, 0, 0]
  function project(p: Point3) {
    const x = p[0] * c - p[2] * s
    const z = p[0] * s + p[2] * c
    const y = p[1] * cosTilt - z * sinTilt
    const depth = p[1] * sinTilt + z * cosTilt
    projected[0] = CX + x * RADIUS
    projected[1] = CY - y * RADIUS
    projected[2] = depth
    return projected
  }
  ctx.strokeStyle = "rgba(43,153,241,.26)"
  ctx.lineWidth = 1
  for (const line of graticule) {
    ctx.beginPath()
    let active = false
    for (const dot of line) {
      const [x, y, depth] = project(dot)
      if (depth > 0) {
        if (active) ctx.lineTo(x, y)
        else ctx.moveTo(x, y)
        active = true
      } else active = false
    }
    ctx.stroke()
  }

  // Batch points by brightness to keep each frame cheap even on a phone.
  const tiers = [
    new Path2D(), new Path2D(), new Path2D(), new Path2D(),
  ]
  for (const dot of land) {
    const [x, y, depth] = project(dot)
    if (depth <= .025) continue
    const bucket = Math.min(3, Math.floor(depth * 4))
    const radius = 1.35 + depth * 1.15
    tiers[bucket].moveTo(x + radius, y)
    tiers[bucket].arc(x, y, radius, 0, TAU)
  }
  const colors = ["#1671a5", "#219bd9", "#36c1fb", "#5bddff"]
  tiers.forEach((tier, index) => { ctx.fillStyle = colors[index]; ctx.fill(tier) })

  // The scan sweeps the globe without covering the original portrait.
  const scanY = CY - RADIUS + (time * 132) % (RADIUS * 2 + 100) - 50
  const scan = ctx.createLinearGradient(0, scanY - 34, 0, scanY + 8)
  scan.addColorStop(0, "rgba(22,157,255,0)")
  scan.addColorStop(.86, "rgba(36,208,255,.13)")
  scan.addColorStop(1, "rgba(146,238,255,.55)")
  ctx.fillStyle = scan
  ctx.fillRect(CX - RADIUS, scanY - 34, RADIUS * 2, 42)
  ctx.restore()

  // Reuse a pre-rendered alpha matte instead of blurring the silhouette
  // on every frame. The original rim and founder artwork remain untouched.
  ctx.globalCompositeOperation = "destination-in"
  ctx.drawImage(matte, 0, 0, SIZE, SIZE)
  ctx.globalCompositeOperation = "source-over"
}

function prepareMatte(ctx: CanvasRenderingContext2D, scale: number, mask: Path2D) {
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  ctx.clearRect(0, 0, SIZE, SIZE)
  const fade = ctx.createRadialGradient(CX, CY, RADIUS * .85, CX, CY, RADIUS)
  fade.addColorStop(0, "rgba(0,0,0,1)")
  fade.addColorStop(.62, "rgba(0,0,0,.9)")
  fade.addColorStop(1, "rgba(0,0,0,0)")
  ctx.fillStyle = fade
  ctx.fillRect(0, 0, SIZE, SIZE)
  ctx.globalCompositeOperation = "destination-out"
  ctx.fillStyle = "#000"
  ctx.strokeStyle = "#000"
  ctx.lineJoin = "round"
  ctx.filter = "blur(6px)"
  ctx.lineWidth = 17
  ctx.stroke(mask)
  ctx.filter = "none"
  ctx.fill(mask)
  ctx.globalCompositeOperation = "source-over"
}

function drawProjection(
  ctx: CanvasRenderingContext2D,
  scale: number,
  time: number,
  protectedArea: Path2D,
) {
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  ctx.save()
  ctx.clip(protectedArea, "evenodd")
  const pulse = .5 + .5 * Math.sin(time * 2.2)
  ctx.globalCompositeOperation = "lighter"

  // Rotating ring segments and glints surrounding the globe.
  for (let i = 0; i < 3; i++) {
    const radius = 418 + i * 13
    const rotation = time * (.18 + .045 * i) * (i === 1 ? -1 : 1) + .9 * i
    for (let j = 0; j < 5; j++) {
      const start = rotation + j * TAU / 5
      ctx.beginPath()
      ctx.arc(CX, CY, radius, start, start + .22 + i * .12)
      ctx.strokeStyle = "rgba(57,190,255," + (.55 - i * .11) + ")"
      ctx.lineWidth = 2.4 - i * .35
      ctx.stroke()
      const x = CX + Math.cos(start) * radius, y = CY + Math.sin(start) * radius
      ctx.beginPath()
      ctx.arc(x, y, 3.8 - i * .5, 0, TAU)
      ctx.fillStyle = "rgba(137,238,255,.86)"
      ctx.fill()
      const aura = ctx.createRadialGradient(x, y, 0, x, y, 17)
      aura.addColorStop(0, "rgba(48,209,255,.55)")
      aura.addColorStop(1, "rgba(28,111,255,0)")
      ctx.fillStyle = aura
      ctx.fillRect(x - 17, y - 17, 34, 34)
    }
  }

  // Projection rays and rising particles stay behind the founder.
  for (let i = 0; i < 27; i++) {
    const f = i / 26
    const x0 = 347 + f * 566
    const x1 = 162 + f * 928
    const top = 545 + (i % 7) * 42
    const strength = .08 + .13 * (.5 + .5 * Math.sin(time * 2.8 + i * .72))
    const beam = ctx.createLinearGradient(x0, 1121, x1, top)
    beam.addColorStop(0, "rgba(42,197,255," + strength + ")")
    beam.addColorStop(.52, "rgba(34,166,255," + strength * .55 + ")")
    beam.addColorStop(1, "rgba(22,123,255,0)")
    ctx.strokeStyle = beam
    ctx.lineWidth = i % 5 === 0 ? 2.3 : 1
    ctx.beginPath()
    ctx.moveTo(x0, 1120)
    ctx.lineTo(x1, top)
    ctx.stroke()
    const progress = (time * (.21 + (i % 3) * .045) + i * .61803) % 1
    const px = x0 + (x1 - x0) * progress, py = 1120 + (top - 1120) * progress
    ctx.fillStyle = "rgba(94,221,255," + Math.sin(progress * Math.PI) * .9 + ")"
    ctx.fillRect(px, py, 2.5, 5 + (i % 3) * 2)
  }

  // Real ellipse paths aligned with the existing projection platform.
  for (let i = 0; i < 5; i++) {
    const rx = 425 - i * 55, ry = 54 - i * 7
    const angle = time * (.5 + i * .07) * (i % 2 === 0 ? 1 : -1) + i
    ctx.strokeStyle = "rgba(83,220,255," + (.35 + pulse * .32) + ")"
    ctx.lineWidth = 2.6
    ctx.beginPath()
    ctx.ellipse(634, 1139, rx, ry, 0, angle, angle + 1.25)
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(634, 1139, rx, ry, 0, angle + Math.PI, angle + Math.PI + .4)
    ctx.stroke()
  }
  const py = 1135
  ctx.save()
  ctx.translate(634, py)
  ctx.scale(1, .16)
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 255)
  glow.addColorStop(0, "rgba(123,238,255," + (.31 + .25 * pulse) + ")")
  glow.addColorStop(.33, "rgba(26,165,255,.19)")
  glow.addColorStop(1, "rgba(18,97,255,0)")
  ctx.fillStyle = glow
  ctx.fillRect(-255, -255, 510, 510)
  ctx.restore()
  ctx.restore()
}

export default function HolographicFounder() {
  const rootRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const controlsRef = useRef<((paused: boolean) => void) | null>(null)
  const [ready, setReady] = useState(false)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(false)
  const { language } = useLanguage()
  const ru = language === "ru"

  useEffect(() => {
    const root = rootRef.current, canvas = canvasRef.current, image = imageRef.current
    if (!root || !canvas || !image) return
    const ctx = canvas.getContext("2d", { alpha: true })
    const globe = document.createElement("canvas")
    const globeCtx = globe.getContext("2d", { alpha: true })
    const matte = document.createElement("canvas")
    const matteCtx = matte.getContext("2d", { alpha: true })
    // The original artwork remains visible on browsers lacking Canvas or Path2D.
    if (!ctx || !globeCtx || !matteCtx || typeof Path2D === "undefined") return
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReduced(media.matches)
    const silhouette = founderMask()
    const protectedArea = new Path2D()
    protectedArea.rect(0, 0, SIZE, SIZE)
    protectedArea.addPath(silhouette)
    let elapsed = 0, last = 0, frame = 0, scale = 1
    // Keep the transparent static image visible until the live alpha mask
    // and original artwork are both loaded. Never show an unmasked image.
    const liveMask = new Image()
    let sourceLoaded = image.complete && image.naturalWidth > 0
    let maskLoaded = false, loaded = false
    let stopped = false, visible = true
    let disposed = false
    let observer: IntersectionObserver | undefined
    let resizeObserver: ResizeObserver | undefined

    function render() {
      if (disposed || !loaded || !ctx || !globeCtx) return
      drawGlobe(globeCtx, scale, elapsed, matte)
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas!.width, canvas!.height)
      ctx.drawImage(globe, 0, 0)
      drawProjection(ctx, scale, elapsed, protectedArea)
    }
    const moving = () => !disposed && loaded && visible && !stopped && !media.matches && !document.hidden
    function tick(now: number) {
      frame = 0
      if (!moving()) { last = 0; return }
      if (!last) last = now
      if (now - last >= 40) {
        elapsed += Math.min(now - last, 100) / 1000
        last = now
        render()
      }
      frame = requestAnimationFrame(tick)
    }
    function sync() {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      last = 0
      render()
      if (moving()) frame = requestAnimationFrame(tick)
    }
    function resize() {
      const width = root!.getBoundingClientRect().width
      if (width < 1) return
      const resolution = Math.max(1, Math.round(width * Math.min(window.devicePixelRatio || 1, 1.5)))
      if (canvas!.width !== resolution || canvas!.height !== resolution) {
        canvas!.width = canvas!.height = resolution
        globe.width = globe.height = resolution
        matte.width = matte.height = resolution
        prepareMatte(matteCtx!, resolution / SIZE, silhouette)
      }
      scale = resolution / SIZE
      render()
    }
    function activate() {
      if (disposed || loaded || !sourceLoaded || !maskLoaded) return
      loaded = true
      resize()
      setReady(true)
      sync()
    }
    function onLoad() {
      sourceLoaded = true
      activate()
    }
    function onMaskLoad() {
      maskLoaded = true
      activate()
    }
    const onMotion = () => { setReduced(media.matches); sync() }
    const onVisibility = () => sync()
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(resize)
      resizeObserver.observe(root)
    } else window.addEventListener("resize", resize)
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        sync()
      })
      observer.observe(root)
    }
    if (typeof media.addEventListener === "function") media.addEventListener("change", onMotion)
    else media.addListener(onMotion)
    document.addEventListener("visibilitychange", onVisibility)
    image.addEventListener("load", onLoad)
    liveMask.addEventListener("load", onMaskLoad)
    liveMask.src = "/images/founder-hologram-live-mask.webp"
    if (liveMask.complete && liveMask.naturalWidth > 0) onMaskLoad()
    controlsRef.current = value => { stopped = value; sync() }
    resize()
    if (sourceLoaded) activate()
    return () => {
      disposed = true
      if (frame) cancelAnimationFrame(frame)
      observer?.disconnect()
      resizeObserver?.disconnect()
      window.removeEventListener("resize", resize)
      if (typeof media.removeEventListener === "function") media.removeEventListener("change", onMotion)
      else media.removeListener(onMotion)
      document.removeEventListener("visibilitychange", onVisibility)
      image.removeEventListener("load", onLoad)
      liveMask.removeEventListener("load", onMaskLoad)
      controlsRef.current = null
    }
  }, [])

  const toggle = () => {
    const next = !paused
    setPaused(next)
    controlsRef.current?.(next)
  }

  return (
    <div ref={rootRef} className="founder-hologram" data-ready={ready}>
      <img
        ref={imageRef}
        className="founder-art"
        src="/images/founder-hologram.webp"
        alt={ru ? "Голограмма основателя Gastronomist International" : "Gastronomist International founder hologram"}
        width={1254}
        height={1254}
        fetchPriority="high"
        decoding="async"
      />
      <canvas ref={canvasRef} className="founder-effects" aria-hidden="true" />
      {ready && !reduced && (
        <button
          type="button"
          className="founder-motion-control"
          aria-label={paused ? (ru ? "Возобновить анимацию" : "Resume hologram animation") : (ru ? "Приостановить анимацию" : "Pause hologram animation")}
          title={paused ? (ru ? "Возобновить" : "Resume") : (ru ? "Пауза" : "Pause")}
          onClick={toggle}
        >
          {paused ? <HiOutlinePlay /> : <HiOutlinePause />}
        </button>
      )}
      <style jsx>{`
        .founder-hologram {
          position: absolute; inset: 0; isolation: isolate; background: transparent;
        }
        .founder-art, .founder-effects {
          position: absolute; inset: 0; display: block; width: 100%; height: 100%;
          object-fit: contain; pointer-events: none;
        }
        .founder-art {
          /* Real lossless alpha matte; the source artwork is not altered. */
          -webkit-mask-image: url("/images/founder-hologram-mask.webp");
          mask-image: url("/images/founder-hologram-mask.webp");
          -webkit-mask-size: 100% 100%;
          mask-size: 100% 100%;
          -webkit-mask-repeat: no-repeat;
          mask-repeat: no-repeat;
          mask-mode: alpha;
        }
        .founder-hologram[data-ready=true] .founder-art {
          -webkit-mask-image: url("/images/founder-hologram-live-mask.webp");
          mask-image: url("/images/founder-hologram-live-mask.webp");
        }
        .founder-effects { opacity: 0; }
        .founder-hologram[data-ready=true] .founder-effects { opacity: 1; }
        .founder-motion-control {
          position: absolute; bottom: 9px; right: 9px; width: 33px; height: 33px;
          display: grid; place-items: center; border-radius: 8px; cursor: pointer;
          background: #0c1722; border: 1px solid #344b60; color: #a9dbff;
        }
        .founder-motion-control:hover, .founder-motion-control:focus-visible {
          color: #def5ff; border-color: #65c4ff;
        }
        @media (prefers-reduced-motion: reduce) {
          .founder-motion-control { display: none; }
        }
      `}</style>
    </div>
  )
}
