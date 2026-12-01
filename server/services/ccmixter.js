const CCMIXTER_API = 'https://ccmixter.org/api/query'

export class CcMixterError extends Error {
  constructor(message, code) {
    super(message)
    this.name = 'CcMixterError'
    this.code = code
  }
}

function pickAudioFile(files) {
  const list = Array.isArray(files) ? files : []
  return (
    list.find((file) => file?.download_url && /\.(mp3|ogg|flac|m4a|wav)$/i.test(file.download_url)) ||
    list.find((file) => file?.download_url) ||
    null
  )
}

function mapUpload(upload) {
  const file = pickAudioFile(upload.files)
  return {
    id: String(upload.upload_id),
    title: upload.upload_name || '未知标题',
    artist: upload.user_name || '未知艺术家',
    license: upload.license_name || '',
    duration: 0,
    downloadUrl: file ? file.download_url : ''
  }
}

export async function searchTracks(query, { limit = 10, fetchImpl = fetch } = {}) {
  const url = new URL(CCMIXTER_API)
  url.searchParams.set('f', 'json')
  url.searchParams.set('search', query)
  url.searchParams.set('limit', String(limit))

  let response
  try {
    response = await fetchImpl(url)
  } catch {
    throw new CcMixterError('无法连接音乐搜索服务，请稍后重试', 'UPSTREAM_UNREACHABLE')
  }

  if (!response.ok) {
    throw new CcMixterError('音乐搜索服务返回错误，请稍后重试', 'UPSTREAM_ERROR')
  }

  let data
  try {
    data = await response.json()
  } catch {
    throw new CcMixterError('音乐搜索服务返回了无法解析的数据', 'UPSTREAM_ERROR')
  }

  if (!Array.isArray(data)) {
    throw new CcMixterError('音乐搜索服务返回了意外的数据', 'UPSTREAM_ERROR')
  }

  return data.filter((item) => pickAudioFile(item.files)).map(mapUpload)
}
