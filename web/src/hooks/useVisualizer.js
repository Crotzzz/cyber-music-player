import { useCallback, useEffect, useRef, useState } from 'react'

export function useVisualizer(audioRef) {
  const analyserRef = useRef(null)
  const contextRef = useRef(null)
  const [supported, setSupported] = useState(true)

  useEffect(() => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) {
      setSupported(false)
    }
    return () => {
      contextRef.current?.close?.()
      contextRef.current = null
      analyserRef.current = null
    }
  }, [])

  const ensureAnalyser = useCallback(() => {
    if (analyserRef.current) return analyserRef.current

    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    const audio = audioRef.current
    if (!AudioContextClass || !audio) return null

    try {
      const context = new AudioContextClass()
      const source = context.createMediaElementSource(audio)
      const analyser = context.createAnalyser()
      analyser.fftSize = 1024
      analyser.smoothingTimeConstant = 0.8
      source.connect(analyser)
      analyser.connect(context.destination)
      contextRef.current = context
      analyserRef.current = analyser
      setSupported(true)
      return analyser
    } catch {
      setSupported(false)
      return null
    }
  }, [audioRef])

  return { ensureAnalyser, supported }
}
