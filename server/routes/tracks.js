import { Router } from 'express'
import { scanLibrary } from '../services/library.js'

export function createTracksRouter({ musicDir }) {
  const router = Router()

  router.get('/tracks', async (req, res, next) => {
    try {
      const tracks = await scanLibrary(musicDir)
      res.json({ tracks })
    } catch (err) {
      next(err)
    }
  })

  return router
}
