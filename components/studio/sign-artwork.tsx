'use client'

import { forwardRef, type PointerEvent as ReactPointerEvent } from 'react'
import type { HardwareId, SubstrateId } from '@/lib/catalog'
import type { BadgeElement, BadgeId, FontStyle, SignElement, TextElement } from '@/lib/studio-store'

export const FONT_FAMILIES: Record<FontStyle, { family: string; weight: number; widthFactor: number; label: string }> = {
  display: { family: 'var(--font-anton), Impact, sans-serif', weight: 400, widthFactor: 0.46, label: 'Bold Display' },
  sans: { family: 'var(--font-inter), Arial, sans-serif', weight: 800, widthFactor: 0.64, label: 'Clean Sans' },
  script: { family: 'var(--font-pacifico), cursive', weight: 400, widthFactor: 0.58, label: 'Script' },
}

export const BADGES: Record<BadgeId, { label: string; text?: string; ratio: number; defaultColor: string }> = {
  'for-sale': { label: 'For Sale', text: 'FOR SALE', ratio: 3, defaultColor: '#d7263d' },
  'open-house': { label: 'Open House', text: 'OPEN HOUSE', ratio: 3.7, defaultColor: '#1d4ed8' },
  sold: { label: 'Sold', text: 'SOLD', ratio: 2.2, defaultColor: '#d7263d' },
  'price-reduced': { label: 'Price Reduced', text: 'PRICE REDUCED', ratio: 4.6, defaultColor: '#f59e0b' },
  'arrow-left': { label: 'Arrow Left', ratio: 2, defaultColor: '#0f1b3d' },
  'arrow-right': { label: 'Arrow Right', ratio: 2, defaultColor: '#0f1b3d' },
  'arrow-up': { label: 'Arrow Up', ratio: 1, defaultColor: '#0f1b3d' },
}

export function getElementBox(el: SignElement, H: number) {
  const h = el.size * H
  if (el.kind === 'image') return { w: h * el.aspect, h }
  if (el.kind === 'badge') {
    const b = BADGES[el.badgeId]
    if (el.badgeId === 'arrow-up') return { w: h * 0.5, h }
    return { w: h * b.ratio, h }
  }
  const f = FONT_FAMILIES[el.font]
  const w = Math.max(h * 0.6, el.text.length * h * f.widthFactor)
  return { w, h: el.arc ? h * 1.6 : h * 1.15 }
}

function TextNode({ el, H, idPrefix }: { el: TextElement; H: number; idPrefix: string }) {
  const fontSize = el.size * H
  const f = FONT_FAMILIES[el.font]
  const common = {
    fill: el.color,
    stroke: el.strokeWidth > 0 ? el.strokeColor : 'none',
    strokeWidth: (el.strokeWidth * fontSize) / 30,
    strokeLinejoin: 'round' as const,
    paintOrder: 'stroke' as const,
    style: { fontFamily: f.family, fontWeight: f.weight, fontSize },
  }

  if (el.arc) {
    const textWidth = Math.max(fontSize, el.text.length * fontSize * f.widthFactor)
    const half = (textWidth / 2) * 1.08
    const theta = (Math.max(10, Math.min(170, el.arcAngle)) / 2) * (Math.PI / 180)
    const r = half / Math.sin(theta)
    const sagitta = r * (1 - Math.cos(theta))
    const pathId = `${idPrefix}-arc-${el.id}`
    return (
      <>
        <defs>
          <path id={pathId} d={`M ${-half} ${sagitta / 2 + fontSize * 0.35} A ${r} ${r} 0 0 1 ${half} ${sagitta / 2 + fontSize * 0.35}`} />
        </defs>
        <text {...common} textAnchor="middle">
          <textPath href={`#${pathId}`} startOffset="50%">
            {el.text}
          </textPath>
        </text>
      </>
    )
  }

  return (
    <text {...common} textAnchor="middle" dominantBaseline="central">
      {el.text}
    </text>
  )
}

