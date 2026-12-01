import { describe, it, expect } from 'vitest'
import { readConfig } from '../config.js'

describe('config', () => {
  it('默认音乐目录为项目根下的 music', () => {
    const cfg = readConfig({})
    expect(cfg.musicDir.endsWith('music')).toBe(true)
  })

  it('支持通过 MUSIC_DIR 覆盖音乐目录', () => {
    const cfg = readConfig({ MUSIC_DIR: 'custom-music' })
    expect(cfg.musicDir.endsWith('custom-music')).toBe(true)
  })

  it('端口缺省为 3001', () => {
    expect(readConfig({}).port).toBe(3001)
  })
})
