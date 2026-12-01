export function makeWav({ seconds = 0.2, sampleRate = 8000 } = {}) {
  const numSamples = Math.floor(seconds * sampleRate)
  const dataSize = numSamples * 2
  const buffer = Buffer.alloc(44 + dataSize)

  buffer.write('RIFF', 0, 'ascii')
  buffer.writeUInt32LE(36 + dataSize, 4)
  buffer.write('WAVE', 8, 'ascii')
  buffer.write('fmt ', 12, 'ascii')
  buffer.writeUInt32LE(16, 16)
  buffer.writeUInt16LE(1, 20)
  buffer.writeUInt16LE(1, 22)
  buffer.writeUInt32LE(sampleRate, 24)
  buffer.writeUInt32LE(sampleRate * 2, 28)
  buffer.writeUInt16LE(2, 32)
  buffer.writeUInt16LE(16, 34)
  buffer.write('data', 36, 'ascii')
  buffer.writeUInt32LE(dataSize, 40)

  return buffer
}

function infoSubchunk(id, text) {
  const raw = Buffer.from(text + '\0', 'latin1')
  const padded = raw.length % 2 === 0 ? raw : Buffer.concat([raw, Buffer.alloc(1)])
  const chunk = Buffer.alloc(8 + padded.length)
  chunk.write(id, 0, 'ascii')
  chunk.writeUInt32LE(padded.length, 4)
  padded.copy(chunk, 8)
  return chunk
}

export function makeWavWithTags({ title, artist, seconds = 0.2, sampleRate = 8000 } = {}) {
  const info = Buffer.concat([
    Buffer.from('INFO', 'ascii'),
    infoSubchunk('INAM', title || ''),
    infoSubchunk('IART', artist || '')
  ])
  const listChunk = Buffer.alloc(8 + info.length)
  listChunk.write('LIST', 0, 'ascii')
  listChunk.writeUInt32LE(info.length, 4)
  info.copy(listChunk, 8)

  const numSamples = Math.floor(seconds * sampleRate)
  const dataSize = numSamples * 2
  const fmt = Buffer.alloc(24)
  fmt.write('fmt ', 0, 'ascii')
  fmt.writeUInt32LE(16, 4)
  fmt.writeUInt16LE(1, 8)
  fmt.writeUInt16LE(1, 10)
  fmt.writeUInt32LE(sampleRate, 12)
  fmt.writeUInt32LE(sampleRate * 2, 16)
  fmt.writeUInt16LE(2, 20)
  fmt.writeUInt16LE(16, 22)

  const data = Buffer.alloc(8 + dataSize)
  data.write('data', 0, 'ascii')
  data.writeUInt32LE(dataSize, 4)

  const body = Buffer.concat([Buffer.from('WAVE', 'ascii'), fmt, listChunk, data])
  const header = Buffer.alloc(8)
  header.write('RIFF', 0, 'ascii')
  header.writeUInt32LE(body.length, 4)

  return Buffer.concat([header, body])
}
