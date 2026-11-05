'use client'

import { useState } from 'react'
import { PenTool, SlidersHorizontal, Truck } from 'lucide-react'
import { Toaster } from 'sonner'
import { currency } from '@/lib/catalog'
import { PROOF_CONTAINER_ID } from '@/lib/proof'
import { StudioProvider, useStudio } from '@/lib/studio-store'
import { cn } from '@/lib/utils'
import { CanvasEditor } from './canvas-editor'
import { FulfillmentPanel } from './fulfillment-panel'
import { SignArtwork } from './sign-artwork'
import { SpecsPanel } from './specs-panel'
import { TopNav } from './top-nav'

type MobileTab = 'specs' | 'design' | 'checkout'

const TABS: { id: MobileTab; label: string; icon: typeof PenTool }[] = [
  { id: 'specs', label: 'Specs', icon: SlidersHorizontal },
  { id: 'design', label: 'Design', icon: PenTool },
  { id: 'checkout', label: 'Checkout', icon: Truck },
]

function ProofRenderer() {
  const { state, derived } = useStudio()
  const sides = state.doubleSided ? (['front', 'back'] as const) : (['front'] as const)
  return (
    <div id={PROOF_CONTAINER_ID} aria-hidden className="pointer-events-none fixed top-0 -left-[20000px] w-[1200px]">
      {sides.map((side) => (
        <div key={side} data-proof-side={side} className="w-[1200px] bg-white p-6">
          <SignArtwork
            widthIn={derived.size.widthIn}
            heightIn={derived.size.heightIn}
            substrate={state.substrate}
            hardware={state.hardware}
            background={state.background[side]}
            elements={state.elements[side]}
            idPrefix={`proof-${side}`}
            className="block h-auto w-full"
          />
        </div>
      ))}
    </div>
  )
}

function StudioLayout() {
  const [tab, setTab] = useState<MobileTab>('design')
  const { derived } = useStudio()

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <TopNav />

      <main className="flex flex-1 flex-col pb-16 lg:grid lg:h-[calc(100dvh-3.5rem)] lg:grid-cols-[320px_minmax(0,1fr)_340px] lg:pb-0 xl:grid-cols-[340px_minmax(0,1fr)_360px]">
        <aside
          aria-label="Product specifications"
          className={cn(
            'border-border bg-card lg:block lg:overflow-y-auto lg:border-r',
            tab === 'specs' ? 'block' : 'hidden',
          )}
        >
          <div className="hidden items-center gap-2 border-b border-border px-4 py-3 lg:flex">
            <SlidersHorizontal className="size-4 text-primary" aria-hidden />
            <h2 className="text-sm font-bold">Product Specs</h2>
          </div>
          <SpecsPanel />
        </aside>

        <section
          aria-label="Sign canvas editor"
          className={cn('min-w-0 flex-col lg:flex lg:overflow-y-auto', tab === 'design' ? 'flex' : 'hidden')}
        >
          <CanvasEditor />
        </section>

        <aside
          aria-label="Fulfillment and production summary"
          className={cn(
            'border-border bg-card lg:block lg:overflow-y-auto lg:border-l',
            tab === 'checkout' ? 'block' : 'hidden',
          )}
        >
          <div className="hidden items-center gap-2 border-b border-border px-4 py-3 lg:flex">
            <Truck className="size-4 text-primary" aria-hidden />
            <h2 className="text-sm font-bold">Fulfillment & Production</h2>
          </div>
          <FulfillmentPanel />
        </aside>
      </main>

      <nav
        aria-label="Studio sections"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur lg:hidden"
      >
        <div className="flex items-center gap-2 px-2 py-1.5">
          <div className="flex flex-1 items-center gap-1" role="tablist">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={cn(
                  'flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[11px] font-semibold transition-colors',
                  tab === id ? 'bg-primary/10 text-primary' : 'text-muted-foreground',
                )}
              >
                <Icon className="size-4.5" aria-hidden />
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setTab('checkout')}
            className="flex flex-col items-end rounded-lg bg-nav px-3 py-1.5 text-nav-foreground"
          >
            <span className="text-[10px] text-nav-foreground/70">Subtotal</span>
            <span className="text-sm font-bold tabular-nums">{currency.format(derived.price.total)}</span>
          </button>
        </div>
      </nav>

      <ProofRenderer />
      <Toaster
        position="bottom-right"
        richColors
        closeButton
        toastOptions={{ style: { fontFamily: 'var(--font-inter), ui-sans-serif, system-ui, sans-serif' } }} offset={{ bottom: 80 }} mobileOffset={{ bottom: 80 }} />
    </div>
  )
}

export function Studio() {
  return (
    <StudioProvider>
      <StudioLayout />
    </StudioProvider>
  )
}
