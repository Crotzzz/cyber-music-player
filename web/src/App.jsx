import { useEffect, useState } from 'react'
import TrackList from './components/TrackList.jsx'
import SearchPanel from './components/SearchPanel.jsx'
import PlayerControls from './components/PlayerControls.jsx'
import Visualizer from './components/Visualizer.jsx'
import { useAudioPlayer } from './hooks/useAudioPlayer.js'
import { useVisualizerMode } from './hooks/useVisualizerMode.js'
import { getTracks } from './api.js'

const MODE_OPTIONS = [
  { value: 'spectrum', label: '频谱' },
  { value: 'wave', label: '波形' }
]

export default function App() {
  const [tracks, setTracks] = useState([])
  const [loading, setLoading] = useState(true)
  const { mode, setMode } = useVisualizerMode()
  const player = useAudioPlayer(tracks)

  async function loadTracks() {
    setLoading(true)
    try {
      const data = await getTracks()
      setTracks(data.tracks || [])
    } catch {
      setTracks([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTracks()
  }, [])

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">CYBER MUSIC PLAYER</h1>
        <p className="app-subtitle">本地曲库 / 免版税搜索 / 音频律动</p>
      </header>
      <main className="workspace">
        <section className="panel visualizer-panel" aria-label="可视化区域">
          <div className="visualizer-heading">
            <h2 className="panel-title">音频律动</h2>
            <div className="mode-switch" role="group" aria-label="律动形式">
              {MODE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className="mode-button"
                  aria-pressed={mode === option.value}
                  onClick={() => setMode(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <Visualizer player={player} mode={mode} />
        </section>
        <PlayerControls player={player} />
        <SearchPanel onDownloaded={loadTracks} />
        <TrackList tracks={tracks} loading={loading} onPlay={player.playTrack} />
      </main>
    </div>
  )
}
