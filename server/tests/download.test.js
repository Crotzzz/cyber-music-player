import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import request from 'supertest'
import { createApp } from '../app.js'

let dir

beforeEach(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), 'cmp-dl-'))
})

afterEach(async () => {
  await fs.rm(dir, { recursive: true, force: true })
})

function audioResponse(bytes = 'fake-mp3-data', contentType = 'audio/mpeg') {
  return new Response(bytes, { status: 200, headers: { 'content-type': contentType } })
}

const payload = {
  trackId: '42',
  title: 'Neon Night',
  artist: 'Artist',
  downloadUrl: 'https://cdn.example.com/track/42'
}

describe('POST /api/download', () => {
  it('下载成功写入文件且不残留临时文件', async () => {
    const app = createApp({ musicDir: dir, fetchImpl: async () => audioResponse() })

    const res = await request(app).post('/api/download').send(payload).expect(200)

    expect(res.body.track.file).toMatch(/\.mp3$/)
    const files = await fs.readdir(dir)
    expect(files).toEqual([res.body.track.file])
    expect(await fs.readFile(path.join(dir, res.body.track.file), 'utf8')).toBe('fake-mp3-data')
  })

  it('下载失败时返回错误并清理临时文件', async () => {
    const app = createApp({
      musicDir: dir,
      fetchImpl: async () => {
        throw new Error('network down')
      }
    })

    const res = await request(app).post('/api/download').send(payload).expect(502)

    expect(res.body.error.code).toBe('DOWNLOAD_FAILED')
    expect(await fs.readdir(dir)).toEqual([])
  })

  it('重复下载提示已存在且不重复保存', async () => {
    const app = createApp({ musicDir: dir, fetchImpl: async () => audioResponse() })

    await request(app).post('/api/download').send(payload).expect(200)
    const res = await request(app).post('/api/download').send(payload).expect(409)

    expect(res.body.error.code).toBe('ALREADY_EXISTS')
    expect(await fs.readdir(dir)).toHaveLength(1)
  })

  it('缺少必要参数时返回输入错误', async () => {
    const app = createApp({ musicDir: dir })

    const res = await request(app).post('/api/download').send({ title: 'T' }).expect(400)

    expect(res.body.error.code).toBe('INVALID_INPUT')
  })
})
