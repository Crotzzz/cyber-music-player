import dotenv from 'dotenv'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const projectRoot = path.resolve(__dirname, '..')

dotenv.config({ path: path.join(projectRoot, '.env'), quiet: true })

export function readConfig(env = process.env) {
  const musicDirSetting =
    env.MUSIC_DIR && env.MUSIC_DIR.trim() ? env.MUSIC_DIR.trim() : 'music'
  return {
    port: Number(env.PORT) || 3001,
    musicDir: path.resolve(projectRoot, musicDirSetting)
  }
}

export const config = readConfig()
