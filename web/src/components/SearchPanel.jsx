import { useState } from 'react'
import { searchMusic, downloadMusic } from '../api.js'

export default function SearchPanel({ onDownloaded }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState({ type: '', message: '' })
  const [showHelp, setShowHelp] = useState(false)

  async function handleSearch(event) {
    event.preventDefault()
    const q = query.trim()
    if (!q) {
      setStatus({ type: 'error', message: '请输入搜索关键词' })
      return
    }

    setLoading(true)
    setStatus({ type: '', message: '' })
    try {
      const data = await searchMusic(q)
      setResults(data.tracks || [])
      if (!data.tracks || data.tracks.length === 0) {
        setStatus({ type: 'info', message: data.message || '未找到相关音乐' })
      }
    } catch (err) {
      setResults([])
      setStatus({ type: 'error', message: err.message })
    } finally {
      setLoading(false)
    }
  }

  async function handleDownload(track) {
    setStatus({ type: 'info', message: `正在下载：${track.title}` })
    try {
      await downloadMusic(track)
      setStatus({ type: 'success', message: `已下载：${track.title}` })
      onDownloaded?.()
    } catch (err) {
      setStatus({ type: 'error', message: err.message })
    }
  }

  return (
    <section className="panel search-panel">
      <div className="panel-heading">
        <h2 className="panel-title">在线搜索 · ccMixter</h2>
        <button
          type="button"
          className="help-toggle"
          aria-expanded={showHelp}
          aria-controls="search-help"
          onClick={() => setShowHelp((value) => !value)}
        >
          搜索说明 {showHelp ? '▲' : '▼'}
        </button>
      </div>

      {showHelp && (
        <div className="search-help" id="search-help">
          <h3>可以搜索</h3>
          <p>独立音乐人的原创、Remix、伴奏、人声素材、器乐演奏。</p>

          <h3>推荐英文关键词（中文关键词搜不到）</h3>
          <ul>
            <li>风格：electronic、hip hop、beat、ambient、chill、rock、jazz、acoustic</li>
            <li>乐器 / 人声：piano、guitar、vocal、a cappella</li>
            <li>也可以直接搜艺术家名字</li>
          </ul>

          <h3>为什么搜不到热门歌曲？</h3>
          <p>
            热门流行歌受唱片公司/版权方保护，不是免费资源，需要付费购买或订阅才能合法收听和使用。
            本应用只接入免费的 Creative Commons 音乐源，所以没有这类歌曲。
          </p>
          <p>
            如需播放热门歌曲，可以自己把音频文件放入后台的 <code>music/</code> 文件夹，本地曲库会自动识别并播放。
          </p>

          <h3>许可证怎么看</h3>
          <ul>
            <li>CC0：可自由使用</li>
            <li>Attribution：使用时需要署名作者</li>
            <li>Noncommercial：仅限非商业用途，商用不行</li>
          </ul>
        </div>
      )}

      <form className="search-form" onSubmit={handleSearch}>
        <input
          className="text-input"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="输入关键词搜索免版税音乐"
          aria-label="搜索关键词"
        />
        <button type="submit" className="neon-button" disabled={loading}>
          {loading ? '搜索中…' : '搜索'}
        </button>
      </form>
      {status.message && (
        <p className={`hint status-${status.type}`} role="status">
          {status.message}
        </p>
      )}
      <ul className="search-results">
        {results.map((track) => (
          <li key={track.id} className="search-item">
            <div className="track-meta">
              <span className="track-title">{track.title}</span>
              <span className="track-artist">{track.artist}</span>
              {track.license && <span className="track-license">{track.license}</span>}
            </div>
            <button type="button" className="neon-button" onClick={() => handleDownload(track)}>
              下载
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
