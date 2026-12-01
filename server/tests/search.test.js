import { describe, it, expect } from 'vitest'
import request from 'supertest'
import { createApp } from '../app.js'

function jsonResponse(body, ok = true) {
  return { ok, json: async () => body, headers: new Headers() }
}

function upload() {
  return {
    upload_id: 1,
    upload_name: 'A',
    user_name: 'B',
    license_name: 'CC BY',
    files: [{ download_url: 'https://ccmixter.org/content/d.mp3' }]
  }
}

describe('GET /api/search', () => {
  it('空关键词提示输入且不发起请求', async () => {
    const app = createApp({
      fetchImpl: async () => {
        throw new Error('不应发起请求')
      }
    })

    const res = await request(app).get('/api/search?q=').expect(400)

    expect(res.body.error.code).toBe('EMPTY_QUERY')
    expect(res.body.error.message).toContain('关键词')
  })

  it('正常关键词返回结果', async () => {
    const app = createApp({ fetchImpl: async () => jsonResponse([upload()]) })

    const res = await request(app).get('/api/search?q=neon').expect(200)

    expect(res.body.tracks).toHaveLength(1)
    expect(res.body.tracks[0].title).toBe('A')
    expect(res.body.tracks[0].license).toBe('CC BY')
  })

  it('无结果时返回空列表与提示', async () => {
    const app = createApp({ fetchImpl: async () => jsonResponse([]) })

    const res = await request(app).get('/api/search?q=nothing').expect(200)

    expect(res.body.tracks).toEqual([])
    expect(res.body.message).toBe('未找到相关音乐')
  })

  it('上游不可达时返回可读错误', async () => {
    const app = createApp({
      fetchImpl: async () => {
        throw new Error('network down')
      }
    })

    const res = await request(app).get('/api/search?q=neon').expect(502)

    expect(res.body.error.code).toBe('UPSTREAM_UNREACHABLE')
    expect(res.body.error.message).toContain('无法连接')
  })
})
