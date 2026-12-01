import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import request from 'supertest'
import { createApp } from '../app.js'
import { makeWav } from './helpers/audio.js'

let dir
let app

beforeEach(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), 'cmp-tracks-'))
  app = createApp({ musicDir: dir })
})

afterEach(async () => {
  await fs.rm(dir, { recursive: true, force: true })
})

describe('GET /api/tracks', () => {
  it('返回曲目列表且音频 URL 可访问', async () => {
    await fs.writeFile(path.join(dir, 'sample.wav'), makeWav())

    const res = await request(app).get('/api/tracks').expect(200)

    expect(res.body.tracks).toHaveLength(1)
    expect(res.body.tracks[0].title).toBe('sample')

    const audio = await request(app).get(res.body.tracks[0].url).expect(200)
    expect(audio.headers['content-type']).toMatch(/audio\/wav/)
  })

  it('空目录返回空列表', async () => {
    const res = await request(app).get('/api/tracks').expect(200)
    expect(res.body.tracks).toEqual([])
  })
})
