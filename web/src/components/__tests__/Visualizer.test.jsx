import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Visualizer from '../Visualizer.jsx'

describe('Visualizer', () => {
  it('不支持 Web Audio 时给出降级提示且不崩溃', () => {
    const player = { audioRef: { current: null }, isPlaying: false }

    render(<Visualizer player={player} />)

    expect(screen.getByText(/不支持音频可视化/)).toBeInTheDocument()
  })

  it('波形模式下不支持 Web Audio 时同样给出降级提示', () => {
    const player = { audioRef: { current: null }, isPlaying: false }

    render(<Visualizer player={player} mode="wave" />)

    expect(screen.getByText(/不支持音频可视化/)).toBeInTheDocument()
  })
})
