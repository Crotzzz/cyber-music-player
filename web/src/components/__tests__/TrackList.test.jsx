import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TrackList from '../TrackList.jsx'

const tracks = [
  { id: 'a.mp3', title: 'Neon Night', artist: 'Artist' },
  { id: 'b.mp3', title: 'Cyber Rain', artist: 'Artist' }
]

describe('TrackList', () => {
  it('有数据时渲染曲目列表并可触发播放', async () => {
    const onPlay = vi.fn()
    render(<TrackList tracks={tracks} loading={false} onPlay={onPlay} />)

    expect(screen.getByText('Neon Night')).toBeInTheDocument()
    expect(screen.getByText('Cyber Rain')).toBeInTheDocument()

    await userEvent.click(screen.getAllByRole('button', { name: '播放' })[0])
    expect(onPlay).toHaveBeenCalledWith(tracks[0])
  })

  it('空列表显示空状态提示', () => {
    render(<TrackList tracks={[]} loading={false} />)
    expect(screen.getByText(/曲库为空/)).toBeInTheDocument()
  })

  it('加载中显示加载提示', () => {
    render(<TrackList tracks={[]} loading />)
    expect(screen.getByText(/正在扫描曲库/)).toBeInTheDocument()
  })
})
