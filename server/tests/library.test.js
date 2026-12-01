import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { scanLibrary } from '../services/library.js'
import { makeWav, makeWavWithTags } from './helpers/audio.js'

let dir

beforeEach(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), 'cmp-lib-'))
})

afterEach(async () => {
  await fs.rm(dir, { recursive: true, force: true })
})

describe('scanLibrary', () => {
  it('扫描正常音频并解析曲目信息', async () => {
    await fs.writeFile(path.join(dir, 'song.wav'), makeWav({ seconds: 0.5 }))

    const tracks = await scanLibrary(dir)

    expect(tracks).toHaveLength(1)
    expect(tracks[0].title).toBe('song')
    expect(tracks[0].duration).toBeGreaterThan(0)
    expect(tracks[0].url).toBe('/music/song.wav')
  })

  it('空目录返回空列表', async () => {
    expect(await scanLibrary(dir)).toEqual([])
  })

  it('目录不存在时返回空列表', async () => {
    expect(await scanLibrary(path.join(dir, 'missing'))).toEqual([])
  })

  it('无标签时用文件名回退标题', async () => {
    await fs.writeFile(path.join(dir, '无标签曲目.wav'), makeWav())

    const tracks = await scanLibrary(dir)

    expect(tracks[0].title).toBe('无标签曲目')
  })

  it('损坏文件和非音频文件被跳过，不影响其他曲目', async () => {
    await fs.writeFile(path.join(dir, 'good.wav'), makeWav())
    await fs.writeFile(path.join(dir, 'broken.mp3'), Buffer.from('这不是音频'))
    await fs.writeFile(path.join(dir, 'note.txt'), '忽略我')

    const tracks = await scanLibrary(dir)

    expect(tracks).toHaveLength(1)
    expect(tracks[0].title).toBe('good')
  })

  it('读取内嵌标题与艺术家标签', async () => {
    await fs.writeFile(
      path.join(dir, 'tagged.wav'),
      makeWavWithTags({ title: 'Neon Night', artist: 'Neon Artist' })
    )

    const tracks = await scanLibrary(dir)

    expect(tracks[0].title).toBe('Neon Night')
    expect(tracks[0].artist).toBe('Neon Artist')
  })
})
