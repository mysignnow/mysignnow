'use client'

import { Check, Minus, Plus, TrendingUp } from 'lucide-react'
import { currency, DISCOUNT_TIERS, getNextTier, SUBSTRATES, type SubstrateId } from '@/lib/catalog'
import { useStudio } from '@/lib/studio-store'
import { cn } from '@/lib/utils'
import { PanelSection, Switch } from './primitives'

const QUICK_QTY = [1, 10, 25, 50, 100]

export function SpecsPanel() {
  const { state, dispatch, derived } = useStudio()
  const { product, price } = derived
  const nextTier = getNextTier(state.quantity)

  return (
    <div className="flex flex-col">
      <PanelSection title="Dimensions">
        <div className="grid grid-cols-3 gap-2">
          {product.sizes.map((s) => {
            const active = s.id === state.sizeId
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={active}
                onClick={() => dispatch({ type: 'setSize', sizeId: s.id })}
                className={cn(
                  'flex flex-col items-center gap-1.5 rounded-lg border px-2 py-2.5 text-xs font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  active ? 'border-primary bg-primary/5 text-primary' : 'border-border hover:border-foreground/30',
                )}
              >
                <span
                  aria-hidden
                  className={cn('rounded-[2px] border-2', active ? 'border-primary' : 'border-muted-foreground/50')}
                  style={{
                    width: `${Math.min(36, (s.widthIn / Math.max(s.widthIn, s.heightIn)) * 36)}px`,
                    height: `${Math.max(8, (s.heightIn / Math.max(s.widthIn, s.heightIn)) * 36)}px`,
                  }}
                />
                {s.label}
              </button>
            )
          })}
        </div>
      </PanelSection>

      <PanelSection title="Substrate">
        <div className="flex flex-col gap-2" role="radiogroup" aria-label="Substrate">
          {(Object.keys(SUBSTRATES) as SubstrateId[]).map((id) => {
            const sub = SUBSTRATES[id]
            const available = product.substrates.includes(id)
            const active = state.substrate === id
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={!available}
                onClick={() => dispatch({ type: 'setSubstrate', substrate: id })}
                className={cn(
                  'flex items-center gap-3 rounded-lg border p-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45',
                  active ? 'border-primary bg-primary/5' : 'border-border hover:border-foreground/30',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'flex size-5 shrink-0 items-center justify-center rounded-full border-2',
                    active ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground/40',
                  )}
                >
                  {active && <Check className="size-3" strokeWidth={3} />}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm font-semibold">{sub.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {available ? sub.detail : `Not available for ${product.shortName}s`}
                  </span>
                </span>
                <span className="text-xs font-medium tabular-nums text-muted-foreground">
                  {currency.format(sub.retailPerSqft)}/ft²
                </span>
              </button>
            )
          })}
        </div>
      </PanelSection>

      <PanelSection title="Print Sides">
        <div className="flex items-center justify-between gap-3 rounded-lg border border-border p-3">
          <div className="flex flex-col">
            <label htmlFor="double-sided" className="text-sm font-semibold">
              {state.doubleSided ? 'Double Sided' : 'Single Sided'}
            </label>
            <span className="text-xs text-muted-foreground">
              {state.doubleSided
                ? `+${Math.round((SUBSTRATES[state.substrate].doubleSidedMultiplier - 1) * 100)}% · design front & back`
                : 'Print on front only'}
            </span>
          </div>
          <Switch
            id="double-sided"
            label="Double-sided printing"
            checked={state.doubleSided}
            onChange={(value) => dispatch({ type: 'setDoubleSided', value })}
          />
        </div>
      </PanelSection>

      <PanelSection title="Quantity">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => dispatch({ type: 'setQuantity', quantity: state.quantity - 1 })}
            className="flex size-10 items-center justify-center rounded-lg border border-border hover:bg-muted"
          >
            <Minus className="size-4" />
          </button>
          <label htmlFor="qty" className="sr-only">
            Quantity
          </label>
          <input
            id="qty"
            type="number"
            inputMode="numeric"
            min={1}
            max={5000}
            value={state.quantity}
            onChange={(e) => dispatch({ type: 'setQuantity', quantity: Number(e.target.value) })}
            className="h-10 w-full flex-1 rounded-lg border border-input bg-background text-center text-base font-semibold tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => dispatch({ type: 'setQuantity', quantity: state.quantity + 1 })}
            className="flex size-10 items-center justify-center rounded-lg border border-border hover:bg-muted"
          >
            <Plus className="size-4" />
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_QTY.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => dispatch({ type: 'setQuantity', quantity: q })}
              className={cn(
                'rounded-md border px-2.5 py-1 text-xs font-medium tabular-nums transition-colors',
                state.quantity === q ? 'border-foreground bg-foreground text-background' : 'border-border hover:bg-muted',
              )}
            >
              {q}
            </button>
          ))}
        </div>
        <ul className="grid grid-cols-5 gap-1" aria-label="Bulk discount tiers">
          {DISCOUNT_TIERS.map((t) => {
            const active = price.tier.min === t.min
            const unlocked = state.quantity >= t.min
            return (
              <li
                key={t.min}
                className={cn(
                  'flex flex-col items-center rounded-md border py-1.5 text-center transition-colors',
                  active
                    ? 'border-success bg-success text-success-foreground'
                    : unlocked
                      ? 'border-success/40 bg-success/10 text-success'
                      : 'border-border text-muted-foreground',
                )}
              >
                <span className="text-[11px] font-semibold tabular-nums">{t.label}</span>
                <span className="text-[10px] font-medium">{t.pct ? `${t.pct}% off` : 'Base'}</span>
              </li>
            )
          })}
        </ul>
        {nextTier && (
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <TrendingUp className="size-3.5 text-success" aria-hidden />
            Add <span className="font-semibold text-foreground">{nextTier.min - state.quantity}</span> more to unlock{' '}
            <span className="font-semibold text-success">{nextTier.pct}% off</span>
          </p>
        )}
      </PanelSection>

      <PanelSection title="Live Pricing">
        <div className="flex flex-col gap-2 rounded-xl bg-nav p-4 text-nav-foreground">
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-nav-foreground/70">Retail Price</span>
            <span
              className={cn('text-sm tabular-nums', price.discount > 0 && 'text-nav-foreground/60 line-through')}
            >
              {currency.format(price.retail)}
            </span>
          </div>
          {price.discount > 0 && (
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-nav-foreground/70">Bulk discount ({price.tier.pct}%)</span>
              <span className="text-sm tabular-nums text-success-bright">-{currency.format(price.discount)}</span>
            </div>
          )}
          {price.freightRecovery > 0 && (
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-nav-foreground/70">Wholesale pickup handling</span>
              <span className="text-sm tabular-nums">+{currency.format(price.freightRecovery)}</span>
            </div>
          )}
          <div className="flex items-baseline justify-between border-t border-nav-foreground/15 pt-2">
            <span className="text-sm font-semibold">Subtotal</span>
            <span className="text-2xl font-bold tabular-nums">{currency.format(price.subtotal)}</span>
          </div>
          <p className="text-right text-xs tabular-nums text-nav-foreground/70">
            {currency.format(price.unitPrice)} / sign · {price.sqft.toFixed(2)} ft² each
          </p>
          <div className="mt-1 flex flex-col gap-1.5 rounded-lg bg-nav-foreground/5 p-3">
            <div className="flex items-baseline justify-between text-xs">
              <span className="text-nav-foreground/70">Est. production cost</span>
              <span className="tabular-nums">{currency.format(price.productionCost)}</span>
            </div>
            {price.inboundFreight > 0 && (
              <div className="flex items-baseline justify-between text-xs">
                <span className="text-nav-foreground/70">Inbound wholesale freight</span>
                <span className="tabular-nums">+{currency.format(price.inboundFreight)}</span>
              </div>
            )}
            <div className="flex items-baseline justify-between text-xs">
              <span className="text-nav-foreground/70">Est. profit margin</span>
              <span className="font-semibold tabular-nums text-success-bright">
                {currency.format(price.profit)} · {price.margin.toFixed(1)}%
              </span>
            </div>
            <div
              className="h-1.5 overflow-hidden rounded-full bg-nav-foreground/10"
              role="meter"
              aria-label="Profit margin"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(price.margin)}
            >
              <div
                className="h-full rounded-full bg-success-bright transition-all"
                style={{ width: `${Math.max(0, Math.min(100, price.margin))}%` }}
              />
            </div>
          </div>
        </div>
      </PanelSection>
    </div>
  )
}
