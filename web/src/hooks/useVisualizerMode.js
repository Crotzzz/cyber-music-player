import { useCallback, useState } from 'react'

export const VISUALIZER_MODES = ['spectrum', 'wave']
export const STORAGE_KEY = 'cmp-visualizer-mode'
export const DEFAULT_MODE = 'spectrum'

function readStoredMode() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return VISUALIZER_MODES.includes(stored) ? stored : DEFAULT_MODE
  } catch {
    return DEFAULT_MODE
  }
}

export function useVisualizerMode() {
  const [mode, setModeState] = useState(readStoredMode)

  const setMode = useCallback((next) => {
    if (!VISUALIZER_MODES.includes(next)) return
    setModeState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // 隐私模式等场景写入失败时，仅当前会话生效
    }
  }, [])

  return { mode, setMode }
}
