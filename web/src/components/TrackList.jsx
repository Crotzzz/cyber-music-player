export default function TrackList({ tracks, loading, onPlay }) {
  return (
    <section className="panel track-list">
      <h2 className="panel-title">本地曲库</h2>
      {loading ? (
        <p className="hint">正在扫描曲库…</p>
      ) : tracks.length === 0 ? (
        <p className="hint">曲库为空，把音乐文件放入 music/ 文件夹，或使用搜索下载</p>
      ) : (
        <ul className="track-items">
          {tracks.map((track) => (
            <li key={track.id} className="track-item">
              <div className="track-meta">
                <span className="track-title">{track.title}</span>
                <span className="track-artist">{track.artist}</span>
              </div>
              <button type="button" className="neon-button" onClick={() => onPlay?.(track)}>
                播放
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
