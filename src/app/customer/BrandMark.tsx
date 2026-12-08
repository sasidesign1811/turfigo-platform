import React, { useEffect } from 'react'
import { cn } from '../components/ui/utils'

import '@fontsource/poppins/latin-400.css'
import '@fontsource/poppins/latin-500.css'
import '@fontsource/poppins/latin-600.css'
import '@fontsource/poppins/latin-700.css'
import '@fontsource/poppins/latin-800.css'
import '@fontsource/poppins/latin-400-italic.css'
import './player.css'

/** Adds the player skin (Poppins, Figma colours) to <html> while a player screen is mounted. */
export function usePlayerTheme() {
  useEffect(() => {
    const el = document.documentElement
    el.classList.add('tf-player')
    return () => el.classList.remove('tf-player')
  }, [])
}

/** Logo mark from the Figma Logo page (blue badge: bat, football, shield, grass). */
export const BrandMark: React.FC<{ size?: number; className?: string }> = ({ size = 40, className }) => (
  <img src={size > 96 ? '/brand/mark-192.png' : '/brand/mark-96.png'} width={size} height={size} alt="Turfigo" className={cn('rounded-full select-none', className)} draggable={false} />
)

/** Horizontal lockup: mark + TURFIGO wordmark (Poppins ExtraBold) + tagline. */
export const BrandLockup: React.FC<{ light?: boolean; size?: number; tagline?: boolean }> = ({ light, size = 56, tagline = true }) => (
  <div className="flex items-center gap-3">
    <BrandMark size={size} />
    <div className="leading-none">
      <p className={cn('font-extrabold tracking-tight', light ? 'text-white' : 'text-[#0a0a0a]')} style={{ fontSize: size * 0.5, letterSpacing: '-0.01em' }}>TURFIGO</p>
      {tagline && <p className={cn('italic mt-1', light ? 'text-white/85' : 'text-muted-foreground')} style={{ fontSize: size * 0.2 }}>Play with your best</p>}
    </div>
  </div>
)

export const Splash: React.FC = () => (
  <div className="min-h-dvh bg-[#0551f1] flex flex-col items-center justify-center gap-6" role="status" aria-label="Loading Turfigo">
    <BrandMark size={120} className="shadow-2xl" />
    <p className="text-white font-extrabold text-3xl tracking-tight">TURFIGO</p>
    <div className="w-6 h-6 border-[3px] border-white/40 border-t-white rounded-full animate-spin" />
  </div>
)
