import { describe, it, expect } from 'vitest'
import { searchTracks } from '../services/ccmixter.js'

function jsonResponse(body, ok = true) {
  return { ok, json: async () => body, headers: new Headers() }
}

function upload(overrides = {}) {
  return {
    upload_id: 71521,
    upload_name: 'Neon Track',
    user_name: 'Artist',
    license_name: 'Attribution Noncommercial (3.0)',
    files: [{ file_name: 'a.mp3', download_url: 'https://ccmixter.org/content/a.mp3' }],
    ...overrides
  }
}

describe('searchTracks', () => {
  it('映射为精简字段并带上许可证与下载地址', async () => {
    const fetchImpl = async (url) => {
      expect(url.searchParams.get('search')).toBe('electronic')
      expect(url.searchParams.get('f')).toBe('json')
      return jsonResponse([upload()])
    }

    const tracks = await searchTracks('electronic', { fetchImpl })

    expect(tracks).toEqual([
      {
        id: '71521',
        title: 'Neon Track',
        artist: 'Artist',
        license: 'Attribution Noncommercial (3.0)',
        duration: 0,
        downloadUrl: 'https://ccmixter.org/content/a.mp3'
      }
    ])
  })

  it('过滤掉没有可下载音频的条目', async () => {
    const fetchImpl = async () =>
      jsonResponse([
        upload({ upload_id: 1, files: [] }),
        upload({ upload_id: 2 })
      ])

    const tracks = await searchTracks('x', { fetchImpl })

    expect(tracks).toHaveLength(1)
    expect(tracks[0].id).toBe('2')
  })

  it('空结果返回空数组', async () => {
    const fetchImpl = async () => jsonResponse([])
    expect(await searchTracks('nothing', { fetchImpl })).toEqual([])
  })

  it('网络异常时抛出上游不可达错误', async () => {
    const fetchImpl = async () => {
      throw new Error('network down')
    }
    await expect(searchTracks('x', { fetchImpl })).rejects.toMatchObject({
      code: 'UPSTREAM_UNREACHABLE'
    })
  })

  it('返回非数组数据时抛出上游错误', async () => {
    const fetchImpl = async () => jsonResponse({ oops: true })
    await expect(searchTracks('x', { fetchImpl })).rejects.toMatchObject({
      code: 'UPSTREAM_ERROR'
    })
  })
})
