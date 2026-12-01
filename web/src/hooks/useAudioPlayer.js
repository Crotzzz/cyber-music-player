import { useCallback, useEffect, useRef, useState } from 'react'

export function useAudioPlayer(tracks) {
  const audioRef = useRef(null)
  const tracksRef = useRef(tracks)
  const indexRef = useRef(-1)
  const playIndexRef = useRef(() => {})

  const [currentIndex, setCurrentIndex] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolumeState] = useState(0.8)

  useEffect(() => {
    tracksRef.current = tracks
  }, [tracks])

  const ensureAudio = useCallback(() => {
    if (audioRef.current) return audioRef.current

    const audio = new Audio()
    audio.preload = 'metadata'
    audio.volume = volume
    audio.addEventListener('timeupdate', () => setProgress(audio.currentTime))
    audio.addEventListener('durationchange', () => setDuration(audio.duration || 0))
    audio.addEventListener('play', () => setIsPlaying(true))
    audio.addEventListener('pause', () => setIsPlaying(false))
    audio.addEventListener('ended', () => {
      const idx = indexRef.current
      if (idx >= 0 && idx < tracksRef.current.length - 1) {
        playIndexRef.current(idx + 1)
      } else {
        setIsPlaying(false)
        setProgress(0)
      }
    })

    audioRef.current = audio
    return audio
  }, [volume])

  const playIndex = useCallback(
    (index) => {
      const list = tracksRef.current
      if (index < 0 || index >= list.length) return

      const audio = ensureAudio()
      indexRef.current = index
      setCurrentIndex(index)
      setProgress(0)
      setDuration(0)
      audio.src = list[index].url
      audio.play().catch(() => setIsPlaying(false))
    },
    [ensureAudio]
  )

  useEffect(() => {
    playIndexRef.current = playIndex
  }, [playIndex])

  const playTrack = useCallback(
    (track) => {
      const index = tracksRef.current.indexOf(track)
      if (index >= 0) playIndex(index)
    },
    [playIndex]
  )

  const next = useCallback(() => {
    playIndex(indexRef.current + 1)
  }, [playIndex])

  const prev = useCallback(() => {
    playIndex(indexRef.current - 1)
  }, [playIndex])

  const togglePlay = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      audio.play().catch(() => setIsPlaying(false))
    } else {
      audio.pause()
    }
  }, [])

  const seek = useCallback((seconds) => {
    const audio = audioRef.current
    if (!audio) return
    audio.currentTime = seconds
    setProgress(seconds)
  }, [])

  const setVolume = useCallback((value) => {
    setVolumeState(value)
    if (audioRef.current) audioRef.current.volume = value
  }, [])

  useEffect(() => {
    return () => {
      if (audioRef.current) audioRef.current.pause()
    }
  }, [])

  const currentTrack = currentIndex >= 0 ? tracks[currentIndex] : null

  return {
    audioRef,
    currentTrack,
    currentIndex,
    isPlaying,
    progress,
    duration,
    volume,
    playTrack,
    playIndex,
    togglePlay,
    next,
    prev,
    seek,
    setVolume
  }
}
