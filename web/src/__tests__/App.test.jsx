import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App.jsx'

vi.mock('../api.js', () => ({
  getTracks: vi.fn(() => Promise.resolve({ tracks: [] })),
  searchMusic: vi.fn(),
  downloadMusic: vi.fn()
}))

beforeEach(() => {
  window.localStorage.clear()
})

describe('App 可视化模式切换', () => {
  it('默认频谱，可切换到波形并更新标识', async () => {
    render(<App />)
    await screen.findByText(/曲库为空/)

    const spectrum = screen.getByRole('button', { name: '频谱' })
    const wave = screen.getByRole('button', { name: '波形' })

    expect(spectrum).toHaveAttribute('aria-pressed', 'true')
    expect(wave).toHaveAttribute('aria-pressed', 'false')

    await userEvent.click(wave)

    expect(wave).toHaveAttribute('aria-pressed', 'true')
    expect(spectrum).toHaveAttribute('aria-pressed', 'false')
    expect(window.localStorage.getItem('cmp-visualizer-mode')).toBe('wave')
  })
})
