async function request(path, options) {
  const res = await fetch(path, options)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const message = data?.error?.message || `请求失败（${res.status}）`
    const error = new Error(message)
    error.code = data?.error?.code
    throw error
  }
  return data
}

export function getTracks() {
  return request('/api/tracks')
}

export function searchMusic(query) {
  return request(`/api/search?q=${encodeURIComponent(query)}`)
}

export function downloadMusic(track) {
  return request('/api/download', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      trackId: track.id,
      title: track.title,
      artist: track.artist,
      downloadUrl: track.downloadUrl
    })
  })
}
