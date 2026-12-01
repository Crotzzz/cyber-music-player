function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00'
  const total = Math.floor(seconds)
  const minutes = Math.floor(total / 60)
  const rest = String(total % 60).padStart(2, '0')
  return `${minutes}:${rest}`
}

export default function PlayerControls({ player }) {
  const {
    currentTrack,
    isPlaying,
    progress,
    duration,
    volume,
    togglePlay,
    next,
    prev,
    seek,
    setVolume
  } = player

  return (
    <section className="panel player-panel">
      <h2 className="panel-title">播放控制</h2>
      {currentTrack ? (
        <>
          <div className="now-playing">
            <span className="track-title">{currentTrack.title}</span>
            <span className="track-artist">{currentTrack.artist}</span>
          </div>
          <div className="player-buttons">
            <button type="button" className="neon-button" onClick={prev}>
              上一首
            </button>
            <button type="button" className="neon-button play-toggle" onClick={togglePlay}>
              {isPlaying ? '暂停' : '播放'}
            </button>
            <button type="button" className="neon-button" onClick={next}>
              下一首
            </button>
          </div>
          <div className="player-progress">
            <span className="time">{formatTime(progress)}</span>
            <input
              type="range"
              min="0"
              max={duration || 0}
              step="0.1"
              value={Math.min(progress, duration || 0)}
              onChange={(event) => seek(Number(event.target.value))}
              aria-label="播放进度"
            />
            <span className="time">{formatTime(duration)}</span>
          </div>
          <label className="player-volume">
            <span>音量</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(event) => setVolume(Number(event.target.value))}
              aria-label="音量"
            />
          </label>
        </>
      ) : (
        <p className="hint">尚未选择曲目，从曲库点击播放</p>
      )}
    </section>
  )
}
