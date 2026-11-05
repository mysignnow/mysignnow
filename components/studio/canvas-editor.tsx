'use client'

import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react'
import { Ruler } from 'lucide-react'
import { HARDWARE, SUBSTRATES, type HardwareId } from '@/lib/catalog'
import { useStudio, type Side } from '@/lib/studio-store'
import { CanvasToolbar } from './canvas-toolbar'
import { ElementInspector } from './element-inspector'
import { Segmented } from './primitives'
import { SignArtwork } from './sign-artwork'

export function CanvasEditor() {
  const { state, dispatch, derived } = useStudio()
  const svgRef = useRef<SVGSVGElement>(null)
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null)
  const { size } = derived
  const W = size.widthIn * 10
  const H = size.heightIn * 10

  const toSignFraction = (e: ReactPointerEvent) => {
    const svg = svgRef.current
    const ctm = svg?.getScreenCTM()
    if (!svg || !ctm) return null
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const p = pt.matrixTransform(ctm.inverse())
    return { x: p.x / W, y: p.y / H }
  }

  const onElementPointerDown = (id: string, e: ReactPointerEvent<SVGGElement>) => {
    e.stopPropagation()
    const el = derived.elements.find((x) => x.id === id)
    const p = toSignFraction(e)
    if (!el || !p) return
    dispatch({ type: 'select', id })
    drag.current = { id, dx: el.x - p.x, dy: el.y - p.y }
    svgRef.current?.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!drag.current) return
    const p = toSignFraction(e)
    if (!p) return
    const clamp = (v: number) => Math.min(1, Math.max(0, v))
    let x = clamp(p.x + drag.current.dx)
    let y = clamp(p.y + drag.current.dy)
    if (Math.abs(x - 0.5) < 0.012) x = 0.5
    if (Math.abs(y - 0.5) < 0.012) y = 0.5
    dispatch({ type: 'updateElement', id: drag.current.id, patch: { x, y } })
  }

  const onPointerUp = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (drag.current && svgRef.current?.hasPointerCapture(e.pointerId)) {
      svgRef.current.releasePointerCapture(e.pointerId)
    }
    drag.current = null
  }

  const selectedId = state.selectedId
  useEffect(() => {
    if (!selectedId) return
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (target.closest('input, textarea, select, [contenteditable="true"]')) return
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault()
        dispatch({ type: 'removeElement', id: selectedId })
      } else if (e.key === 'Escape') {
        dispatch({ type: 'select', id: null })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedId, dispatch])

  const hardwareOptions: HardwareId[] = ['stakes', 'grommets', 'none']

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 p-3 md:p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Segmented<Side>
            label="Canvas side"
            value={state.side}
            onChange={(side) => dispatch({ type: 'setSide', side })}
            className="w-44"
            options={[
              { value: 'front', label: 'Front' },
              {
                value: 'back',
                label: 'Back',
                disabled: !state.doubleSided,
                title: state.doubleSided ? undefined : 'Enable double-sided printing to design the back',
              },
            ]}
          />
          <Segmented<HardwareId>
            label="Mounting hardware"
            value={state.hardware}
            onChange={(hardware) => dispatch({ type: 'setHardware', hardware })}
            size="sm"
            options={hardwareOptions.map((h) => ({
              value: h,
              label: h === 'stakes' ? 'H-Stakes' : h === 'grommets' ? 'Grommets' : 'None',
            }))}
          />
        </div>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Ruler className="size-3.5" aria-hidden />
          <span className="font-medium text-foreground">{size.label}</span>
          <span aria-hidden>·</span>
          {SUBSTRATES[state.substrate].name}
          <span aria-hidden>·</span>
          {HARDWARE[state.hardware].label}
        </p>
      </div>

      <CanvasToolbar />

      <div className="relative flex min-h-72 flex-1 items-center justify-center overflow-hidden rounded-2xl border border-border bg-[radial-gradient(circle_at_1px_1px,var(--border)_1px,transparent_0)] bg-size-[18px_18px] bg-muted/50 p-4 md:p-8">
        <span className="absolute top-3 left-3 rounded-md bg-foreground/85 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-background">
          {state.side} side
        </span>
        <SignArtwork
          ref={svgRef}
          widthIn={size.widthIn}
          heightIn={size.heightIn}
          substrate={state.substrate}
          hardware={state.hardware}
          background={state.background[state.side]}
          elements={derived.elements}
          idPrefix="stage"
          selectedId={state.selectedId}
          showGuides
          title={`${derived.product.name} ${state.side} side design canvas`}
          onElementPointerDown={onElementPointerDown}
          onBackgroundPointerDown={() => dispatch({ type: 'select', id: null })}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          className="max-h-[58vh] w-full max-w-4xl select-none"
        />
      </div>

      <ElementInspector />
    </div>
  )
}
