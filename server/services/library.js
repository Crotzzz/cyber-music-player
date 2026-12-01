import fs from 'node:fs/promises'
import path from 'node:path'
import { parseFile } from 'music-metadata'
import { config } from '../config.js'

export const AUDIO_EXTENSIONS = new Set(['.mp3', '.flac', '.wav', '.ogg', '.m4a', '.aac'])

export async function scanLibrary(musicDir = config.musicDir) {
  let entries
  try {
    entries = await fs.readdir(musicDir, { withFileTypes: true })
  } catch (err) {
    if (err.code === 'ENOENT') return []
    throw err
  }

  const tracks = []
  for (const entry of entries) {
    if (!entry.isFile()) continue
    const ext = path.extname(entry.name).toLowerCase()
    if (!AUDIO_EXTENSIONS.has(ext)) continue

    const track = await buildTrack(musicDir, entry.name)
    if (track) tracks.push(track)
  }

  return tracks.sort((a, b) => a.title.localeCompare(b.title, 'zh-CN'))
}

async function buildTrack(musicDir, fileName) {
  const filePath = path.join(musicDir, fileName)
  const fallbackTitle = path.basename(fileName, path.extname(fileName))

  try {
    const metadata = await parseFile(filePath)
    if (!metadata.format.container && !metadata.format.codec) {
      // 无法识别出任何音频格式：视为损坏或不支持的文件
      return null
    }
    return {
      id: fileName,
      file: fileName,
      title: metadata.common.title || fallbackTitle,
      artist: metadata.common.artist || '未知艺术家',
      duration: Math.round(metadata.format.duration || 0),
      url: `/music/${encodeURIComponent(fileName)}`
    }
  } catch {
    // 损坏或不支持的音频文件：跳过，不影响其他曲目
    return null
  }
}
