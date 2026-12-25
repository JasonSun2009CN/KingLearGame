import { useEffect, useRef, useState } from 'react'
import {
  AmbientLight,
  DirectionalLight,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  WebGLRenderer,
} from 'three'
import { art, portraits } from '../content'
import { useGame } from '../game'
import { Portrait } from '../components/Shared'

export function makeRenderer(canvas: HTMLCanvasElement, highQuality = false) {
  try {
    const context = canvas.getContext('webgl2', {
      alpha: true,
      antialias: highQuality,
      premultipliedAlpha: true,
      powerPreference: 'low-power',
    })
    if (!context) return null
    const renderer = new WebGLRenderer({ canvas, context, alpha: true })
    renderer.setClearColor(0, 0)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, highQuality ? 1.8 : 1.2))
    return renderer
  } catch {
    return null
  }
}

// The atlas is uploaded once. Plane UVs select individual paper actors.
function cutout(name: string, texture: Texture) {
  const [, x1, x2, top, bottom] = portraits[name]
  const aspect = (x2 - x1) / (bottom - top)
  const geometry = new PlaneGeometry(aspect, 1)
  const uv = geometry.attributes.uv
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (x1 + uv.getX(i) * (x2 - x1)) / 1672, 1 - (bottom - uv.getY(i) * (bottom - top)) / 941)
  }
  const material = new MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    alphaTest: 0.012,
    side: DoubleSide,
  })
  return new Mesh(geometry, material)
}
type StageProps = { names: string[]; speaker: string; inspect: (person: string) => void; focus?: string }
export function Stage({ names, speaker, inspect, focus }: StageProps) {
  const { g } = useGame()
  const canvas = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const [hover, look] = useState('')
  const selecting = focus || hover || speaker
  const control = useRef({ active: selecting, motion: g.prefs.motion })
  const requestDraw = useRef(() => {})
  useEffect(() => {
    control.current = { active: selecting, motion: g.prefs.motion }
    requestDraw.current()
  }, [selecting, g.prefs.motion])

  const key = names.join('-')
  useEffect(() => {
    const node = canvas.current!
    setReady(false)
    const renderer = makeRenderer(node, true)
    if (!renderer) return
    let live = true,
      frame = 0,
      w = 0,
      h = 0,
      lastTime = 0
    const room = new Scene()
    const camera = new PerspectiveCamera(30, 1, 0.1, 65)
    const tangent = Math.tan(Math.PI / 12)
    camera.position.z = 10
    const sheet = new TextureLoader()
    const textures: Record<string, Texture> = {}
    const cast: ReturnType<typeof cutout>[] = []
    const sheets = Array.from(new Set(names.map((person) => portraits[person][0])))
    const initial = { x: 0, zoom: 0 }
    let allLoaded = false
    // Miniature gilded rail just in front of the cutouts.
    const rail = new Mesh(new PlaneGeometry(1, 0.018), new MeshLambertMaterial({ color: 0xd7a74e }))
    const warm = new DirectionalLight(0xffedc8, 1.4)
    warm.position.set(-2, 4, 6)
    room.add(rail, warm, new AmbientLight(0xffeddf, 1.5))
    function resize() {
      const rect = node.getBoundingClientRect()
      w = Math.max(1, rect.width)
      h = Math.max(1, rect.height)
      if (
        Math.abs(renderer!.domElement.width / renderer!.getPixelRatio() - w) > 0.8 ||
        Math.abs(renderer!.domElement.height / renderer!.getPixelRatio() - h) > 0.8
      )
        renderer!.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      draw()
    }
    function tick(now: number) {
      frame = 0
      if (!live || !allLoaded || !w) return
      const { active, motion } = control.current
      const aim = names.indexOf(active)
      const dx = aim < 0 ? 0 : (aim + 0.5) / names.length - 0.5
      const dt = Math.min(40, Math.max(1, now - lastTime))
      lastTime = now
      const amount = motion ? 1 - Math.exp(-dt * 0.014) : 1
      initial.x += (dx - initial.x) * amount
      const goal = aim < 0 ? 0 : 1
      initial.zoom += (goal - initial.zoom) * amount
      const base = 2 * tangent * 10
      const width = base * camera.aspect
      camera.position.x = initial.x * width * 0.038
      camera.position.z = 10 - initial.zoom * 0.17
      const height = Math.min(base * 0.94, (width / names.length) * 1.66)
      let moving = Math.abs(initial.x - dx) > 0.0005 || Math.abs(initial.zoom - goal) > 0.001
      for (const [j, actor] of cast.entries()) {
        const position = (j + 0.5) / cast.length - 0.5
        const goal = aim === j ? 1 : 0
        const amountUp = (actor.userData.progress += (goal - actor.userData.progress) * amount)
        if (Math.abs(amountUp - goal) > 0.001) moving = true
        const rise = amountUp * 0.35
        const z = rise + (1 - Math.abs(position) * 2) * 0.17
        const scale = height * (0.94 + amountUp * 0.07)
        actor.position.set(width * position * (1 - z / 10), -base * 0.52 * (1 - z / 10) + scale * 0.5, z)
        actor.rotation.y = -position * 0.22 - initial.x * 0.06
        actor.scale.setScalar(scale)
        const shade = aim < 0 ? 1 : 0.51 + 0.49 * amountUp
        actor.material.color.setRGB(shade, shade, shade)
        actor.renderOrder = goal ? 2 : 1
      }
      rail.scale.x = width * 1.1
      rail.position.set(0, -base * 0.452, 0.8)
      rail.renderOrder = 3
      renderer!.render(room, camera)
      if (moving && motion) draw()
    }
    function draw() {
      if (live && !frame && allLoaded) frame = requestAnimationFrame(tick)
    }
    requestDraw.current = draw
    const observer = new ResizeObserver(resize)
    observer.observe(node)
    resize()
    Promise.all(
      sheets.map(async (id) => {
        const image = await sheet.loadAsync(art(id))
        if (!live) {
          image.dispose()
          return
        }
        image.colorSpace = SRGBColorSpace
        image.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
        textures[id] = image
      }),
    )
      .then(() => {
        if (!live) return
        for (const person of names) {
          const actor = cutout(person, textures[portraits[person][0]])
          actor.userData.progress = person === control.current.active ? 1 : 0
          room.add(actor)
          cast.push(actor)
        }
        allLoaded = true
        tick(performance.now())
        setReady(true)
      })
      .catch(() => {
        if (live) setReady(false)
      })
    const lost = () => setReady(false)
    node.addEventListener('webglcontextlost', lost)
    return () => {
      live = false
      requestDraw.current = () => {}
      cancelAnimationFrame(frame)
      observer.disconnect()
      node.removeEventListener('webglcontextlost', lost)
      for (const item of [...cast, rail]) {
        item.material.dispose()
        item.geometry.dispose()
      }
      Object.values(textures).forEach((t) => t.dispose())
      room.clear()
      renderer.dispose()
    }
  }, [key])
  return (
    <div className={'cast ' + (ready ? 'live' : 'fallback')} onMouseLeave={() => look('')}>
      <canvas ref={canvas} aria-hidden="true" />
      {names.map((name) => (
        <button
          type="button"
          key={name}
          aria-label={'Inspect ' + name}
          className={
            'actor ' + (name === selecting ? 'selected' : '') + (name === speaker ? ' speaking' : '')
          }
          onClick={() => {
            look('')
            inspect(name)
          }}
          onMouseEnter={() => look(name)}
          onFocus={(e) => {
            if (e.target.matches(':focus-visible')) look(name)
          }}
          onBlur={() => look('')}
        >
          {!ready && <Portrait name={name} />}
          <span className="actor-tag">{name}</span>
        </button>
      ))}
    </div>
  )
}
