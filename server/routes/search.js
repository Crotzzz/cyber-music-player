import { Router } from 'express'
import { searchTracks, CcMixterError } from '../services/ccmixter.js'

export function createSearchRouter({ fetchImpl = fetch } = {}) {
  const router = Router()

  router.get('/search', async (req, res, next) => {
    const q = String(req.query.q || '').trim()
    if (!q) {
      return res.status(400).json({
        error: { code: 'EMPTY_QUERY', message: '请输入搜索关键词' }
      })
    }

    try {
      const tracks = await searchTracks(q, { fetchImpl })
      res.json({ tracks, message: tracks.length === 0 ? '未找到相关音乐' : '' })
    } catch (err) {
      if (err instanceof CcMixterError) {
        return res.status(502).json({ error: { code: err.code, message: err.message } })
      }
      next(err)
    }
  })

  return router
}
