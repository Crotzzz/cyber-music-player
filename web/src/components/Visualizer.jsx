import { useEffect, useRef } from 'react'
import { useVisualizer } from '../hooks/useVisualizer.js'

const BAR_COUNT = 32
const UNIT = 4
const WAVE_STEP = 1
const WAVE_GAIN = 2.4
const WAVE_SMOOTHING = 0.15
const COLOR_LOW = '#00f0ff'
const COLOR_MID = '#ff2bd6'
const COLOR_HIGH = '#ffe600'
const COLOR_PEAK = '#f5ffff'
const CANVAS_BG = '#04050c'
const SPECTRUM_TRAIL = 'rgba(4, 5, 12, 0.42)'
const WAVE_TRAIL = 'rgba(4, 5, 12, 0.7)'

function colorForRatio(ratio) {
  if (ratio < 0.4) return COLOR_LOW
  if (ratio < 0.75) return COLOR_MID
  return COLOR_HIGH
}

function drawBackdrop(ctx, width, height, trailColor) {
  // 半透明底色形成拖尾
  ctx.fillStyle = trailColor
  ctx.fillRect(0, 0, width, height)

  // 像素网格
  ctx.strokeStyle = 'rgba(0, 240, 255, 0.1)'
  ctx.lineWidth = 1
  for (let x = 0; x <= width; x += 16) {
    ctx.beginPath()
    ctx.moveTo(x + 0.5, 0)
    ctx.lineTo(x + 0.5, height)
    ctx.stroke()
  }
  for (let y = 0; y <= height; y += 16) {
    ctx.beginPath()
    ctx.moveTo(0, y + 0.5)
    ctx.lineTo(width, y + 0.5)
    ctx.stroke()
  }
}

function drawScanlines(ctx, width, height) {
  // 每 4px 一条暗扫描线，强化像素分段感
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)'
  for (let y = 0; y < height; y += 4) {
    ctx.fillRect(0, y + 2, width, 1)
  }
}

function drawSpectrum(ctx, analyser, data, peaks, width, height) {
  analyser.getByteFrequencyData(data)

  const step = Math.max(1, Math.floor(data.length / BAR_COUNT))
  const slot = width / BAR_COUNT
  const barWidth = slot - 2

  for (let i = 0; i < BAR_COUNT; i += 1) {
    const value = data[i * step] / 255
    const quantized = Math.floor((value * (height - 8)) / UNIT) * UNIT
    const barHeight = Math.max(UNIT, quantized)
    const x = Math.round(i * slot) + 1

    ctx.fillStyle = colorForRatio(i / BAR_COUNT)
    ctx.fillRect(x, height - barHeight, barWidth, barHeight)

    // 柱顶高光
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)'
    ctx.fillRect(x, height - barHeight, barWidth, 2)

    // 峰值帽缓慢下落
    peaks[i] = Math.max(barHeight, (peaks[i] || 0) - 1.5)
    ctx.fillStyle = COLOR_PEAK
    ctx.fillRect(x, Math.max(0, Math.round(height - peaks[i] - 3)), barWidth, 2)
  }
}

function drawWave(ctx, analyser, data, width, height, state) {
  analyser.getByteTimeDomainData(data)

  const center = Math.round(height / 2)
  const amplitude = height / 2 - 8
  const lastIndex = data.length - 1

  // 中心参考线
  ctx.fillStyle = 'rgba(0, 240, 255, 0.22)'
  ctx.fillRect(0, center, width, 1)

  for (let x = 0; x < width; x += WAVE_STEP) {
    const sampleIndex = Math.floor((x / (width - WAVE_STEP)) * lastIndex)
    const raw = (data[sampleIndex] - 128) / 128
    const target = Math.max(-1, Math.min(1, raw * WAVE_GAIN))

    // 时间平滑，让波形变化更平缓
    const slot = Math.floor(x / WAVE_STEP)
    state[slot] += (target - state[slot]) * WAVE_SMOOTHING
    const y = Math.round((center + state[slot] * amplitude) / 2) * 2

    ctx.fillStyle = colorForRatio(x / width)
    ctx.fillRect(x, y, WAVE_STEP, 2)
  }
}

export default function Visualizer({ player, mode = 'spectrum' }) {
  const canvasRef = useRef(null)
  const peaksRef = useRef(new Float32Array(BAR_COUNT))
  const { ensureAnalyser, supported } = useVisualizer(player.audioRef)

  useEffect(() => {
    if (!player.isPlaying) return

    const analyser = ensureAnalyser()
    if (!analyser) return

    analyser.context.resume?.()

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const { width, height } = canvas
    const isWave = mode === 'wave'
    const data = new Uint8Array(isWave ? analyser.fftSize : analyser.frequencyBinCount)
    const waveState = new Float32Array(Math.ceil(width / WAVE_STEP))
    const peaks = peaksRef.current
    let frameId

    // 切换模式或恢复播放时先清一帧，避免残留画面
    ctx.fillStyle = CANVAS_BG
    ctx.fillRect(0, 0, width, height)

    const draw = () => {
      drawBackdrop(ctx, width, height, isWave ? WAVE_TRAIL : SPECTRUM_TRAIL)
      if (isWave) {
        drawWave(ctx, analyser, data, width, height, waveState)
      } else {
        drawSpectrum(ctx, analyser, data, peaks, width, height)
      }
      drawScanlines(ctx, width, height)
      frameId = requestAnimationFrame(draw)
    }

    draw()
    return () => cancelAnimationFrame(frameId)
  }, [player.isPlaying, mode, ensureAnalyser])

  if (!supported) {
    return <p className="hint">当前环境不支持音频可视化，播放功能不受影响</p>
  }

  return (
    <canvas
      ref={canvasRef}
      className="visualizer-canvas"
      width={320}
      height={120}
      aria-label="音频律动可视化"
    />
  )
}
