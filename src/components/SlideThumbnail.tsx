import { useEffect, useRef } from 'react'
import type { Slide } from '../types/editor'
import { preloadSlideImages } from '../utils/imageCache'
import { renderSingleSlide } from '../utils/slideRenderer'

interface SlideThumbnailProps {
  slide: Slide
  width?: number
  height?: number
  className?: string
}

export function SlideThumbnail({
  slide,
  width = 90,
  height = 160,
  className = '',
}: SlideThumbnailProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    let active = true
    const render = () => {
      if (!active || !canvasRef.current) return
      const ctx = canvasRef.current.getContext('2d')
      if (!ctx) return
      const sampleTime = Math.min(slide.durationSec * 0.65, Math.max(0.8, slide.durationSec * 0.5))
      renderSingleSlide(ctx, slide, width, height, sampleTime, null)
    }

    render()
    void preloadSlideImages([slide]).then(() => {
      render()
    })

    return () => {
      active = false
    }
  }, [slide, width, height])

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={`block bg-white ${className}`}
    />
  )
}
