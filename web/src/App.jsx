import { useEffect, useState } from 'react'
import TrackList from './components/TrackList.jsx'
import SearchPanel from './components/SearchPanel.jsx'
import PlayerControls from './components/PlayerControls.jsx'
import Visualizer from './components/Visualizer.jsx'
import { useAudioPlayer } from './hooks/useAudioPlayer.js'
import { getTracks } from './api.js'

export default function App() {
  const [tracks, setTracks] = useState([])
  const [loading, setLoading] = useState(true)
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
          <h2 className="panel-title">音频律动</h2>
          <Visualizer player={player} />
        </section>
        <PlayerControls player={player} />
        <SearchPanel onDownloaded={loadTracks} />
        <TrackList tracks={tracks} loading={loading} onPlay={player.playTrack} />
      </main>
    </div>
  )
}
