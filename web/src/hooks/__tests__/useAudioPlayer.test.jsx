import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useAudioPlayer } from '../useAudioPlayer.js'

class MockAudio extends EventTarget {
  constructor() {
    super()
    this.currentTime = 0
    this.duration = 120
    this.volume = 1
    this.paused = true
    this.src = ''
  }

  play() {
    this.paused = false
    this.dispatchEvent(new Event('play'))
    return Promise.resolve()
  }

  pause() {
    this.paused = true
    this.dispatchEvent(new Event('pause'))
  }
}

beforeEach(() => {
  globalThis.Audio = MockAudio
})

const tracks = [
  { id: '1', title: 'A', artist: 'X', url: '/music/a.wav' },
  { id: '2', title: 'B', artist: 'Y', url: '/music/b.wav' }
]

describe('useAudioPlayer', () => {
  it('播放指定曲目', () => {
    const { result } = renderHook(() => useAudioPlayer(tracks))

    act(() => {
      result.current.playTrack(tracks[0])
    })

    expect(result.current.currentIndex).toBe(0)
    expect(result.current.currentTrack).toEqual(tracks[0])
    expect(result.current.isPlaying).toBe(true)
  })

  it('播放与暂停切换', () => {
    const { result } = renderHook(() => useAudioPlayer(tracks))

    act(() => {
      result.current.playTrack(tracks[0])
    })
    act(() => {
      result.current.togglePlay()
    })
    expect(result.current.isPlaying).toBe(false)

    act(() => {
      result.current.togglePlay()
    })
    expect(result.current.isPlaying).toBe(true)
  })

  it('切换上一首和下一首', () => {
    const { result } = renderHook(() => useAudioPlayer(tracks))

    act(() => {
      result.current.playTrack(tracks[0])
    })
    act(() => {
      result.current.next()
    })
    expect(result.current.currentIndex).toBe(1)

    act(() => {
      result.current.prev()
    })
    expect(result.current.currentIndex).toBe(0)
  })

  it('拖动进度跳转', () => {
    const { result } = renderHook(() => useAudioPlayer(tracks))

    act(() => {
      result.current.playTrack(tracks[0])
    })
    act(() => {
      result.current.seek(30)
    })

    expect(result.current.progress).toBe(30)
    expect(result.current.audioRef.current.currentTime).toBe(30)
  })

  it('调节音量', () => {
    const { result } = renderHook(() => useAudioPlayer(tracks))

    act(() => {
      result.current.playTrack(tracks[0])
    })
    act(() => {
      result.current.setVolume(0.4)
    })

    expect(result.current.volume).toBe(0.4)
    expect(result.current.audioRef.current.volume).toBe(0.4)
  })

  it('播放结束自动下一首', () => {
    const { result } = renderHook(() => useAudioPlayer(tracks))

    act(() => {
      result.current.playTrack(tracks[0])
    })
    act(() => {
      result.current.audioRef.current.dispatchEvent(new Event('ended'))
    })

    expect(result.current.currentIndex).toBe(1)
    expect(result.current.isPlaying).toBe(true)
  })

  it('最后一首结束停止播放', () => {
    const { result } = renderHook(() => useAudioPlayer(tracks))

    act(() => {
      result.current.playTrack(tracks[1])
    })
    act(() => {
      result.current.audioRef.current.dispatchEvent(new Event('ended'))
    })

    expect(result.current.currentIndex).toBe(1)
    expect(result.current.isPlaying).toBe(false)
    expect(result.current.progress).toBe(0)
  })
})
