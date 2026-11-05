'use client'

import { useState } from 'react'
import {
  Building2,
  Check,
  Clock,
  FileDown,
  Loader2,
  Package,
  Receipt,
  ShoppingCart,
  Store,
  Truck,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  currency,
  DELIVERY,
  HARDWARE,
  LOCAL_FACILITIES,
  ROUTING,
  SUBSTRATES,
  WHOLESALE_PICKUP_FREIGHT,
  type DeliveryId,
  type RoutingId,
} from '@/lib/catalog'
import { downloadProofPdf } from '@/lib/proof'
import { uid, useStudio } from '@/lib/studio-store'
import { cn } from '@/lib/utils'
import { PanelSection } from './primitives'
import { QuoteDialog } from './quote-dialog'

export function FulfillmentPanel() {
  const { state, dispatch, derived } = useStudio()
  const { product, size, price } = derived
  const [exporting, setExporting] = useState(false)
  const [quoteOpen, setQuoteOpen] = useState(false)
  const facility = LOCAL_FACILITIES.find((f) => f.id === state.facility)

  const routingOptions: { id: RoutingId; icon: typeof Building2; blurb: string }[] = [
    { id: 'local', icon: Building2, blurb: 'Produced in-house. Customer pickup or local delivery.' },
    { id: 'dropship', icon: Truck, blurb: 'Printed by partner, shipped blind under your brand.' },
  ]

  const specs: [string, string][] = [
    ['Product', product.name],
    ['Size', size.label],
    ['Substrate', SUBSTRATES[state.substrate].name],
    ['Sides', state.doubleSided ? 'Double Sided' : 'Single Sided'],
    ['Hardware', HARDWARE[state.hardware].label],
    ['Order Qty', `${state.quantity} pcs`],
    ['Routing', state.routing === 'local' ? `Local · ${facility?.name ?? ''}` : 'Blind Drop-Ship · B2 Signs'],
    ['Fulfillment', DELIVERY[state.delivery].label],
  ]

  const deliveryOptions: { id: DeliveryId; icon: typeof Store }[] = [
    { id: 'pickup', icon: Store },
    { id: 'ground', icon: Package },
  ]

  const onDownload = async () => {
    setExporting(true)
    try {
      await downloadProofPdf({
        state,
        productName: product.name,
        sizeLabel: size.label,
        facilityName: state.routing === 'local' ? `${facility?.name} (${facility?.location})` : undefined,
        subtotal: price.subtotal,
        unitPrice: price.unitPrice,
        shipping: price.shipping,
        total: price.total,
      })
      toast.success('Design proof downloaded')
    } catch (err) {
      console.error('[v0] Proof export failed:', err)
      toast.error('Could not generate the proof. Please try again.')
    } finally {
      setExporting(false)
    }
  }

  const onAddToCart = () => {
    dispatch({
      type: 'addToCart',
      item: {
        id: uid(),
        label: `${product.shortName} ${size.label} · ${SUBSTRATES[state.substrate].name}${state.doubleSided ? ' · 2-sided' : ''}`,
        quantity: state.quantity,
        total: price.total,
        routing: state.routing,
      },
    })
    toast.success(`Added ${state.quantity} × ${product.shortName} to cart`, {
      description: `${currency.format(price.total)} · ${DELIVERY[state.delivery].label}`,
    })
  }

  return (
    <div className="flex flex-col">
      <PanelSection title="Fulfillment Routing">
        <div className="flex flex-col gap-2" role="radiogroup" aria-label="Fulfillment routing">
          {routingOptions.map(({ id, icon: Icon, blurb }) => {
            const r = ROUTING[id]
            const active = state.routing === id
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => dispatch({ type: 'setRouting', routing: id })}
                className={cn(
                  'flex gap-3 rounded-xl border p-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  active ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-border hover:border-foreground/30',
                )}
              >
                <span
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-lg',
                    active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
                  )}
                >
                  <Icon className="size-4.5" aria-hidden />
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-sm font-semibold leading-tight">{r.label}</span>
                  <span className="text-xs font-medium text-primary">{r.partner}</span>
                  <span className="text-xs text-muted-foreground">{blurb}</span>
                  <span className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Clock className="size-3" aria-hidden />
                    {r.turnaround}
                    {r.flatFee > 0 && ` · ${currency.format(r.flatFee)} network fee`}
                  </span>
                </span>
              </button>
            )
          })}
        </div>

        {state.routing === 'local' && (
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">Production facility</span>
            <div className="grid grid-cols-2 gap-2">
              {LOCAL_FACILITIES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={state.facility === f.id}
                  onClick={() => dispatch({ type: 'setFacility', facility: f.id })}
                  className={cn(
                    'flex flex-col rounded-lg border px-3 py-2 text-left text-xs transition-colors',
                    state.facility === f.id ? 'border-foreground bg-foreground text-background' : 'border-border hover:bg-muted',
                  )}
                >
                  <span className="font-semibold">{f.name}</span>
                  <span className="opacity-70">{f.location}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {state.routing === 'dropship' && (
          <p className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
            Ships in plain packaging with no partner branding. Packing slip shows <strong>My Sign Now</strong> only.
          </p>
        )}
      </PanelSection>

      <PanelSection title="Fulfillment Method">
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Fulfillment method">
          {deliveryOptions.map(({ id, icon: Icon }) => {
            const d = DELIVERY[id]
            const active = state.delivery === id
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => dispatch({ type: 'setDelivery', delivery: id })}
                className={cn(
                  'flex flex-col gap-1.5 rounded-xl border p-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  active ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-border hover:border-foreground/30',
                )}
              >
                <span className="flex items-center justify-between gap-2">
                  <Icon className={cn('size-4.5', active ? 'text-primary' : 'text-muted-foreground')} aria-hidden />
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums',
                      d.customerFee === 0 ? 'bg-success/15 text-success' : 'bg-muted text-foreground',
                    )}
                  >
                    {d.customerFee === 0 ? 'Free' : currency.format(d.customerFee)}
                  </span>
                </span>
                <span className="text-sm font-semibold leading-tight">{d.label}</span>
                <span className="text-xs text-muted-foreground">{d.blurb}</span>
              </button>
            )
          })}
        </div>
        {price.inboundFreight > 0 && (
          <p className="rounded-lg border border-dashed border-border px-3 py-2 text-xs text-muted-foreground">
            Pickup on a B2 Signs job adds a {currency.format(WHOLESALE_PICKUP_FREIGHT)} inbound freight allowance to
            internal cost, marked up so margin holds at {price.margin.toFixed(1)}%.
          </p>
        )}
      </PanelSection>

      <PanelSection title="Job Spec Summary">
        <div className="overflow-hidden rounded-xl border border-border">
          <dl className="divide-y divide-border text-sm">
            {specs.map(([k, v]) => (
              <div key={k} className="flex items-start justify-between gap-3 px-3 py-2">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <dl className="flex flex-col gap-1.5 border-t border-border bg-muted/50 px-3 py-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="font-medium tabular-nums">{currency.format(price.subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="flex items-center gap-1.5 text-muted-foreground">
                Est. Inbound Freight
                <span className="rounded bg-nav px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-nav-foreground">
                  Internal
                </span>
              </dt>
              <dd className="font-medium tabular-nums text-muted-foreground">
                {currency.format(price.inboundFreight)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Customer Shipping</dt>
              <dd className={cn('font-medium tabular-nums', price.shipping === 0 && 'text-success')}>
                {price.shipping === 0 ? 'Free' : currency.format(price.shipping)}
              </dd>
            </div>
          </dl>
          <div className="flex items-baseline justify-between bg-muted px-3 py-3">
            <span className="text-sm font-semibold">Total</span>
            <span className="text-xl font-bold tabular-nums">{currency.format(price.total)}</span>
          </div>
        </div>
        <ul className="flex flex-col gap-1 text-xs text-muted-foreground">
          {['Free digital proof before production', 'Full-color UV-resistant inks', 'Satisfaction guarantee'].map(
            (t) => (
              <li key={t} className="flex items-center gap-1.5">
                <Check className="size-3.5 text-success" aria-hidden />
                {t}
              </li>
            ),
          )}
        </ul>
      </PanelSection>

      <PanelSection title="Actions">
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onAddToCart}
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-cta text-base font-bold text-cta-foreground shadow-sm transition-colors hover:bg-cta/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 outline-none"
          >
            <ShoppingCart className="size-5" aria-hidden />
            Add to Cart
          </button>
          <button
            type="button"
            onClick={() => setQuoteOpen(true)}
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <Receipt className="size-4" aria-hidden />
            Generate Instant Quote
          </button>
          <button
            type="button"
            onClick={onDownload}
            disabled={exporting}
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card text-sm font-semibold transition-colors hover:bg-muted disabled:opacity-60 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {exporting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <FileDown className="size-4" aria-hidden />}
            {exporting ? 'Rendering proof…' : 'Download Design Proof (PDF)'}
          </button>
        </div>
      </PanelSection>

      <QuoteDialog open={quoteOpen} onClose={() => setQuoteOpen(false)} onAddToCart={onAddToCart} />
    </div>
  )
}
