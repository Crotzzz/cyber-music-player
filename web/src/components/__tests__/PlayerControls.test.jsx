import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import PlayerControls from '../PlayerControls.jsx'

function makePlayer(overrides = {}) {
  return {
    currentTrack: { title: 'Neon Night', artist: 'Artist' },
    isPlaying: false,
    progress: 30,
    duration: 120,
    volume: 0.8,
    togglePlay: vi.fn(),
    next: vi.fn(),
    prev: vi.fn(),
    seek: vi.fn(),
    setVolume: vi.fn(),
    ...overrides
  }
}

describe('PlayerControls', () => {
  it('展示当前曲目并响应播放按钮', async () => {
    const player = makePlayer()
    render(<PlayerControls player={player} />)

    expect(screen.getByText('Neon Night')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: '播放' }))
    expect(player.togglePlay).toHaveBeenCalled()
  })

  it('播放中显示暂停按钮并响应切歌', async () => {
    const player = makePlayer({ isPlaying: true })
    render(<PlayerControls player={player} />)

    await userEvent.click(screen.getByRole('button', { name: '暂停' }))
    expect(player.togglePlay).toHaveBeenCalled()

    await userEvent.click(screen.getByRole('button', { name: '下一首' }))
    expect(player.next).toHaveBeenCalled()

    await userEvent.click(screen.getByRole('button', { name: '上一首' }))
    expect(player.prev).toHaveBeenCalled()
  })

  it('拖动进度条触发跳转', () => {
    const player = makePlayer()
    render(<PlayerControls player={player} />)

    fireEvent.change(screen.getByLabelText('播放进度'), { target: { value: '60' } })
    expect(player.seek).toHaveBeenCalledWith(60)
  })

  it('调节音量触发回调', () => {
    const player = makePlayer()
    render(<PlayerControls player={player} />)

    fireEvent.change(screen.getByLabelText('音量'), { target: { value: '0.3' } })
    expect(player.setVolume).toHaveBeenCalledWith(0.3)
  })

  it('未选择曲目时显示提示', () => {
    render(<PlayerControls player={makePlayer({ currentTrack: null })} />)
    expect(screen.getByText(/尚未选择曲目/)).toBeInTheDocument()
  })
})