function BadgeNode({ el, H }: { el: BadgeElement; H: number }) {
  const h = el.size * H
  const meta = BADGES[el.badgeId]

  if (el.badgeId.startsWith('arrow')) {
    const w = h * 2
    const points = [
      [-w / 2, -h * 0.2],
      [w * 0.1, -h * 0.2],
      [w * 0.1, -h / 2],
      [w / 2, 0],
      [w * 0.1, h / 2],
      [w * 0.1, h * 0.2],
      [-w / 2, h * 0.2],
    ]
      .map((p) => p.join(','))
      .join(' ')
    const transform =
      el.badgeId === 'arrow-left' ? 'scale(-1,1)' : el.badgeId === 'arrow-up' ? `rotate(-90) scale(${0.5})` : undefined
    return <polygon points={points} fill={el.color} transform={transform} strokeLinejoin="round" />
  }

  const w = h * meta.ratio
  const inset = h * 0.08
  return (
    <>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.12} fill={el.color} />
      <rect
        x={-w / 2 + inset}
        y={-h / 2 + inset}
        width={w - inset * 2}
        height={h - inset * 2}
        rx={h * 0.08}
        fill="none"
        stroke={el.textColor}
        strokeWidth={h * 0.035}
      />
      <text
        textAnchor="middle"
        dominantBaseline="central"
        fill={el.textColor}
        style={{ fontFamily: FONT_FAMILIES.display.family, fontSize: h * 0.58, letterSpacing: h * 0.02 }}
      >
        {meta.text}
      </text>
    </>
  )
}

export interface SignArtworkProps {
  widthIn: number
  heightIn: number
  substrate: SubstrateId
  hardware: HardwareId
  background: string
  elements: SignElement[]
  idPrefix: string
  selectedId?: string | null
  showGuides?: boolean
  onElementPointerDown?: (id: string, e: ReactPointerEvent<SVGGElement>) => void
  onBackgroundPointerDown?: (e: ReactPointerEvent<SVGSVGElement>) => void
  onPointerMove?: (e: ReactPointerEvent<SVGSVGElement>) => void
  onPointerUp?: (e: ReactPointerEvent<SVGSVGElement>) => void
  className?: string
  title?: string
  bare?: boolean
}

