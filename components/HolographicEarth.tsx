"use client"

import { useEffect, useRef, useState } from "react"
import { geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from "d3-geo"
import { feature } from "topojson-client"
import type { FeatureCollection, Geometry } from "geojson"
import type { GeometryCollection, Topology } from "topojson-specification"
import atlas from "world-atlas/countries-110m.json"
import { HiOutlinePause, HiOutlinePlay } from "react-icons/hi2"
import { CITIES, FLIGHT_ROUTES, HUB, MEMBER_PULSE_LOCATIONS } from "./earth-network-data"
import { useLanguage } from "./LanguageProvider"

type Point = [number, number]
const countries = feature(atlas as unknown as Topology, atlas.objects.countries as unknown as GeometryCollection) as FeatureCollection<Geometry>
const graticule = geoGraticule10()
const cityMap = new Map(CITIES.map(city => [city.name, city.coordinates as Point]))
const flights = FLIGHT_ROUTES.flatMap(route => {
  const from = cityMap.get(route.from), to = cityMap.get(route.to)
  if (!from || !to) return []
  const interpolate = geoInterpolate(from, to)
  return [{ ...route, interpolate, line: { type: "LineString" as const, coordinates: Array.from({ length: 33 }, (_, index) => interpolate(index / 32)) } }]
})

function planeFallback(ctx: CanvasRenderingContext2D) {
  // A small top-down jet silhouette if the site's existing aircraft asset is unavailable.
  const metal = ctx.createLinearGradient(-9, 0, 9, 0)
  metal.addColorStop(0, "#5e89a5"); metal.addColorStop(.48, "#fff"); metal.addColorStop(1, "#6ca5c7")
  ctx.fillStyle = metal
  ctx.beginPath()
  ctx.moveTo(0, -15); ctx.quadraticCurveTo(3, -14, 3, -5)
  ctx.lineTo(12, 5); ctx.lineTo(12, 8); ctx.lineTo(3, 4)
  ctx.lineTo(2, 11); ctx.lineTo(6, 15); ctx.lineTo(6, 17); ctx.lineTo(0, 15)
  ctx.lineTo(-6, 17); ctx.lineTo(-6, 15); ctx.lineTo(-2, 11)
  ctx.lineTo(-3, 4); ctx.lineTo(-12, 8); ctx.lineTo(-12, 5); ctx.lineTo(-3, -5)
  ctx.quadraticCurveTo(-3, -14, 0, -15); ctx.closePath(); ctx.fill()
  ctx.fillStyle = "#d8f4ff"; ctx.fillRect(-6, 1, 2, 5); ctx.fillRect(4, 1, 2, 5)
}

export default function HolographicEarth() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const elapsedRef = useRef(0)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(false)
  const { language } = useLanguage()
  const ru = language === "ru"

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReduced(media.matches)
    sync()
    media.addEventListener("change", sync)
    return () => media.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current, stage = stageRef.current
    if (!canvas || !stage) return
    const ctx = canvas.getContext("2d", { alpha: true })
    if (!ctx) return
    const projection = geoOrthographic().clipAngle(90).precision(0.7)
    const path = geoPath(projection, ctx)
    const aircraft = new Image()
    aircraft.src = "/images/real-airplane.png"
    let width = 0, height = 0, dpr = 1, frame = 0, previous = 0, visible = true, disposed = false

    function render() {
      if (!ctx || !width || !height) return
      const time = elapsedRef.current
      const cx = width / 2, cy = height / 2
      const radius = Math.min(width * .325, height * .345)
      const center: Point = [24 + time * 5, 18]
      projection.translate([cx, cy]).scale(radius).rotate([-center[0], -center[1], 0])
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      // Holographic projection rings. The canvas remains transparent outside the artwork.
      const ringY = radius * 1.18
      for (const sign of [-1, 1]) {
        const y = cy + ringY * sign
        for (let i = 0; i < 4; i++) {
          ctx.beginPath(); ctx.ellipse(cx, y, radius * (1.14 - i * .17), radius * (.16 - i * .023), 0, 0, Math.PI * 2)
          ctx.strokeStyle = i === 0 ? "rgba(76,196,255,.63)" : "rgba(81,181,234,.20)"
          ctx.lineWidth = i === 0 ? 1.25 : .7; ctx.stroke()
        }
        for (let i = 0; i < 40; i++) {
          const a = i * Math.PI / 20 + time * .16 * sign
          ctx.beginPath(); ctx.ellipse(cx, y, radius * 1.22, radius * .19, 0, a, a + .045)
          ctx.strokeStyle = i % 5 === 0 ? "#e6c17b" : "rgba(95,202,255,.45)"; ctx.lineWidth = 1.5; ctx.stroke()
        }
        const light = ctx.createRadialGradient(cx, y, 0, cx, y, radius * .3)
        light.addColorStop(0, "rgba(211,249,255,.72)"); light.addColorStop(.25, "rgba(42,179,255,.23)"); light.addColorStop(1, "rgba(0,131,255,0)")
        ctx.save(); ctx.translate(cx, y); ctx.scale(1,.25); ctx.translate(-cx,-y); ctx.fillStyle = light; ctx.fillRect(cx-radius*.3, y-radius*.3,radius*.6,radius*.6); ctx.restore()
      }
      const glow = ctx.createRadialGradient(cx,cy,radius*.87,cx,cy,radius*1.15)
      glow.addColorStop(0,"rgba(31,145,251,0)"); glow.addColorStop(.46,"rgba(52,174,255,.22)"); glow.addColorStop(1,"rgba(28,132,246,0)")
      ctx.fillStyle=glow; ctx.beginPath(); ctx.arc(cx,cy,radius*1.15,0,Math.PI*2); ctx.fill()
      const ocean = ctx.createRadialGradient(cx-radius*.35,cy-radius*.4,radius*.08,cx,cy,radius)
      ocean.addColorStop(0,"rgba(33,123,183,.29)"); ocean.addColorStop(.66,"rgba(13,62,112,.28)"); ocean.addColorStop(1,"rgba(55,173,244,.29)")
      ctx.beginPath(); path({type:"Sphere"}); ctx.fillStyle=ocean; ctx.fill(); ctx.strokeStyle="rgba(147,226,255,.85)"; ctx.lineWidth=1.25; ctx.stroke()
      ctx.beginPath(); path(graticule); ctx.strokeStyle="rgba(92,190,242,.20)"; ctx.lineWidth=.55; ctx.stroke()
      const terrain = ctx.createLinearGradient(cx-radius,cy-radius,cx+radius,cy+radius)
      terrain.addColorStop(0,"#d7f5ff"); terrain.addColorStop(.47,"#70d4f9"); terrain.addColorStop(1,"#187cae")
      ctx.beginPath(); path(countries); ctx.fillStyle=terrain; ctx.fill(); ctx.strokeStyle="rgba(16,75,120,.72)"; ctx.lineWidth=.45; ctx.stroke()
      // The grid over the land creates the hologram's scan-line texture.
      ctx.beginPath(); path(graticule); ctx.strokeStyle="rgba(227,251,255,.16)"; ctx.stroke()
      for (const route of flights) {
        ctx.beginPath(); path(route.line); ctx.lineWidth=.8; ctx.strokeStyle="rgba(244,207,128,.48)"; ctx.stroke()
      }
      const isVisible = (position: Point) => geoDistance(center, position) < Math.PI / 2 - .018
      MEMBER_PULSE_LOCATIONS.forEach((member,index) => {
        const position = member.coordinates as Point
        if (!isVisible(position)) return
        const point = projection(position)
        if (!point) return
        const wave = (time * .48 + index * .13) % 1
        ctx.beginPath(); ctx.arc(point[0],point[1],2+wave*7,0,Math.PI*2)
        ctx.strokeStyle=`rgba(250,210,125,${.7*(1-wave)})`; ctx.lineWidth=.9; ctx.stroke()
        ctx.beginPath(); ctx.arc(point[0],point[1],2,0,Math.PI*2); ctx.fillStyle="#fff0bc"; ctx.fill()
      })
      if (isVisible(HUB.coordinates as Point)) {
        const hub = projection(HUB.coordinates as Point)!
        ctx.beginPath(); ctx.arc(hub[0],hub[1],5,0,Math.PI*2); ctx.strokeStyle="#f9d486"; ctx.stroke()
      }
      for (const route of flights) {
        const progress = (time / route.duration + route.offset) % 1
        const position = route.interpolate(progress) as Point
        if (!isVisible(position)) continue
        const point = projection(position), next = projection(route.interpolate(Math.min(1, progress + .005)) as Point)
        if (!point || !next) continue
        const angle = Math.atan2(next[1]-point[1],next[0]-point[0]) + Math.PI/2
        ctx.save(); ctx.translate(point[0],point[1]); ctx.rotate(angle)
        ctx.scale(radius / 215, radius / 215)
        const trail = ctx.createLinearGradient(0,10,0,32)
        trail.addColorStop(0,"rgba(255,220,148,.95)"); trail.addColorStop(1,"rgba(255,220,148,0)")
        ctx.strokeStyle=trail; ctx.lineWidth=1.7; ctx.beginPath(); ctx.moveTo(0,10); ctx.lineTo(0,32); ctx.stroke()
        if (aircraft.complete && aircraft.naturalWidth > 0) {
          const w = 30 * aircraft.naturalWidth / aircraft.naturalHeight
          ctx.drawImage(aircraft,-w/2,-15,w,30)
        } else planeFallback(ctx)
        ctx.restore()
      }
    }
    const moving = () => visible && !document.hidden && !paused && !reduced && !disposed
    function tick(now: number) {
      frame = 0
      if (!moving()) {previous=0; return}
      if (!previous) previous=now
      if (now-previous >= 33) {
        elapsedRef.current += Math.min(now-previous,100)/1000
        previous=now
        render()
      }
      frame=requestAnimationFrame(tick)
    }
    function syncAnimation() {
      if (frame) cancelAnimationFrame(frame)
      frame=0; previous=0
      render()
      if (moving()) frame=requestAnimationFrame(tick)
    }
    function resize() {
      if (!canvas || !stage) return
      const rect=stage.getBoundingClientRect()
      width=Math.max(1,rect.width); height=Math.max(1,rect.height)
      dpr=Math.min(window.devicePixelRatio || 1,1.65)
      canvas.width=Math.round(width*dpr); canvas.height=Math.round(height*dpr)
      render()
    }
    const observer=new ResizeObserver(resize)
    observer.observe(stage)
    const intersection=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting; syncAnimation()}, {threshold:0})
    intersection.observe(stage)
    document.addEventListener("visibilitychange",syncAnimation)
    aircraft.onload=render
    resize(); syncAnimation()
    return () => {disposed=true; cancelAnimationFrame(frame); observer.disconnect(); intersection.disconnect(); document.removeEventListener("visibilitychange",syncAnimation); aircraft.onload=null}
  }, [paused,reduced])

  return (
    <div className="gi-hologram" ref={stageRef}>
      <canvas ref={canvasRef} aria-label={ru ? "Анимированная Земля с маршрутами и присутствием участников" : "Animated Earth showing illustrative flight routes and member presence"} role="img" />
      <div className="gi-hologram-caption"><span />{ru ? "Глобальная сеть" : "Global network"}</div>
      <div className="gi-hologram-controls">
        <span>{ru ? "Иллюстративные маршруты" : "Illustrative routes"}</span>
        <button type="button" disabled={reduced} aria-label={paused ? (ru ? "Возобновить анимацию" : "Resume animation") : (ru ? "Приостановить анимацию" : "Pause animation")} onClick={() => setPaused(value => !value)}>{paused || reduced ? <HiOutlinePlay /> : <HiOutlinePause />}</button>
      </div>
    </div>
  )
}
