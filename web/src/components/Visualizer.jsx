import { useEffect, useRef } from 'react'
import { useVisualizer } from '../hooks/useVisualizer.js'

const BAR_COLORS = ['#00f0ff', '#7c4dff', '#ff2bd6']

export default function Visualizer({ player }) {
  const canvasRef = useRef(null)
  const { ensureAnalyser, supported } = useVisualizer(player.audioRef)

  useEffect(() => {
    if (!player.isPlaying) return

    const analyser = ensureAnalyser()
    if (!analyser) return

    analyser.context.resume?.()
    const data = new Uint8Array(analyser.frequencyBinCount)
    let frameId

    const draw = () => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      const { width, height } = canvas
      analyser.getByteFrequencyData(data)

      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = 'rgba(5, 6, 15, 0.6)'
      ctx.fillRect(0, 0, width, height)

      const barCount = 64
      const step = Math.floor(data.length / barCount) || 1
      const barWidth = width / barCount

      for (let i = 0; i < barCount; i += 1) {
        const value = data[i * step] / 255
        const barHeight = Math.max(2, value * height * 0.92)
        const color = BAR_COLORS[i % BAR_COLORS.length]
        ctx.fillStyle = color
        ctx.shadowColor = color
        ctx.shadowBlur = 12
        ctx.fillRect(i * barWidth + 2, height - barHeight, Math.max(2, barWidth - 4), barHeight)
      }
      ctx.shadowBlur = 0

      frameId = requestAnimationFrame(draw)
    }

    draw()
    return () => cancelAnimationFrame(frameId)
  }, [player.isPlaying, ensureAnalyser])

  if (!supported) {
    return <p className="hint">当前环境不支持音频可视化，播放功能不受影响</p>
  }

  return (
    <canvas
      ref={canvasRef}
      className="visualizer-canvas"
      width={1000}
      height={360}
      aria-label="音频频谱可视化"
    />
  )
}
