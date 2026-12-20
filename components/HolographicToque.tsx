"use client"

import { useEffect, useRef, useState } from "react"
import { HiOutlinePause, HiOutlinePlay } from "react-icons/hi2"
import * as THREE from "three"
import { useLanguage } from "./LanguageProvider"

const TAU = Math.PI * 2

// A fitted band below a softly pleated, billowing toque crown.
// The profile is modeled in three dimensions, not an image on a spinning plane.
const crownProfile = new THREE.CatmullRomCurve3([
  new THREE.Vector3(.91, 1.76, 0),
  new THREE.Vector3(1.24, 1.88, 0),
  new THREE.Vector3(1.55, 2.13, 0),
  new THREE.Vector3(1.66, 2.43, 0),
  new THREE.Vector3(1.47, 2.79, 0),
  new THREE.Vector3(1.18, 3.10, 0),
  new THREE.Vector3(.72, 3.32, 0),
  new THREE.Vector3(.31, 3.39, 0),
  new THREE.Vector3(.005, 3.40, 0),
], false, "centripetal")

function surface(
  segments: number,
  rows: number,
  sample: (angle: number, t: number) => [number, number, number]
) {
  const positions: number[] = [], uv: number[] = [], indices: number[] = []
  for (let row = 0; row <= rows; row++) {
    const t = row / rows
    for (let col = 0; col <= segments; col++) {
      const u = col / segments
      positions.push(...sample(u * TAU, t))
      uv.push(u, t)
      if (row < rows && col < segments) {
        const a = row * (segments + 1) + col
        const b = a + 1, d = a + segments + 1, c = d + 1
        indices.push(a, b, d, b, c, d)
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

const hatVertex = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vHeight;
  uniform float expand;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec3 p = position + normal * expand;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vView = -mv.xyz;
    vHeight = position.y;
    gl_Position = projectionMatrix * mv;
  }
`

const hatFragment = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vHeight;
  uniform float time;
  uniform float band;
  uniform float aura;

  float grid(vec2 p) {
    vec2 a = abs(fract(p - .5) - .5);
    vec2 aa = max(fwidth(p), vec2(.0001));
    vec2 l = 1.0 - smoothstep(vec2(0.0), aa * 1.05, a);
    return max(l.x, l.y);
  }

  void main(){
    vec3 n = normalize(vNormal);
    vec3 view = normalize(vView);
    float fresnel = pow(1.0 - abs(dot(n, view)), 2.8);
    if(aura > .5) {
      gl_FragColor = vec4(.08, .49, 1.0, fresnel*.16);
      return;
    }
    float light = .28 + .72*max(dot(n,normalize(vec3(-.58,.7,.85))),0.0);
    float pleat = pow(.5+.5*cos(vUv.x*56.5487+.32*sin(vUv.y*3.14159)),8.0);
    pleat *= 1.0-band;
    float wire = grid(vUv * mix(vec2(112.0,68.0),vec2(100.0,29.0),band));
    vec2 cell = abs(fract(vUv * mix(vec2(112.0,68.0),vec2(100.0,29.0),band)-.5)-.5);
    float dotlight = (1.0-smoothstep(.07,.26,length(cell))) * .72;
    float scanY = .89 + mod(time*.56,2.63);
    float scan = exp(-pow((vHeight-scanY)*16.0,2.0));
    float stripes = .91 + .09*sin(vHeight*155.0-time*4.0);
    vec3 color = vec3(.022,.105,.31) * light;
    color += vec3(.035,.26,.69) * (light*.65+fresnel*.45);
    color += vec3(.20,.68,1.0) * wire * (.25+light*.36);
    color += vec3(.32,.72,1.0) * dotlight * .37;
    color += vec3(.24,.66,1.0) * pleat * .44;
    color += vec3(.53,.86,1.0) * fresnel * .88;
    color += vec3(.19,.70,1.0) * scan * .72;
    float opacity=clamp(.52+light*.16+wire*.15+fresnel*.29+scan*.16,0.0,.99);
    gl_FragColor = vec4(clamp(color*stripes,0.0,1.0),opacity);
  }
`

function hatMaterial(band = false, aura = false) {
  const material = new THREE.ShaderMaterial({
    vertexShader: hatVertex,
    fragmentShader: hatFragment,
    uniforms: {
      time: { value: 0 },
      band: { value: band ? 1 : 0 },
      aura: { value: aura ? 1 : 0 },
      expand: { value: aura ? .045 : 0 },
    },
    transparent: true,
    depthWrite: !aura,
    side: aura ? THREE.BackSide : THREE.FrontSide,
    blending: aura ? THREE.AdditiveBlending : THREE.NormalBlending,
    toneMapped: false,
  })
  // Three r160 supports derivatives in WebGL 1; newer type definitions omit the flag.
  Object.assign(material.extensions, { derivatives: true })
  return material
}

// Static, transparent fallback for browsers where WebGL cannot initialize.
function drawFallback(canvas: HTMLCanvasElement, width: number, height: number, dpr: number) {
  canvas.width=Math.round(width*dpr); canvas.height=Math.round(height*dpr)
  const ctx=canvas.getContext("2d")
  if(!ctx)return
  ctx.setTransform(dpr,0,0,dpr,0,0)
  ctx.clearRect(0,0,width,height)
  const size=Math.min(width,height)*.96
  ctx.save(); ctx.translate((width-size)/2,(height-size)/2); ctx.scale(size/400,size/400)
  const ring=(x:number,y:number,rx:number,ry:number,color:string,line:number)=>{
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.strokeStyle=color;ctx.lineWidth=line;ctx.stroke()
  }
  const halo=ctx.createRadialGradient(200,335,0,200,335,115)
  halo.addColorStop(0,"rgba(45,192,255,.52)");halo.addColorStop(1,"rgba(5,98,255,0)")
  ctx.save();ctx.translate(0,335);ctx.scale(1,.22);ctx.translate(0,-335);ctx.fillStyle=halo;ctx.fillRect(80,215,240,240);ctx.restore()
  // Discrete luminous rays, not a filled background.
  for(let i=0;i<25;i++){
    const x=90+i*9.15
    const glow=ctx.createLinearGradient(0,335,0,255)
    glow.addColorStop(0,"rgba(65,205,255,.60)");glow.addColorStop(1,"rgba(65,205,255,0)")
    ctx.strokeStyle=glow;ctx.lineWidth=i%5===0?1.8:.65
    ctx.beginPath();ctx.moveTo(150+i*4.2,335);ctx.lineTo(x,248);ctx.stroke()
  }
  const crown=new Path2D()
  crown.moveTo(110,202);crown.bezierCurveTo(68,191,34,165,44,125)
  crown.bezierCurveTo(45,93,68,83,78,64);crown.bezierCurveTo(94,35,125,38,143,29)
  crown.bezierCurveTo(166,14,196,23,213,17);crown.bezierCurveTo(240,13,257,32,274,32)
  crown.bezierCurveTo(317,29,323,62,348,80);crown.bezierCurveTo(377,104,363,153,345,170)
  crown.bezierCurveTo(325,190,303,198,290,202);crown.closePath()
  const band=new Path2D()
  band.moveTo(110,201);band.bezierCurveTo(110,180,290,180,290,201)
  band.lineTo(290,259);band.bezierCurveTo(290,286,110,286,110,259);band.closePath()
  const blue=ctx.createLinearGradient(30,20,370,240)
  blue.addColorStop(0,"#2499e9");blue.addColorStop(.35,"#082f69");blue.addColorStop(.7,"#174e97");blue.addColorStop(1,"#6bdcff")
  for(const shape of [crown,band]){
    ctx.save();ctx.clip(shape);ctx.fillStyle=blue;ctx.fillRect(30,12,345,275)
    ctx.strokeStyle="rgba(151,222,255,.28)";ctx.lineWidth=.5
    for(let x=30;x<380;x+=5){ctx.beginPath();ctx.moveTo(x,10);ctx.lineTo(x,280);ctx.stroke()}
    for(let y=12;y<282;y+=5){ctx.beginPath();ctx.moveTo(30,y);ctx.lineTo(380,y);ctx.stroke()}
    ctx.restore()
    ctx.shadowColor="#308efb";ctx.shadowBlur=13;ctx.strokeStyle="#a8e8ff";ctx.lineWidth=1.6;ctx.stroke(shape);ctx.shadowBlur=0
  }
  ctx.save();ctx.clip(crown)
  ctx.strokeStyle="rgba(177,231,255,.86)";ctx.shadowBlur=6;ctx.shadowColor="#37acff";ctx.lineWidth=1.45
  for(let i=0;i<8;i++){
    const x=111+i*25.4,top=56+i*39
    ctx.beginPath();ctx.moveTo(x,202);ctx.bezierCurveTo(x-32+9*i,143,top+18,80,top,21);ctx.stroke()
  }
  ctx.restore()
  ring(200,261,90,19,"#6bceff",1.3)
  const metal=ctx.createLinearGradient(0,335,0,367)
  metal.addColorStop(0,"#3474a1");metal.addColorStop(.4,"#102d54");metal.addColorStop(1,"#071526")
  ctx.beginPath();ctx.ellipse(200,350,132,24,0,0,TAU);ctx.fillStyle=metal;ctx.fill()
  ctx.fillStyle="#0a2849";ctx.beginPath();ctx.ellipse(200,335,132,24,0,0,TAU);ctx.fill()
  for(let i=0;i<5;i++)ring(200,335,128-i*20,23-i*3.6,i===0?"#b5ecff":"#399eee",i===0?2:1)
  ctx.restore()
}

export default function HolographicToque() {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fallbackRef = useRef<HTMLCanvasElement>(null)
  const controlsRef = useRef<((paused: boolean) => void) | null>(null)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [available, setAvailable] = useState(false)
  const { language } = useLanguage()
  const ru = language === "ru"

  useEffect(() => {
    const root = rootRef.current, canvas = canvasRef.current, fallback = fallbackRef.current
    if (!root || !canvas || !fallback) return
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReduced(media.matches)
    let paused = false, disposed = false, visible = true, lost = false
    let elapsed = 0, last = 0, raf = 0
    let renderer: THREE.WebGLRenderer | null = null
    let scene: THREE.Scene | null = null
    let camera: THREE.PerspectiveCamera | null = null
    let resizeObserver: ResizeObserver | null = null
    let visibilityObserver: IntersectionObserver | null = null
    const resizeFallback = () => {
      const {width,height}=root.getBoundingClientRect()
      if(width>0 && height>0)drawFallback(fallback,width,height,Math.min(window.devicePixelRatio||1,1.5))
    }
    resizeFallback()

    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha:true, antialias:true, powerPreference:"low-power" })
    } catch {
      // The fallback remains fully transparent and visible.
      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver(resizeFallback); resizeObserver.observe(root)
      } else window.addEventListener("resize", resizeFallback)
      return () => { resizeObserver?.disconnect(); window.removeEventListener("resize",resizeFallback) }
    }
    renderer.setClearColor(0x000000, 0)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    scene = new THREE.Scene()
    camera = new THREE.PerspectiveCamera(35, 1, .1, 30)
    camera.position.set(0, 1.69, 7.08)
    camera.lookAt(0, 1.67, 0)
    scene.add(new THREE.AmbientLight(0x90b8ff,1.7))
    const key = new THREE.DirectionalLight(0xb6e7ff,3.1);key.position.set(-3,4,4);scene.add(key)
    const side = new THREE.PointLight(0x187aff,17,8); side.position.set(3,1.2,1.7);scene.add(side)

    const hat = new THREE.Group()
    const crownGeometry = surface(144,64,(a,t) => {
      const p=crownProfile.getPoint(t)
      const foldStrength=.105*Math.pow(Math.max(0,Math.sin(Math.PI*t)),.72)
      const folds=Math.cos(a*9+.32*Math.sin(Math.PI*t))
      const r=p.x*(1+foldStrength*folds)
      const y=p.y+.038*folds*Math.sin(Math.PI*t)
      return [Math.sin(a)*r,y,Math.cos(a)*r]
    })
    const bandGeometry = surface(112,16,(a,t)=>{
      const radius=.915+.014*Math.cos(t*Math.PI)
      return [Math.sin(a)*radius, .99+t*.78, Math.cos(a)*radius]
    })
    const materials=[hatMaterial(),hatMaterial(true),hatMaterial(false,true),hatMaterial(true,true)]
    hat.add(new THREE.Mesh(crownGeometry,materials[0]))
    hat.add(new THREE.Mesh(bandGeometry,materials[1]))
    hat.add(new THREE.Mesh(crownGeometry,materials[2]))
    hat.add(new THREE.Mesh(bandGeometry,materials[3]))
    const edgeMaterial=new THREE.MeshBasicMaterial({color:0xa9e8ff,transparent:true,opacity:.95,toneMapped:false})
    const edgeGlow=new THREE.MeshBasicMaterial({color:0x3aa3ff,transparent:true,opacity:.17,blending:THREE.AdditiveBlending,depthWrite:false})
    const torus=(parent:THREE.Object3D,radius:number,tube:number,y:number,material:THREE.Material)=>{
      const mesh=new THREE.Mesh(new THREE.TorusGeometry(radius,tube,7,112),material)
      mesh.rotation.x=-Math.PI/2;mesh.position.y=y;parent.add(mesh);return mesh
    }
    for(const [y,r] of [[.993,.929],[1.77,.90]]) {
      torus(hat,r,.0065,y,edgeMaterial)
      torus(hat,r,.021,y,edgeGlow)
    }
    // A dim blue inner surface gives the open bottom rim its 3D definition.
    const underside = new THREE.Mesh(new THREE.RingGeometry(.70,.929,96),new THREE.MeshBasicMaterial({color:0x1588dd,transparent:true,opacity:.19,side:THREE.DoubleSide,depthWrite:false}))
    underside.rotation.x=Math.PI/2;underside.position.y=1.0;hat.add(underside)
    scene.add(hat)

    // Projection platform: metallic lower housing, blue light bands and rings.
    const platform=new THREE.Group()
    const bodyMaterial=new THREE.MeshPhongMaterial({color:0x112b43,specular:0x7bc9ff,shininess:85})
    const darkMetal=new THREE.MeshPhongMaterial({color:0x101c2d,specular:0xbce6ff,shininess:100})
    const body=new THREE.Mesh(new THREE.CylinderGeometry(1.37,1.42,.15,96),bodyMaterial)
    body.position.y=.11;platform.add(body)
    const bevel=new THREE.Mesh(new THREE.CylinderGeometry(1.29,1.37,.065,96),darkMetal)
    bevel.position.y=.215;platform.add(bevel)
    const face=new THREE.Mesh(new THREE.CircleGeometry(1.29,96),new THREE.MeshBasicMaterial({color:0x071525}))
    face.rotation.x=-Math.PI/2;face.position.y=.252;platform.add(face)
    const platformLine=new THREE.MeshBasicMaterial({color:0x5abfff,transparent:true,opacity:.86,toneMapped:false})
    const paleLine=new THREE.MeshBasicMaterial({color:0xa9efff,transparent:true,opacity:.94,toneMapped:false})
    for (let i=0;i<5;i++)torus(platform,1.24-i*.205,i===0?.012:.006,.259+i*.001,i===0?paleLine:platformLine)
    torus(platform,1.37,.009,.171,platformLine);torus(platform,1.37,.004,.063,edgeGlow)
    scene.add(platform)

    // Segmented orbit/rangefinder rings, one slowly revolving in each direction.
    const orbits = new THREE.Group()
    const markerSegments=(radius:number,y:number,segments:number,length:number,color:number,opacity:number)=>{
      const pts:number[]=[]
      for(let i=0;i<segments;i++){
        const start=i/segments*TAU
        for(let j=0;j<4;j++){
          const a=start+j/4*length,b=start+(j+1)/4*length
          pts.push(radius*Math.sin(a),y,radius*Math.cos(a),radius*Math.sin(b),y,radius*Math.cos(b))
        }
      }
      const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(pts,3))
      const material=new THREE.LineBasicMaterial({color,transparent:true,opacity,blending:THREE.AdditiveBlending,depthWrite:false})
      return new THREE.LineSegments(geo,material)
    }
    const outer=markerSegments(1.49,.263,48,.046,0x6acaff,.7)
    const inner=markerSegments(1.10,.271,24,.12,0x53c9ff,.88)
    orbits.add(outer,inner);scene.add(orbits)

    // Volumetric projector rays taper from the platform to the floating crown.
    const beamPositions:number[]=[],beamFalloff:number[]=[]
    for(let i=0;i<36;i++){
      const a=i/36*TAU
      const low=.30+(i%5)*.105, high=.88+(i%7)*.06
      const length=.88+(i%6)*.15
      const width=i%5===0?.027:.013
      const p=(r:number,y:number,angle:number)=>[r*Math.sin(angle),y,r*Math.cos(angle)]
      beamPositions.push(...p(low,.268,a-width),...p(low,.268,a+width),...p(high,length,a+width*2),
       ...p(low,.268,a-width),...p(high,length,a+width*2),...p(high,length,a-width*2))
      beamFalloff.push(1,1,0,1,0,0)
    }
    const beamGeo=new THREE.BufferGeometry()
    beamGeo.setAttribute("position",new THREE.Float32BufferAttribute(beamPositions,3))
    beamGeo.setAttribute("falloff",new THREE.Float32BufferAttribute(beamFalloff,1))
    const beamMat=new THREE.ShaderMaterial({
      uniforms:{time:{value:0}},
      vertexShader:"attribute float falloff; varying float vFalloff; void main(){ vFalloff=falloff;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader:"varying float vFalloff; uniform float time; void main(){ float a=pow(vFalloff,1.12)*(.44+.13*sin(time*2.0+vFalloff*7.0));gl_FragColor=vec4(.11,.61,1.0,a);}",
      side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    })
    const beams=new THREE.Mesh(beamGeo,beamMat);scene.add(beams)

    // Localized luminous ellipse at the emitter, with zero-alpha edges.
    const glowMaterial=new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
      uniforms:{time:{value:0}},
      vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader:"varying vec2 vUv;uniform float time;void main(){float r=length(vUv-.5)*2.;float a=(exp(-r*r*8.)-exp(-8.))*(.74+.1*sin(time*2.));gl_FragColor=vec4(.14,.67,1.,max(a,0.));}",
    })
    const emitter=new THREE.Mesh(new THREE.PlaneGeometry(2.05,2.05),glowMaterial)
    emitter.rotation.x=-Math.PI/2;emitter.position.y=.280;scene.add(emitter)
    const dustCount=42, dustPositions=new Float32Array(dustCount*3)
    const dustGeo=new THREE.BufferGeometry()
    dustGeo.setAttribute("position",new THREE.BufferAttribute(dustPositions,3))
    const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0x9ce5ff,size:.017,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}))
    scene.add(dust)

    function draw() {
      if (!renderer || !scene || !camera || disposed || lost) return
      const time = elapsed
      hat.rotation.y = .28 + time*.32
      hat.position.y = Math.sin(time*1.65)*.045
      outer.rotation.y = time*.30
      inner.rotation.y = -time*.48
      beams.rotation.y = time*.12
      for (const material of materials) material.uniforms.time.value=time
      beamMat.uniforms.time.value=time;glowMaterial.uniforms.time.value=time
      for(let i=0;i<dustCount;i++){
        const progress=(i/dustCount+time*(.12+(i%4)*.022))%1
        const a=i*2.399963+time*.14, r=.30+(i%7)*.073+progress*.16
        dustPositions[i*3]=Math.sin(a)*r
        dustPositions[i*3+1]=.30+progress*.84
        dustPositions[i*3+2]=Math.cos(a)*r
      }
      dustGeo.attributes.position.needsUpdate=true
      renderer.render(scene,camera)
    }
    const moving=()=>!disposed&&!lost&&!paused&&!media.matches&&visible&&!document.hidden
    function tick(now:number){
      raf=0
      if(!moving()){last=0;return}
      if(!last)last=now
      if(now-last>=32){
        elapsed+=Math.min(now-last,100)/1000
        last=now
        draw()
      }
      raf=requestAnimationFrame(tick)
    }
    function sync(){
      if(raf)cancelAnimationFrame(raf)
      raf=0;last=0
      draw()
      if(moving())raf=requestAnimationFrame(tick)
    }
    function resize(){
      if(!renderer||!camera)return
      const {width,height}=root!.getBoundingClientRect()
      if(width<1||height<1)return
      resizeFallback()
      camera.aspect=width/height
      camera.fov=35+Math.max(0,.94-camera.aspect)*12
      camera.updateProjectionMatrix()
      renderer.setSize(width,height,false)
      draw()
    }
    const motionChange=()=>{setReduced(media.matches);sync()}
    const lostContext=(event:Event)=>{event.preventDefault();lost=true;setAvailable(false);if(raf)cancelAnimationFrame(raf);raf=0}
    const restoredContext=()=>{lost=false;setAvailable(true);resize();sync()}
    canvas.addEventListener("webglcontextlost",lostContext)
    canvas.addEventListener("webglcontextrestored",restoredContext)
    media.addEventListener("change",motionChange)
    document.addEventListener("visibilitychange",sync)
    if(typeof ResizeObserver !== "undefined"){resizeObserver=new ResizeObserver(resize);resizeObserver.observe(root)}
    else window.addEventListener("resize",resize)
    if("IntersectionObserver" in window){
      visibilityObserver=new IntersectionObserver(([entry])=>{
        visible=entry.isIntersecting
        sync()
      }, {threshold:0})
      visibilityObserver.observe(root)
    }
    controlsRef.current=(value)=>{paused=value;sync()}
    resize();setAvailable(true);sync()
    return ()=>{
      disposed=true
      controlsRef.current=null
      if(raf)cancelAnimationFrame(raf)
      resizeObserver?.disconnect();visibilityObserver?.disconnect()
      window.removeEventListener("resize",resize)
      media.removeEventListener("change",motionChange)
      document.removeEventListener("visibilitychange",sync)
      canvas.removeEventListener("webglcontextlost",lostContext)
      canvas.removeEventListener("webglcontextrestored",restoredContext)
      const geometries=new Set<THREE.BufferGeometry>(),mats=new Set<THREE.Material>()
      scene?.traverse(obj=>{
        if(obj instanceof THREE.Mesh||obj instanceof THREE.LineSegments||obj instanceof THREE.Points){
          geometries.add(obj.geometry)
          for(const material of Array.isArray(obj.material)?obj.material:[obj.material])mats.add(material)
        }
      })
      geometries.forEach(g=>g.dispose());mats.forEach(m=>m.dispose())
      renderer?.dispose()
    }
  }, [])

  const toggle=()=>{
    const next=!paused
    setPaused(next)
    controlsRef.current?.(next)
  }

  return (
    <div ref={rootRef} className="gi-toque" data-webgl={available}>
      <canvas ref={fallbackRef} className="gi-toque-fallback" role="img" aria-hidden={available} aria-label={ru ? "Голографический колпак шеф-повара" : "Holographic chef's toque"} />
      <canvas ref={canvasRef} className="gi-toque-canvas" role="img" aria-hidden={!available} aria-label={ru ? "Голографический колпак шеф-повара" : "Holographic chef's toque"} />
      {available && !reduced && <button type="button" onClick={toggle} className="gi-toque-control" aria-label={paused ? (ru?"Возобновить анимацию":"Resume toque animation") : (ru?"Приостановить анимацию":"Pause toque animation")} title={paused ? (ru?"Возобновить":"Resume") : (ru?"Пауза":"Pause")}>{paused ? <HiOutlinePlay /> : <HiOutlinePause />}</button>}
      <style jsx>{`
        .gi-toque{position:absolute;inset:0;background:transparent;}
        .gi-toque-canvas,.gi-toque-fallback{position:absolute;inset:0;width:100%;height:100%;display:block;}
        .gi-toque[data-webgl=true] .gi-toque-fallback{visibility:hidden;}
        .gi-toque[data-webgl=false] .gi-toque-canvas{visibility:hidden;}
        .gi-toque-control{position:absolute;bottom:8px;right:8px;width:32px;height:32px;display:grid;place-items:center;color:#a9dbff;background:#0c1722;border:1px solid #344b60;border-radius:8px;cursor:pointer;}
        .gi-toque-control:hover{color:#def5ff;border-color:#65c4ff;}
        @media (prefers-reduced-motion: reduce){.gi-toque-control{display:none;}}
      `}</style>
    </div>
  )
}
