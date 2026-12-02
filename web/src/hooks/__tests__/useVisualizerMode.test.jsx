import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useVisualizerMode, STORAGE_KEY } from '../useVisualizerMode.js'

beforeEach(() => {
  window.localStorage.clear()
})

describe('useVisualizerMode', () => {
  it('默认使用频谱模式', () => {
    const { result } = renderHook(() => useVisualizerMode())
    expect(result.current.mode).toBe('spectrum')
  })

  it('读取本地存储中的波形选择', () => {
    window.localStorage.setItem(STORAGE_KEY, 'wave')
    const { result } = renderHook(() => useVisualizerMode())
    expect(result.current.mode).toBe('wave')
  })

  it('切换模式并写入本地存储', () => {
    const { result } = renderHook(() => useVisualizerMode())

    act(() => {
      result.current.setMode('wave')
    })

    expect(result.current.mode).toBe('wave')
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe('wave')
  })

  it('非法存储值回退为频谱模式', () => {
    window.localStorage.setItem(STORAGE_KEY, 'unknown')
    const { result } = renderHook(() => useVisualizerMode())
    expect(result.current.mode).toBe('spectrum')
  })

  it('忽略非法的模式设置', () => {
    const { result } = renderHook(() => useVisualizerMode())

    act(() => {
      result.current.setMode('bars')
    })

    expect(result.current.mode).toBe('spectrum')
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull()
  })
})
