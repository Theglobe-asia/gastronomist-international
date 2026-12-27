"use client"
import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import * as THREE from "three"
import { FOUNDER_LAND_DOTS } from "../founder-globe-dots"
import { useCopy } from "./Common"
import "./command-center.css"

const TAU = Math.PI * 2
const gold = 0xffc45b
const light = 0xffe5a0
const point = (lon: number, lat: number, radius: number) => {
  const a=lon*Math.PI/180, b=lat*Math.PI/180
  return new THREE.Vector3(radius*Math.cos(b)*Math.sin(a),radius*Math.sin(b),radius*Math.cos(b)*Math.cos(a))
}
export default function CommandCenter({stats}: {stats?: Record<string,number>}) {
  const { t, l, language } = useCopy()
  const host = useRef<HTMLDivElement>(null)
  const [paused, pause] = useState(false), [failed, fail] = useState(false)
  const pauseRef=useRef(false)
  useEffect(()=>{pauseRef.current=paused},[paused])
  const keys=["members","certificates","applications","inbox","composer","moderation"]
  const metrics=keys.map(k=>({key:k,label:l(k),value:stats?.[k]}))
  const signature=JSON.stringify(metrics)
  const hasStats=!!stats
  const modeLabel=hasStats?t("LIVE REGISTRY", "ДАННЫЕ РЕЕСТРА"):t("SECURE ACCESS", "ЗАЩИЩЁННЫЙ ВХОД")
  const heading=t("COMMAND CENTER", "ЦЕНТР УПРАВЛЕНИЯ")
  useEffect(()=>{
    const el=host.current;if(!el)return
    let renderer: THREE.WebGLRenderer
    if(!window.WebGLRenderingContext){fail(true);return}
    try {renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"})} catch {fail(true);return}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.7));renderer.setClearColor(0x000000,0)
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35
    el.appendChild(renderer.domElement)
    const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(38,1,.1,100)
    const rig=new THREE.Group();scene.add(rig)
    const metal=new THREE.MeshStandardMaterial({color:0x9b641e,metalness:.72,roughness:.29,emissive:0x3b2105,emissiveIntensity:.6})
    const dark=new THREE.MeshStandardMaterial({color:0x38240f,metalness:.65,roughness:.35})
    const glow=new THREE.MeshBasicMaterial({color:gold}), pale=new THREE.MeshBasicMaterial({color:light})
    const ring=(r:number,w:number,y:number,mat:THREE.Material,parent:THREE.Object3D=rig)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(r,w,10,112),mat);m.rotation.x=Math.PI/2;m.position.y=y;parent.add(m);return m}
    const disc=(r:number,h:number,y:number,mat:THREE.Material)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,96),mat);m.position.y=y;rig.add(m)}
    disc(4.2,.24,-1.95,metal);disc(3.95,.12,-1.75,dark);disc(2.05,.25,-1.56,metal)
    for(const [r,y] of [[4.18,-1.83],[3.95,-1.67],[3.5,-1.67],[2.08,-1.4],[1.7,-1.4],[1.2,-1.4]])ring(r,.025,y,glow)
    const lower=ring(1.85,.05,-1.35,pale)
    ring(2.8,.075,2.65,metal)
    const upper=new THREE.Group();upper.position.y=2.65;rig.add(upper)
    for(let i=0;i<12;i++){const arc=new THREE.Mesh(new THREE.TorusGeometry(3.05,.045,8,32,TAU/16),pale);arc.rotation.set(Math.PI/2,0,i*TAU/12);upper.add(arc)}
    const baseSegments=new THREE.Group();baseSegments.position.y=-1.64;rig.add(baseSegments)
    for(let i=0;i<16;i++){const arc=new THREE.Mesh(new THREE.TorusGeometry(3.75,.038,8,20,TAU/24),glow);arc.rotation.set(Math.PI/2,0,i*TAU/16);baseSegments.add(arc)}
    ring(3.2,.06,2.72,glow);ring(2.65,.04,2.55,pale);ring(2.2,.025,2.5,glow)
    const top=new THREE.Mesh(new THREE.CylinderGeometry(2.95,2.95,.32,96,1,true),metal);top.position.y=2.77;rig.add(top)
    const makeTexture=(draw:(ctx:CanvasRenderingContext2D)=>void,w=1024,h=512)=>{const c=document.createElement("canvas");c.width=w;c.height=h;const ctx=c.getContext("2d")!;draw(ctx);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;return tx}
    const titleTexture=makeTexture(ctx=>{ctx.fillStyle="#25170b";ctx.fillRect(0,0,1024,128);ctx.strokeStyle="#ffc55b";ctx.lineWidth=5;ctx.strokeRect(4,4,1016,120);ctx.font="bold 64px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#ffe4a1";ctx.fillText(heading,512,65,970)},1024,128)
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(4.4,.55),new THREE.MeshBasicMaterial({map:titleTexture,side:THREE.DoubleSide}));sign.position.set(0,2.82,3.4);rig.add(sign)
    const globe=new THREE.Group();globe.position.y=.38;rig.add(globe)
    const sphere=new THREE.Mesh(new THREE.SphereGeometry(1.28,64,40),new THREE.MeshStandardMaterial({color:0x3c2206,transparent:true,opacity:.88,roughness:.5,metalness:.3}));globe.add(sphere)
    const grid=new THREE.LineBasicMaterial({color:gold,transparent:true,opacity:.32})
    for(let lat=-75;lat<=75;lat+=15){const pts=Array.from({length:97},(_,i)=>point(i*360/96,lat,1.29));globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),grid))}
    for(let lon=0;lon<360;lon+=20){const pts=Array.from({length:49},(_,i)=>point(lon,-90+i*180/48,1.29));globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),grid))}
    const dots: THREE.Vector3[]=[];for(let i=0;i<FOUNDER_LAND_DOTS.length;i+=2)dots.push(point(FOUNDER_LAND_DOTS[i]/10,FOUNDER_LAND_DOTS[i+1]/10,1.305))
    globe.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(dots),new THREE.PointsMaterial({color:light,size:.058,sizeAttenuation:true})))
    const orbits=new THREE.Group();orbits.position.y=.38;rig.add(orbits)
    for(let i=0;i<3;i++){const orbit=ring(1.65+i*.12,.014,0,glow,orbits);orbit.rotation.set(Math.PI/2+i*.18,0,i*.32)}
    const haloTexture=makeTexture(ctx=>{const g=ctx.createRadialGradient(256,256,0,256,256,256);g.addColorStop(0,"rgba(255,225,120,.95)");g.addColorStop(.14,"rgba(255,180,45,.45)");g.addColorStop(1,"rgba(255,160,30,0)");ctx.fillStyle=g;ctx.fillRect(0,0,512,512)},512,512)
    const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:haloTexture,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));halo.position.set(0,-1.36,.25);halo.scale.set(3.5,3.5,1);rig.add(halo)
    const beamMaterial=new THREE.ShaderMaterial({uniforms:{uTime:{value:0}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 vUv;uniform float uTime;void main(){float scan=pow(.5+.5*sin(vUv.y*90.-uTime*5.),8.);float fade=sin(vUv.y*3.14159);gl_FragColor=vec4(1.,.68,.15,(.045+scan*.14)*fade);}`,transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending})
    const beam=new THREE.Mesh(new THREE.CylinderGeometry(.16,.7,3.8,32,1,true),beamMaterial);beam.position.y=.5;rig.add(beam)
    const panels=JSON.parse(signature) as {key:string;label:string;value?:number}[]
    const interactive: THREE.Mesh[]=[]
    for(let i=0;i<4;i++){
      const a=[-1.06,-.53,.53,1.06][i], panel=new THREE.Group();panel.position.set(Math.sin(a)*4.35,.48,-Math.cos(a)*3.1);panel.rotation.y=-a;rig.add(panel)
      const frame=new THREE.Mesh(new THREE.BoxGeometry(2.05,2.25,.12),metal);panel.add(frame)
      const texture=makeTexture(ctx=>{ctx.fillStyle="#24190e";ctx.fillRect(0,0,512,512);ctx.strokeStyle="#a97b35";ctx.lineWidth=1;for(let j=0;j<=512;j+=32){ctx.beginPath();ctx.moveTo(j,0);ctx.lineTo(j,512);ctx.stroke();ctx.beginPath();ctx.moveTo(0,j);ctx.lineTo(512,j);ctx.stroke()};ctx.strokeStyle="#ffcf75";ctx.lineWidth=5;ctx.strokeRect(8,8,496,496);ctx.fillStyle="#ffdb8b";ctx.font="bold 27px Arial";ctx.fillText(panels[i].label.toUpperCase(),24,48,464);ctx.font="bold 95px Arial";ctx.fillText(panels[i].value===undefined?"—":String(panels[i].value),24,170,464);ctx.font="20px Arial";ctx.fillText(modeLabel,24,205);if(hasStats){const max=Math.max(1,...panels.map(p=>p.value||0));panels.forEach((p,j)=>{const h=210*(p.value||0)/max;ctx.fillStyle=j===i?"#ffe3a0":"#9e6a27";ctx.fillRect(30+j*76,470-h,48,h)})}else{for(let r=35;r<150;r+=27){ctx.beginPath();ctx.arc(256,355,r,0,TAU);ctx.stroke()}ctx.beginPath();ctx.moveTo(106,355);ctx.lineTo(406,355);ctx.moveTo(256,205);ctx.lineTo(256,505);ctx.stroke()}},512,512)
      const screen=new THREE.Mesh(new THREE.PlaneGeometry(1.93,2.13),new THREE.MeshBasicMaterial({map:texture}));screen.position.z=.067;panel.add(screen);screen.userData.route=panels[i].key;interactive.push(screen)
    }
    const ambient=new THREE.HemisphereLight(0xffe9b0,0x6e4a23,2.1);scene.add(ambient)
    const key=new THREE.DirectionalLight(0xffe5a0,3.4);key.position.set(2,7,6);scene.add(key)
    const rim=new THREE.PointLight(0xffa524,36,16);rim.position.set(-4,2,-2);scene.add(rim)
    let frame=0, visible=true, elapsed=0,last=0, disposed=false
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)")
    const resize=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.set(0,4.1,Math.max(13.7,13.7/camera.aspect));camera.lookAt(0,-.08,0);camera.updateProjectionMatrix();renderer.render(scene,camera)}
    const raycaster=new THREE.Raycaster(), cursor=new THREE.Vector2()
    const hit=(event:PointerEvent)=>{const bounds=renderer.domElement.getBoundingClientRect();cursor.set((event.clientX-bounds.left)/bounds.width*2-1,-(event.clientY-bounds.top)/bounds.height*2+1);raycaster.setFromCamera(cursor,camera);return raycaster.intersectObjects(interactive)[0]?.object}
    const move=(event:PointerEvent)=>{renderer.domElement.style.cursor=hasStats&&hit(event)?"pointer":"default"}
    const click=(event:PointerEvent)=>{if(!hasStats)return;const route=hit(event)?.userData.route;if(route&&panels.some(p=>p.key===route))window.location.assign("/admin/"+route)}
    renderer.domElement.addEventListener("pointermove",move);renderer.domElement.addEventListener("pointerup",click)
    const observer=new ResizeObserver(resize);observer.observe(el);resize()
    const io=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true});io.observe(el)
    const lost=(e:Event)=>{e.preventDefault();fail(true);disposed=true;cancelAnimationFrame(frame)};renderer.domElement.addEventListener("webglcontextlost",lost)
    const animate=(now:number)=>{if(disposed)return;frame=requestAnimationFrame(animate);const dt=Math.min(.05,(now-last)/1000||0);last=now;if(!visible||document.hidden||pausedRef()||reduced.matches)return;elapsed+=dt;beamMaterial.uniforms.uTime.value=elapsed;globe.rotation.y=elapsed*.28;orbits.rotation.y=elapsed*.16;lower.scale.setScalar(1+.035*Math.sin(elapsed*2));upper.rotation.y=elapsed*.12;baseSegments.rotation.y=-elapsed*.1;rig.rotation.y=.055*Math.sin(elapsed*.4);rim.intensity=30+9*Math.sin(elapsed*1.8);halo.material.opacity=.65+.25*Math.sin(elapsed*2.2);renderer.render(scene,camera)}
    const pausedRef=()=>pauseRef.current
    frame=requestAnimationFrame(animate)
    return()=>{disposed=true;cancelAnimationFrame(frame);observer.disconnect();io.disconnect();renderer.domElement.removeEventListener("webglcontextlost",lost);renderer.domElement.removeEventListener("pointermove",move);renderer.domElement.removeEventListener("pointerup",click);const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>();scene.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.Line||o instanceof THREE.Points){geometries.add(o.geometry);(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>materials.add(m))}});materials.add(halo.material);geometries.forEach(g=>g.dispose());materials.forEach(m=>{if("map" in m && m.map instanceof THREE.Texture)m.map.dispose();m.dispose()});renderer.dispose();renderer.domElement.remove()}
  },[signature,heading,hasStats,modeLabel])
  return <div className="gc-command-center" data-command-center="webgl">
    <div className="gc-command-header"><small>GASTRONOMIST INTERNATIONAL</small><strong>{heading}</strong><span>{stats?t("Executive operations", "Управление организацией"):t("Secure administrator access", "Защищённый вход")}</span></div>
    <div className="gc-command-stage" ref={host} aria-hidden="true" hidden={failed}/>
    {failed && <GoldGlobe paused={paused}/>}
    <div className="gc-command-footer"><span>{stats?t("Live system data", "Данные системы"):t("Authorized personnel only", "Только для администратора")}</span>{<button type="button" onClick={()=>pause(v=>!v)}>{paused?t("Resume", "Продолжить"):t("Pause", "Пауза")}</button>}</div>
    {stats&&<div className="gc-command-metrics">{metrics.map(m=><Link key={m.key} href={'/admin/'+m.key}><b>{m.value?.toLocaleString(language)}</b><span>{m.label}</span></Link>)}</div>}
  </div>
}

function GoldGlobe({paused}:{paused:boolean}) {
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const canvas=ref.current
    const ctx=canvas?.getContext("2d")
    if(!canvas||!ctx)return
    const reduce=matchMedia("(prefers-reduced-motion: reduce)")
    const points: THREE.Vector3[]=[]
    for(let i=0;i<FOUNDER_LAND_DOTS.length;i+=2)points.push(point(FOUNDER_LAND_DOTS[i]/10,FOUNDER_LAND_DOTS[i+1]/10,111))
    let frame=0,last=0
    function paint(now:number){
      if(!ctx||!canvas)return
      if(!paused&&!reduce.matches)frame=requestAnimationFrame(paint)
      if(now-last<40&&last)return
      last=now
      const angle=now*.00026
      ctx.clearRect(0,0,640,380)
      ctx.save()
      ctx.translate(320,153)
      const gradient=ctx.createRadialGradient(-24,-18,5,0,0,112)
      gradient.addColorStop(0,"#392509")
      gradient.addColorStop(1,"#94601b")
      ctx.shadowColor="#efae23";ctx.shadowBlur=24
      ctx.fillStyle=gradient;ctx.beginPath();ctx.arc(0,0,112,0,TAU);ctx.fill()
      ctx.shadowBlur=0
      ctx.strokeStyle="#ffde9166"
      for(let i=1;i<=5;i++){
        ctx.beginPath();ctx.ellipse(0,0,22*i,112,0,0,TAU);ctx.stroke()
        ctx.beginPath();ctx.ellipse(0,0,112,22*i,0,0,TAU);ctx.stroke()
      }
      ctx.fillStyle="#ffe4a1"
      for(const p of points){
        if(p.z*Math.cos(angle)-p.x*Math.sin(angle)>0)ctx.fillRect(p.x*Math.cos(angle)+p.z*Math.sin(angle),-p.y,2.4,2.4)
      }
      for(let i=0;i<6;i++){
        ctx.strokeStyle=i%2?"#ffce54":"#916225";ctx.lineWidth=i===0?8:2
        ctx.beginPath();ctx.ellipse(0,153,218-24*i,44-5*i,0,0,TAU);ctx.stroke()
        ctx.beginPath();ctx.ellipse(0,0,144+i*19,48,-.24,angle+i,angle+i+1.7);ctx.stroke()
      }
      ctx.restore()
    }
    function start(){cancelAnimationFrame(frame);last=0;paint(0)}
    start();reduce.addEventListener("change",start)
    return ()=>{cancelAnimationFrame(frame);reduce.removeEventListener("change",start)}
  },[paused])
  return <canvas ref={ref} width={640} height={380} aria-hidden="true" style={{display:"block",width:"100%",maxHeight:490,objectFit:"contain"}}/>
}
