import { useEffect, useRef } from 'react'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  Vector3,
} from 'three'
import { useGame } from '../game'
import { makeRenderer } from './Stage'

// Soft points are single-pass sprites. Motion is evaluated on the GPU.
const vertexShader = `
  attribute float seed;
  uniform float time;
  uniform float fall;
  varying float power;
  void main(){
    vec3 pos=position;
    pos.x+=sin(seed*31.0+time*0.31)*0.11;
    pos.y=mod(position.y+time*(0.025+seed*0.056+fall*0.75),8.0)-4.0;
    vec4 mv=modelViewMatrix*vec4(pos,1.0);
    power=(0.65+0.35*sin(time*1.8+seed*85.0))*(0.5+0.5*seed);
    gl_PointSize=clamp((12.0+70.0*seed*seed)/(-mv.z),1.3,21.);
    gl_Position=projectionMatrix*mv;
  }`
const fragmentShader = `
  varying float power;
  void main(){
    vec2 d=abs(gl_PointCoord-0.5);
    float r=length(d);
    float rays=exp(-min(d.x,d.y)*40.0)*max(0.,1.0-r*2.0);
    float light=(rays+exp(-r*10.0))*power;
    gl_FragColor=vec4(1.0,0.79,0.40,light);
  }`

export function Atmosphere() {
  const { g, panel } = useGame()
  const ref = useRef<HTMLCanvasElement>(null)
  const active = g.prefs.motion && !panel
  const fall = g.route === 'fall'
  const boost = g.route === 'sky' || fall
  const activeRef = useRef(active)
  const draw = useRef(() => {})
  useEffect(() => {
    activeRef.current = active
    draw.current()
  }, [active])
  useEffect(() => {
    const canvas = ref.current!
    const renderer = makeRenderer(canvas)
    if (!renderer) return
    const scene = new Scene()
    const camera = new PerspectiveCamera(46, 1, 0.1, 55)
    camera.position.z = 7
    const geometry = new BufferGeometry()
    const positions: number[] = [],
      seeds: number[] = []
    for (let i = 0; i < (boost ? 290 : 128); i++) {
      positions.push((Math.random() - 0.5) * 18, Math.random() * 8, Math.random() * 7 - 3)
      seeds.push(Math.random())
    }
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
    geometry.setAttribute('seed', new BufferAttribute(new Float32Array(seeds), 1))
    const material = new ShaderMaterial({
      uniforms: { time: { value: 0 }, fall: { value: fall ? 1 : 0 } },
      vertexShader,
      fragmentShader,
      blending: AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
    const dust = new Points(geometry, material)
    scene.add(dust)
    const paths: Vector3[] = []
    const paper = new PlaneGeometry(0.27, 0.39, 2, 3)
    for (let i = 0; i < paper.attributes.position.count; i++) {
      const x = paper.attributes.position.getX(i)
      paper.attributes.position.setZ(i, x * x * 1.6)
    }
    const ink = new MeshBasicMaterial({ color: 0xffdda5, side: DoubleSide, transparent: true, opacity: 0.58 })
    const leaves: Mesh[] = []
    if (fall) {
      for (let i = 0; i < 32; i++) {
        const piece = new Mesh(paper, ink)
        paths.push(new Vector3((Math.random() - 0.5) * 13, Math.random() * 10, Math.random() * 6 - 3))
        scene.add(piece)
        leaves.push(piece)
      }
    }
    let frame = 0,
      elapsed = 0,
      last = 0
    function resize() {
      const { clientWidth: w, clientHeight: h } = canvas
      if (!w || !h) return
      renderer!.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      request()
    }
    function paint(now: number) {
      frame = 0
      if (document.hidden) return
      if (now - last >= 1000 / 48 || !last || !activeRef.current) {
        elapsed += activeRef.current ? Math.min(60, now - last) * 0.001 : 0
        last = now
        material.uniforms.time.value = elapsed
        const speed = fall ? 1 - Math.exp(-elapsed * 0.8) : 0
        camera.position.z = 7 - speed * 1.2
        camera.position.y = -speed * 0.65
        leaves.forEach((piece, i) => {
          const p = paths[i]
          piece.position.set(
            p.x + 0.5 * Math.cos(i + elapsed),
            ((p.y + elapsed * (1.6 + i * 0.04)) % 10) - 5,
            p.z,
          )
          piece.rotation.set(elapsed * ((i % 3) + 0.5), i + 0.6 * Math.sin(elapsed + i), i + 0.3 * elapsed)
        })
        renderer!.render(scene, camera)
      }
      if (activeRef.current) request()
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(paint)
    }
    draw.current = request
    const obs = new ResizeObserver(resize)
    obs.observe(canvas)
    resize()
    document.addEventListener('visibilitychange', request)
    return () => {
      draw.current = () => {}
      cancelAnimationFrame(frame)
      obs.disconnect()
      document.removeEventListener('visibilitychange', request)
      paper.dispose()
      ink.dispose()
      geometry.dispose()
      material.dispose()
      scene.clear()
      renderer.dispose()
    }
  }, [fall, boost])
  return <canvas className="world" ref={ref} aria-hidden="true" />
}
