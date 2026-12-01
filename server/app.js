import express from 'express'
import { config } from './config.js'
import { createTracksRouter } from './routes/tracks.js'
import { createSearchRouter } from './routes/search.js'
import { createDownloadRouter } from './routes/download.js'

export function createApp({ musicDir = config.musicDir, fetchImpl = fetch } = {}) {
  const app = express()
  app.use(express.json())

  app.use('/api', createTracksRouter({ musicDir }))
  app.use('/api', createSearchRouter({ fetchImpl }))
  app.use('/api', createDownloadRouter({ musicDir, fetchImpl }))
  app.use('/music', express.static(musicDir))

  app.use('/api', (req, res) => {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: '接口不存在' } })
  })

  app.use((err, req, res, next) => {
    console.error('[server error]', err.message)
    res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: '服务器内部错误' } })
  })

  return app
}
