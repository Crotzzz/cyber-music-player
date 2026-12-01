import { Router } from 'express'
import fs from 'node:fs/promises'
import fsSync from 'node:fs'
import path from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { config } from '../config.js'

const AUDIO_EXTENSIONS = new Set(['.mp3', '.flac', '.wav', '.ogg', '.m4a', '.aac'])

const EXT_BY_CONTENT_TYPE = {
  'audio/mpeg': '.mp3',
  'audio/mp3': '.mp3',
  'audio/flac': '.flac',
  'audio/wav': '.wav',
  'audio/ogg': '.ogg',
  'audio/mp4': '.m4a'
}

function sanitizePart(value, fallback) {
  const cleaned = String(value || '')
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, 60)
  return cleaned || fallback
}

function pickExtension(downloadUrl, contentType) {
  try {
    const ext = path.extname(new URL(downloadUrl).pathname).toLowerCase()
    if (AUDIO_EXTENSIONS.has(ext)) return ext
  } catch {
    // URL 非法时继续按 content-type 推断
  }
  const type = String(contentType || '').split(';')[0].trim().toLowerCase()
  return EXT_BY_CONTENT_TYPE[type] || '.mp3'
}

export function createDownloadRouter({ musicDir = config.musicDir, fetchImpl = fetch } = {}) {
  const router = Router()

  router.post('/download', async (req, res) => {
    const { trackId, title, artist, downloadUrl } = req.body || {}
    if (!downloadUrl || !title) {
      return res.status(400).json({
        error: { code: 'INVALID_INPUT', message: '缺少必要参数：title 与 downloadUrl' }
      })
    }

    const downloadHeaders = {}
    try {
      downloadHeaders.Referer = `${new URL(downloadUrl).origin}/`
    } catch {
      // 非法 URL 时交由下面的 fetch 处理
    }

    let response
    try {
      response = await fetchImpl(downloadUrl, { headers: downloadHeaders })
    } catch {
      return res.status(502).json({
        error: { code: 'DOWNLOAD_FAILED', message: '下载失败：无法连接音乐源' }
      })
    }

    if (!response.ok) {
      return res.status(502).json({
        error: { code: 'DOWNLOAD_FAILED', message: '下载失败：音乐源返回错误' }
      })
    }

    const ext = pickExtension(downloadUrl, response.headers.get('content-type'))
    const safeTitle = sanitizePart(title, '未命名曲目')
    const safeArtist = sanitizePart(artist, '未知艺术家')
    const safeId = sanitizePart(trackId, '')
    const baseName = safeId ? `${safeTitle}-${safeArtist}-${safeId}` : `${safeTitle}-${safeArtist}`
    const fileName = `${baseName}${ext}`
    const targetPath = path.join(musicDir, fileName)
    const partPath = `${targetPath}.part`

    await fs.mkdir(musicDir, { recursive: true })

    if (fsSync.existsSync(targetPath)) {
      return res.status(409).json({
        error: { code: 'ALREADY_EXISTS', message: '该曲目已存在，无需重复下载' }
      })
    }

    try {
      if (!response.body) throw new Error('响应中没有可读取的音频数据')
      await pipeline(Readable.fromWeb(response.body), fsSync.createWriteStream(partPath))
      if (!fsSync.existsSync(partPath) || fsSync.statSync(partPath).size === 0) {
        throw new Error('下载内容为空')
      }
      await fs.rename(partPath, targetPath)
    } catch {
      await fs.rm(partPath, { force: true })
      return res.status(502).json({
        error: { code: 'DOWNLOAD_FAILED', message: '下载失败，请稍后重试' }
      })
    }

    res.json({
      track: {
        id: fileName,
        file: fileName,
        title: safeTitle,
        artist: safeArtist,
        url: `/music/${encodeURIComponent(fileName)}`
      }
    })
  })

  return router
}
