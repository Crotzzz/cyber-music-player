import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { searchMusic, downloadMusic } from '../../api.js'
import SearchPanel from '../SearchPanel.jsx'

vi.mock('../../api.js', () => ({
  searchMusic: vi.fn(),
  downloadMusic: vi.fn()
}))

const oneTrack = {
  id: '1',
  title: 'Neon Night',
  artist: 'Artist',
  duration: 100,
  downloadUrl: 'https://cdn.example.com/d.mp3'
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('SearchPanel', () => {
  it('搜索成功展示结果', async () => {
    searchMusic.mockResolvedValue({ tracks: [oneTrack], message: '' })
    render(<SearchPanel onDownloaded={vi.fn()} />)

    await userEvent.type(screen.getByPlaceholderText(/搜索免版税音乐/), 'neon')
    await userEvent.click(screen.getByRole('button', { name: '搜索' }))

    expect(await screen.findByText('Neon Night')).toBeInTheDocument()
    expect(searchMusic).toHaveBeenCalledWith('neon')
  })

  it('空关键词提示输入且不调用接口', async () => {
    render(<SearchPanel onDownloaded={vi.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: '搜索' }))

    expect(screen.getByText('请输入搜索关键词')).toBeInTheDocument()
    expect(searchMusic).not.toHaveBeenCalled()
  })

  it('下载成功后提示并通知刷新曲库', async () => {
    searchMusic.mockResolvedValue({ tracks: [oneTrack], message: '' })
    downloadMusic.mockResolvedValue({ track: { file: 'Neon Night-Artist-1.mp3' } })
    const onDownloaded = vi.fn()

    render(<SearchPanel onDownloaded={onDownloaded} />)
    await userEvent.type(screen.getByPlaceholderText(/搜索免版税音乐/), 'neon')
    await userEvent.click(screen.getByRole('button', { name: '搜索' }))
    await userEvent.click(await screen.findByRole('button', { name: '下载' }))

    expect(await screen.findByText(/已下载/)).toBeInTheDocument()
    expect(onDownloaded).toHaveBeenCalled()
  })

  it('下载失败展示错误提示', async () => {
    searchMusic.mockResolvedValue({ tracks: [oneTrack], message: '' })
    downloadMusic.mockRejectedValue(new Error('该曲目已存在，无需重复下载'))

    render(<SearchPanel onDownloaded={vi.fn()} />)
    await userEvent.type(screen.getByPlaceholderText(/搜索免版税音乐/), 'neon')
    await userEvent.click(screen.getByRole('button', { name: '搜索' }))
    await userEvent.click(await screen.findByRole('button', { name: '下载' }))

    expect(await screen.findByText(/已存在/)).toBeInTheDocument()
  })

  it('标题显示 ccMixter 且不再包含 Jamendo', () => {
    render(<SearchPanel onDownloaded={vi.fn()} />)

    expect(screen.getByText(/ccMixter/)).toBeInTheDocument()
    expect(screen.queryByText(/Jamendo/)).not.toBeInTheDocument()
  })

  it('点击搜索说明展开内容，再次点击收起', async () => {
    render(<SearchPanel onDownloaded={vi.fn()} />)

    const toggle = screen.getByRole('button', { name: /搜索说明/ })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText(/为什么搜不到热门歌曲/)).not.toBeInTheDocument()

    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(/为什么搜不到热门歌曲/)).toBeInTheDocument()
    expect(screen.getByText(/electronic/)).toBeInTheDocument()
    expect(screen.getByText(/Noncommercial/)).toBeInTheDocument()
    expect(screen.getByText(/自动识别/)).toBeInTheDocument()

    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText(/为什么搜不到热门歌曲/)).not.toBeInTheDocument()
  })
})
