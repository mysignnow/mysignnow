'use client'

import { MousePointerClick, Spline } from 'lucide-react'
import { useStudio, type FontStyle, type SignElement } from '@/lib/studio-store'
import { cn } from '@/lib/utils'
import { BADGES, FONT_FAMILIES } from './sign-artwork'
import { ColorField, RangeField, Segmented, Switch } from './primitives'

export function ElementInspector() {
  const { dispatch, derived } = useStudio()
  const el = derived.selected

  if (!el) {
    return (
      <div className="flex min-h-14 items-center gap-2 rounded-xl border border-dashed border-border bg-card/60 px-4 py-3 text-sm text-muted-foreground">
        <MousePointerClick className="size-4 shrink-0" aria-hidden />
        Select an element on the sign to edit it, or drag to reposition.
      </div>
    )
  }

  const update = (patch: Partial<SignElement>) => dispatch({ type: 'updateElement', id: el.id, patch })

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {el.kind === 'text' ? 'Text' : el.kind === 'badge' ? `Badge · ${BADGES[el.badgeId].label}` : 'Graphic'} properties
        </p>
      </div>

      {el.kind === 'text' && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <label className="sr-only" htmlFor="text-content">
              Text content
            </label>
            <input
              id="text-content"
              value={el.text}
              onChange={(e) => update({ text: e.target.value })}
              className="h-9 flex-1 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              maxLength={60}
            />
            <Segmented<FontStyle>
              label="Font style"
              value={el.font}
              onChange={(font) => update({ font })}
              size="sm"
              className="md:w-80"
              options={(Object.keys(FONT_FAMILIES) as FontStyle[]).map((f) => ({
                value: f,
                label: (
                  <span style={{ fontFamily: FONT_FAMILIES[f].family, fontWeight: FONT_FAMILIES[f].weight }}>
                    {FONT_FAMILIES[f].label}
                  </span>
                ),
              }))}
            />
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <ColorField label="Fill" value={el.color} onChange={(color) => update({ color })} />
            <div className="flex items-center gap-2">
              <ColorField label="Outline" value={el.strokeColor} onChange={(strokeColor) => update({ strokeColor })} />
            </div>
            <RangeField
              label="Stroke"
              value={el.strokeWidth}
              min={0}
              max={8}
              step={0.5}
              onChange={(strokeWidth) => update({ strokeWidth })}
            />
            <RangeField
              label="Size"
              value={Math.round(el.size * 100)}
              min={4}
              max={45}
              onChange={(v) => update({ size: v / 100 })}
              format={(v) => `${v}%`}
            />
            <div className="flex items-center gap-2">
              <Spline className="size-4 text-muted-foreground" aria-hidden />
              <span className="text-xs font-medium text-muted-foreground" id="arc-label">
                Arc
              </span>
              <Switch label="Arc text" checked={el.arc} onChange={(arc) => update({ arc })} />
            </div>
            <div className={cn('flex min-w-32 flex-1', !el.arc && 'pointer-events-none opacity-40')}>
              <RangeField
                label="Arc angle"
                value={el.arcAngle}
                min={10}
                max={170}
                onChange={(arcAngle) => update({ arcAngle })}
                format={(v) => `${v}°`}
              />
            </div>
            <RangeField
              label="Rotate"
              value={el.rotation}
              min={-180}
              max={180}
              onChange={(rotation) => update({ rotation })}
              format={(v) => `${v}°`}
            />
          </div>
        </div>
      )}

      {el.kind === 'badge' && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <ColorField label="Fill" value={el.color} onChange={(color) => update({ color })} />
          {BADGES[el.badgeId].text && (
            <ColorField label="Text" value={el.textColor} onChange={(textColor) => update({ textColor })} />
          )}
          <RangeField
            label="Size"
            value={Math.round(el.size * 100)}
            min={5}
            max={80}
            onChange={(v) => update({ size: v / 100 })}
            format={(v) => `${v}%`}
          />
          <RangeField
            label="Rotate"
            value={el.rotation}
            min={-180}
            max={180}
            onChange={(rotation) => update({ rotation })}
            format={(v) => `${v}°`}
          />
        </div>
      )}

      {el.kind === 'image' && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <RangeField
            label="Size"
            value={Math.round(el.size * 100)}
            min={5}
            max={100}
            onChange={(v) => update({ size: v / 100 })}
            format={(v) => `${v}%`}
          />
          <RangeField
            label="Rotate"
            value={el.rotation}
            min={-180}
            max={180}
            onChange={(rotation) => update({ rotation })}
            format={(v) => `${v}°`}
          />
        </div>
      )}
    </div>
  )
}
