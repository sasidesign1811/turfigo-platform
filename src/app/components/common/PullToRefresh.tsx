import React, { useEffect, useRef, useState } from 'react'
import { Loader2, ArrowDown } from 'lucide-react'
import { haptic } from '../../lib/native'

interface Props {
  onRefresh: () => Promise<void> | void
  className?: string
  /** When this value changes (e.g. the active screen), scroll back to the top like a native push/tab switch. */
  scrollResetKey?: string
  children: React.ReactNode
}

const THRESHOLD = 72
const MAX_PULL = 110

/**
 * Native-style pull-to-refresh scroll container. Only engages on touch devices
 * when the list is scrolled to the very top; wheel/mouse scrolling is untouched.
 */
export const PullToRefresh: React.FC<Props> = ({ onRefresh, className = '', scrollResetKey, children }) => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    ref.current?.scrollTo({ top: 0 })
  }, [scrollResetKey])

  const startY = useRef<number | null>(null)
  const pullRef = useRef(0)
  const [pull, setPullState] = useState(0)
  const setPull = (v: number) => {
    pullRef.current = v
    setPullState(v)
  }
  const [refreshing, setRefreshing] = useState(false)

  const onTouchStart = (e: React.TouchEvent) => {
    if (refreshing) return
    if ((ref.current?.scrollTop ?? 1) <= 0) startY.current = e.touches[0].clientY
  }

  const onTouchMove = (e: React.TouchEvent) => {
    if (startY.current === null || refreshing) return
    const dy = e.touches[0].clientY - startY.current
    if (dy <= 0) {
      setPull(0)
      return
    }
    // rubber-band resistance
    setPull(Math.min(MAX_PULL, dy * 0.5))
  }

  const onTouchEnd = async () => {
    if (startY.current === null) return
    startY.current = null
    if (pullRef.current >= THRESHOLD) {
      haptic(12)
      setRefreshing(true)
      setPull(THRESHOLD)
      try {
        await onRefresh()
      } finally {
        setRefreshing(false)
        setPull(0)
      }
    } else {
      setPull(0)
    }
  }

  const ready = pull >= THRESHOLD

  return (
    <div
      ref={ref}
      className={`relative overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch] ${className}`}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onTouchCancel={onTouchEnd}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-center"
        style={{ height: pull, opacity: Math.min(1, pull / 40) }}
      >
        {refreshing ? (
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
        ) : (
          <ArrowDown
            className="h-5 w-5 text-muted-foreground transition-transform"
            style={{ transform: `rotate(${ready ? 180 : 0}deg)` }}
          />
        )}
      </div>
      <div
        style={{
          transform: pull ? `translateY(${pull}px)` : undefined,
          transition: startY.current === null ? 'transform 200ms ease' : undefined,
        }}
      >
        {children}
      </div>
    </div>
  )
}
