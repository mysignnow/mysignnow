'use client'

import { useEffect, useMemo, useRef } from 'react'
import { Copy, ShoppingCart, X } from 'lucide-react'
import { toast } from 'sonner'
import { currency, DELIVERY, HARDWARE, ROUTING, SUBSTRATES } from '@/lib/catalog'
import { useStudio } from '@/lib/studio-store'

export function QuoteDialog({
  open,
  onClose,
  onAddToCart,
}: {
  open: boolean
  onClose: () => void
  onAddToCart: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const { state, derived } = useStudio()
  const { product, size, price } = derived

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  const quoteId = useMemo(
    () => (open ? `Q-${Date.now().toString(36).toUpperCase().slice(-6)}` : ''),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [open],
  )

  const validUntil = new Date(Date.now() + 14 * 86400000).toLocaleDateString('en-US', { dateStyle: 'medium' })
  const lines: [string, string][] = [
    [`${product.name} · ${size.label}`, `${state.quantity} × ${currency.format(price.unitRetail)}`],
    [SUBSTRATES[state.substrate].name, state.doubleSided ? 'Double sided' : 'Single sided'],
    [HARDWARE[state.hardware].label, 'Included'],
    [`${ROUTING[state.routing].label}`, ROUTING[state.routing].turnaround],
    [DELIVERY[state.delivery].label, price.shipping > 0 ? currency.format(price.shipping) : 'Free'],
  ]

  const copy = async () => {
    const text = [
      `My Sign Now Quote ${quoteId}`,
      ...lines.map(([a, b]) => `${a}: ${b}`),
      `Retail: ${currency.format(price.retail)}`,
      price.discount > 0 ? `Bulk discount (${price.tier.pct}%): -${currency.format(price.discount)}` : '',
      price.freightRecovery > 0 ? `Pickup handling: ${currency.format(price.freightRecovery)}` : '',
      `Subtotal: ${currency.format(price.subtotal)}`,
      `Shipping: ${price.shipping > 0 ? currency.format(price.shipping) : 'Free'}`,
      `Total: ${currency.format(price.total)}`,
      `Valid until ${validUntil}`,
    ]
      .filter(Boolean)
      .join('\n')
    await navigator.clipboard.writeText(text)
    toast.success('Quote copied to clipboard')
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="quote-title"
      className="m-auto w-[min(92vw,28rem)] rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-2xl backdrop:bg-nav/60 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-start justify-between gap-4 bg-nav px-5 py-4 text-nav-foreground">
        <div>
          <p className="text-xs uppercase tracking-wider text-nav-foreground/60">Instant Quote</p>
          <h2 id="quote-title" className="text-lg font-bold">
            {quoteId}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quote"
          className="rounded-md p-1 text-nav-foreground/70 hover:bg-nav-foreground/10 hover:text-nav-foreground"
        >
          <X className="size-5" />
        </button>
      </div>
      <div className="flex flex-col gap-4 p-5">
        <dl className="flex flex-col gap-2 text-sm">
          {lines.map(([a, b]) => (
            <div key={a} className="flex justify-between gap-3">
              <dt className="text-muted-foreground">{a}</dt>
              <dd className="text-right font-medium">{b}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-col gap-1.5 border-t border-border pt-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Retail price</span>
            <span className="tabular-nums">{currency.format(price.retail)}</span>
          </div>
          {price.discount > 0 && (
            <div className="flex justify-between text-success">
              <span>Bulk discount ({price.tier.pct}%)</span>
              <span className="tabular-nums">-{currency.format(price.discount)}</span>
            </div>
          )}
          {price.freightRecovery > 0 && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Wholesale pickup handling</span>
              <span className="tabular-nums">{currency.format(price.freightRecovery)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="tabular-nums">{currency.format(price.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Shipping</span>
            <span className="tabular-nums">{price.shipping > 0 ? currency.format(price.shipping) : 'Free'}</span>
          </div>
          <div className="flex items-baseline justify-between pt-1">
            <span className="font-semibold">Quote total</span>
            <span className="text-2xl font-bold tabular-nums">{currency.format(price.total)}</span>
          </div>
          <p className="text-xs text-muted-foreground">Valid until {validUntil}. Taxes calculated at checkout.</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={copy}
            className="flex h-10 items-center justify-center gap-1.5 rounded-lg border border-border text-sm font-semibold hover:bg-muted"
          >
            <Copy className="size-4" aria-hidden />
            Copy Quote
          </button>
          <button
            type="button"
            onClick={() => {
              onAddToCart()
              onClose()
            }}
            className="flex h-10 items-center justify-center gap-1.5 rounded-lg bg-cta text-sm font-bold text-cta-foreground hover:bg-cta/90"
          >
            <ShoppingCart className="size-4" aria-hidden />
            Add to Cart
          </button>
        </div>
      </div>
    </dialog>
  )
}
