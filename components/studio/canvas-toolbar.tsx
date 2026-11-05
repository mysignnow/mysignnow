'use client'

import { useRef, type ReactNode } from 'react'
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  BringToFront,
  Copy,
  Eraser,
  ImagePlus,
  SendToBack,
  Stamp,
  Trash2,
  Type,
} from 'lucide-react'
import { toast } from 'sonner'
import { uid, useStudio, type BadgeId } from '@/lib/studio-store'
import { cn } from '@/lib/utils'
import { BADGES, SignArtwork } from './sign-artwork'
import { ColorField, Popover } from './primitives'

function ToolButton({
  label,
  onClick,
  children,
  disabled,
  active,
  showLabel,
  danger,
}: {
  label: string
  onClick?: () => void
  children: ReactNode
  disabled?: boolean
  active?: boolean
  showLabel?: boolean
  danger?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={showLabel ? undefined : label}
      title={label}
      className={cn(
        'inline-flex h-9 items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-35',
        showLabel ? 'px-3' : 'w-9',
        active ? 'bg-primary/10 text-primary' : 'text-foreground hover:bg-muted',
        danger && 'hover:bg-destructive/10 hover:text-destructive',
      )}
    >
      {children}
      {showLabel && <span className="hidden sm:inline">{label}</span>}
    </button>
  )
}

const Divider = () => <span aria-hidden className="mx-1 h-6 w-px bg-border" />

export function CanvasToolbar() {
  const { state, dispatch, derived } = useStudio()
  const fileRef = useRef<HTMLInputElement>(null)
  const selected = derived.selected

  const addText = () =>
    dispatch({
      type: 'addElement',
      element: {
        id: uid(),
        kind: 'text',
        text: 'Your Text Here',
        font: 'sans',
        x: 0.5,
        y: 0.5,
        rotation: 0,
        size: 0.12,
        color: '#0f1b3d',
        strokeColor: '#ffffff',
        strokeWidth: 0,
        arc: false,
        arcAngle: 60,
      },
    })

  const addBadge = (badgeId: BadgeId) =>
    dispatch({
      type: 'addElement',
      element: {
        id: uid(),
        kind: 'badge',
        badgeId,
        x: 0.5,
        y: 0.5,
        rotation: 0,
        size: badgeId.startsWith('arrow') ? 0.3 : 0.2,
        color: BADGES[badgeId].defaultColor,
        textColor: '#ffffff',
      },
    })

  const onUpload = (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPG, SVG).')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error('Image must be under 8MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const src = String(reader.result)
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => {
        const aspect = img.naturalWidth / img.naturalHeight || 1
        const w = derived.size.widthIn
        const h = derived.size.heightIn
        const size = Math.min(0.45, (0.45 * w) / (h * aspect))
        dispatch({
          type: 'addElement',
          element: { id: uid(), kind: 'image', src, aspect, size, x: 0.5, y: 0.5, rotation: 0 },
        })
        toast.success('Graphic added to canvas')
      }
      img.src = src
    }
    reader.readAsDataURL(file)
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div
      role="toolbar"
      aria-label="Canvas tools"
      className="flex flex-wrap items-center gap-0.5 rounded-xl border border-border bg-card p-1.5 shadow-sm"
    >
      <ToolButton label="Add Text" onClick={addText} showLabel>
        <Type className="size-4" />
      </ToolButton>

      <Popover
        label="Pre-designed sign badges"
        panelClassName="w-72"
        trigger={({ open, toggle }) => (
          <ToolButton label="Badges" onClick={toggle} active={open} showLabel>
            <Stamp className="size-4" />
          </ToolButton>
        )}
      >
        {(close) => (
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Sign Badges</p>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(BADGES) as BadgeId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    addBadge(id)
                    close()
                  }}
                  className="flex flex-col items-center gap-1 rounded-lg border border-border bg-muted/40 p-2 text-xs font-medium transition-colors hover:border-primary hover:bg-primary/5"
                >
                  <SignArtwork
                    widthIn={12}
                    heightIn={5}
                    substrate="vinyl"
                    hardware="none"
                    background="transparent"
                    bare
                    idPrefix={`badge-preview-${id}`}
                    title={BADGES[id].label}
                    className="h-10 w-full"
                    elements={[
                      {
                        id,
                        kind: 'badge',
                        badgeId: id,
                        x: 0.5,
                        y: 0.5,
                        rotation: 0,
                        size: id === 'arrow-up' ? 0.8 : id.startsWith('arrow') ? 0.7 : Math.min(0.55, 2.2 / BADGES[id].ratio),
                        color: BADGES[id].defaultColor,
                        textColor: '#ffffff',
                      },
                    ]}
                  />
                  {BADGES[id].label}
                </button>
              ))}
            </div>
          </div>
        )}
      </Popover>

      <ToolButton label="Upload Logo" onClick={() => fileRef.current?.click()} showLabel>
        <ImagePlus className="size-4" />
      </ToolButton>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="sr-only"
        aria-label="Upload custom logo or graphic"
        onChange={(e) => onUpload(e.target.files?.[0])}
      />

      <Divider />

      <ToolButton
        label="Center horizontally"
        disabled={!selected}
        onClick={() => selected && dispatch({ type: 'updateElement', id: selected.id, patch: { x: 0.5 } })}
      >
        <AlignCenterVertical className="size-4" />
      </ToolButton>
      <ToolButton
        label="Center vertically"
        disabled={!selected}
        onClick={() => selected && dispatch({ type: 'updateElement', id: selected.id, patch: { y: 0.5 } })}
      >
        <AlignCenterHorizontal className="size-4" />
      </ToolButton>
      <ToolButton
        label="Bring Forward"
        disabled={!selected}
        onClick={() => selected && dispatch({ type: 'bringForward', id: selected.id })}
      >
        <BringToFront className="size-4" />
      </ToolButton>
      <ToolButton
        label="Send Back"
        disabled={!selected}
        onClick={() => selected && dispatch({ type: 'sendBack', id: selected.id })}
      >
        <SendToBack className="size-4" />
      </ToolButton>
      <ToolButton
        label="Duplicate"
        disabled={!selected}
        onClick={() => selected && dispatch({ type: 'duplicateElement', id: selected.id })}
      >
        <Copy className="size-4" />
      </ToolButton>
      <ToolButton
        label="Delete element"
        danger
        disabled={!selected}
        onClick={() => selected && dispatch({ type: 'removeElement', id: selected.id })}
      >
        <Trash2 className="size-4" />
      </ToolButton>

      <Divider />

      <div className="px-1.5">
        <ColorField
          label="Board"
          value={state.background[state.side]}
          onChange={(color) => dispatch({ type: 'setBackground', color })}
        />
      </div>

      <div className="ml-auto">
        <ToolButton
          label="Clear Canvas"
          danger
          showLabel
          disabled={derived.elements.length === 0}
          onClick={() => {
            dispatch({ type: 'clearCanvas' })
            toast(`Cleared the ${state.side} side`)
          }}
        >
          <Eraser className="size-4" />
        </ToolButton>
      </div>
    </div>
  )
}
