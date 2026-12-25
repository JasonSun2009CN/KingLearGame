import { resource } from '../assets'
import { useEffect, useRef } from 'react'
import { useGame } from '../game'

// Local Sound recordings only. Nothing loads until the player enables audio.
const url = (file: string) => resource('./audio/' + file + '.mp3')
export function Soundscape() {
  const { g, toast, settings } = useGame()
  const { sound, volume } = g.prefs
  const sky = ['sky', 'skyCheck', 'archive', 'fall'].includes(g.route)
  const tracks = useRef<HTMLAudioElement[]>([])
  useEffect(() => {
    if (!sound) return
    const files = sky ? ['sky-theme', 'breeze'] : ['court-theme']
    let live = true
    const elements = files.map((name, i) => {
      const track = new Audio(url(name))
      track.loop = true
      track.volume = (volume / 100) * (i === 1 ? 0.66 : 1)
      return track
    })
    tracks.current = elements
    function play() {
      if (!live || document.hidden) return
      for (const element of elements) {
        if (!element.paused) continue
        element.play().catch((error: DOMException) => {
          if (!live || error.name === 'AbortError') return
          if (error.name === 'NotAllowedError') {
            window.addEventListener('pointerup', play, { once: true })
            window.addEventListener('keydown', play, { once: true })
            return
          }
          settings({ sound: false })
          toast('Sound could not play in this browser. You can continue silently.')
        })
      }
    }
    function toggle() {
      if (document.hidden) elements.forEach((t) => t.pause())
      else play()
    }
    play()
    document.addEventListener('visibilitychange', toggle)
    return () => {
      live = false
      document.removeEventListener('visibilitychange', toggle)
      window.removeEventListener('pointerup', play)
      window.removeEventListener('keydown', play)
      elements.forEach((t) => {
        t.pause()
        t.removeAttribute('src')
        t.load()
      })
      tracks.current = []
    }
  }, [sound, sky])
  useEffect(() => {
    tracks.current.forEach((t, i) => {
      t.volume = (volume / 100) * (i === 1 ? 0.66 : 1)
    })
  }, [volume])
  return null
}