export const SignArtwork = forwardRef<SVGSVGElement, SignArtworkProps>(function SignArtwork(
  {
    widthIn,
    heightIn,
    substrate,
    hardware,
    background,
    elements,
    idPrefix,
    selectedId,
    showGuides,
    onElementPointerDown,
    onBackgroundPointerDown,
    onPointerMove,
    onPointerUp,
    className,
    title,
    bare,
  },
  ref,
) {
  const W = widthIn * 10
  const H = heightIn * 10
  const m = Math.max(W, H) * 0.04
  const stakeExtra = hardware === 'stakes' ? H * 0.55 : 0
  const corner = substrate === 'aluminum' ? Math.min(W, H) * 0.03 : substrate === 'coroplast' ? Math.min(W, H) * 0.006 : 0
  const unit = Math.min(W, H)
  const clipId = `${idPrefix}-clip`
  const shadowId = `${idPrefix}-shadow`
  const fluteId = `${idPrefix}-flute`
  const sheenId = `${idPrefix}-sheen`

  const grommets: [number, number][] = []
  if (hardware === 'grommets') {
    const g = unit * 0.045
    const countX = Math.max(2, Math.round(widthIn / 24) + 1)
    const countY = Math.max(2, Math.round(heightIn / 24) + 1)
    for (let i = 0; i < countX; i++) {
      const x = g + ((W - g * 2) * i) / (countX - 1)
      grommets.push([x, g], [x, H - g])
    }
    for (let j = 1; j < countY - 1; j++) {
      const y = g + ((H - g * 2) * j) / (countY - 1)
      grommets.push([g, y], [W - g, y])
    }
  }

  const stakeLegs = [W * 0.38, W * 0.62]
  const stakeStroke = unit * 0.012

  return (
    <svg
      ref={ref}
      viewBox={`${-m} ${-m} ${W + m * 2} ${H + m * 2 + stakeExtra}`}
      className={className}
      role="img"
      aria-label={title ?? 'Sign design preview'}
      onPointerDown={onBackgroundPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      style={{ touchAction: 'none' }}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={0} y={0} width={W} height={H} rx={corner} />
        </clipPath>
        <filter id={shadowId} x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy={unit * 0.015} stdDeviation={unit * 0.02} floodColor="#0f172a" floodOpacity="0.28" />
        </filter>
        <pattern id={fluteId} width={4} height={H} patternUnits="userSpaceOnUse">
          <rect width={4} height={H} fill="transparent" />
          <line x1={0} y1={0} x2={0} y2={H} stroke="#000" strokeOpacity={0.05} strokeWidth={0.6} />
        </pattern>
        <linearGradient id={sheenId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.7" stopColor="#000" stopOpacity="0.04" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.2" />
        </linearGradient>
      </defs>

      {hardware === 'stakes' && (
        <g stroke="#6b7280" strokeWidth={stakeStroke} strokeLinecap="round" fill="none">
          {stakeLegs.map((x) => (
            <line key={x} x1={x} y1={H * 0.4} x2={x} y2={H + stakeExtra * 0.95} />
          ))}
          <line x1={stakeLegs[0]} y1={H + stakeExtra * 0.22} x2={stakeLegs[1]} y2={H + stakeExtra * 0.22} />
          <line x1={stakeLegs[0]} y1={H + stakeExtra * 0.32} x2={stakeLegs[1]} y2={H + stakeExtra * 0.32} />
          <ellipse
            cx={W / 2}
            cy={H + stakeExtra * 0.72}
            rx={W * 0.42}
            ry={stakeExtra * 0.08}
            fill="#16a34a"
            fillOpacity={0.14}
            stroke="none"
          />
        </g>
      )}

      {!bare && <rect x={0} y={0} width={W} height={H} rx={corner} fill={background} filter={`url(#${shadowId})`} />}

      <g clipPath={`url(#${clipId})`}>
        {elements.map((el) => (
          <g
            key={el.id}
            transform={`translate(${el.x * W} ${el.y * H}) rotate(${el.rotation})`}
            onPointerDown={onElementPointerDown ? (e) => onElementPointerDown(el.id, e) : undefined}
            style={{ cursor: onElementPointerDown ? 'move' : undefined }}
          >
            {el.kind === 'text' && <TextNode el={el} H={H} idPrefix={idPrefix} />}
            {el.kind === 'badge' && <BadgeNode el={el} H={H} />}
            {el.kind === 'image' && (
              <image
                href={el.src}
                x={(-el.size * H * el.aspect) / 2}
                y={(-el.size * H) / 2}
                width={el.size * H * el.aspect}
                height={el.size * H}
                preserveAspectRatio="xMidYMid meet"
              />
            )}
          </g>
        ))}

        {substrate === 'coroplast' && <rect width={W} height={H} fill={`url(#${fluteId})`} pointerEvents="none" />}
        {substrate === 'aluminum' && <rect width={W} height={H} fill={`url(#${sheenId})`} pointerEvents="none" />}
        {substrate === 'vinyl' && !bare && (
          <rect
            x={unit * 0.02}
            y={unit * 0.02}
            width={W - unit * 0.04}
            height={H - unit * 0.04}
            fill="none"
            stroke="#000"
            strokeOpacity={0.12}
            strokeWidth={unit * 0.004}
            strokeDasharray={`${unit * 0.015} ${unit * 0.01}`}
            pointerEvents="none"
          />
        )}
      </g>

      <rect
        display={bare ? 'none' : undefined}
        x={0}
        y={0}
        width={W}
        height={H}
        rx={corner}
        fill="none"
        stroke={substrate === 'aluminum' ? '#94a3b8' : '#cbd5e1'}
        strokeWidth={unit * 0.004}
        pointerEvents="none"
      />

      {grommets.map(([x, y], i) => (
        <g key={i} pointerEvents="none">
          <circle cx={x} cy={y} r={unit * 0.018} fill="#e5e7eb" stroke="#9ca3af" strokeWidth={unit * 0.006} />
          <circle cx={x} cy={y} r={unit * 0.008} fill="#475569" />
        </g>
      ))}

      {showGuides && (
        <g pointerEvents="none" stroke="#2563eb" strokeOpacity={0.35} strokeDasharray={`${unit * 0.01} ${unit * 0.01}`}>
          <rect
            x={unit * 0.04}
            y={unit * 0.04}
            width={W - unit * 0.08}
            height={H - unit * 0.08}
            fill="none"
            strokeWidth={unit * 0.003}
          />
        </g>
      )}

      {showGuides &&
        elements
          .filter((el) => el.id === selectedId)
          .map((el) => {
            const box = getElementBox(el, H)
            const pad = unit * 0.015
            return (
              <g
                key={`sel-${el.id}`}
                transform={`translate(${el.x * W} ${el.y * H}) rotate(${el.rotation})`}
                pointerEvents="none"
              >
                <rect
                  x={-box.w / 2 - pad}
                  y={-box.h / 2 - pad}
                  width={box.w + pad * 2}
                  height={box.h + pad * 2}
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth={unit * 0.006}
                  strokeDasharray={`${unit * 0.02} ${unit * 0.012}`}
                />
                {[
                  [-1, -1],
                  [1, -1],
                  [-1, 1],
                  [1, 1],
                ].map(([sx, sy]) => (
                  <rect
                    key={`${sx}${sy}`}
                    x={sx * (box.w / 2 + pad) - unit * 0.012}
                    y={sy * (box.h / 2 + pad) - unit * 0.012}
                    width={unit * 0.024}
                    height={unit * 0.024}
                    fill="#fff"
                    stroke="#2563eb"
                    strokeWidth={unit * 0.005}
                  />
                ))}
              </g>
            )
          })}
    </svg>
  )
})
