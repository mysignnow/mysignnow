'use client'

import { ChevronDown, PackageSearch, Save, ShoppingCart, Signpost, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { currency, PRODUCTS, ROUTING, type ProductId } from '@/lib/catalog'
import { useStudio, type Order } from '@/lib/studio-store'
import { cn } from '@/lib/utils'
import { Popover } from './primitives'

const STATUS_STEPS: Order['status'][] = ['Received', 'Proof Approved', 'In Production', 'Shipped']

const navButton =
  'relative inline-flex h-9 items-center gap-2 rounded-lg px-2.5 text-sm font-medium text-nav-foreground/85 transition-colors hover:bg-nav-foreground/10 hover:text-nav-foreground outline-none focus-visible:ring-2 focus-visible:ring-nav-foreground/50'

export function TopNav() {
  const { state, dispatch } = useStudio()
  const cartTotal = state.cart.reduce((sum, c) => sum + c.total, 0)

  const saveProject = () => {
    const { cart: _cart, orders: _orders, selectedId: _sel, ...project } = state
    const blob = new Blob([JSON.stringify({ version: 1, savedAt: new Date().toISOString(), project }, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${state.projectName.replace(/[^a-z0-9]+/gi, '-').toLowerCase() || 'sign-project'}.msn.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Project saved', { description: 'Your design file has been downloaded.' })
  }

  return (
    <header className="sticky top-0 z-40 border-b border-nav-foreground/10 bg-nav text-nav-foreground">
      <div className="flex h-14 items-center gap-2 px-3 md:gap-4 md:px-4">
        <a href="#" className="flex shrink-0 items-center gap-2.5" aria-label="My Sign Now home">
          <span className="flex size-8 items-center justify-center rounded-lg bg-cta text-cta-foreground">
            <Signpost className="size-4.5" aria-hidden />
          </span>
          <span className="hidden flex-col leading-none sm:flex">
            <span className="text-sm font-extrabold tracking-tight">My Sign Now</span>
            <span className="text-[11px] font-medium text-nav-foreground/60">Web-to-Print Studio</span>
          </span>
        </a>

        <span aria-hidden className="hidden h-6 w-px bg-nav-foreground/15 md:block" />

        <div className="relative">
          <label htmlFor="product-select" className="sr-only">
            Product
          </label>
          <select
            id="product-select"
            value={state.productId}
            onChange={(e) => dispatch({ type: 'setProduct', productId: e.target.value as ProductId })}
            className="h-9 max-w-44 appearance-none rounded-lg border border-nav-foreground/15 bg-nav-foreground/5 pr-8 pl-3 text-sm font-semibold text-nav-foreground outline-none hover:bg-nav-foreground/10 focus-visible:ring-2 focus-visible:ring-nav-foreground/50 sm:max-w-none"
          >
            {PRODUCTS.map((p) => (
              <option key={p.id} value={p.id} className="text-foreground">
                {p.name}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-nav-foreground/60"
            aria-hidden
          />
        </div>

        <label htmlFor="project-name" className="sr-only">
          Project name
        </label>
        <input
          id="project-name"
          value={state.projectName}
          onChange={(e) => dispatch({ type: 'setProjectName', name: e.target.value })}
          className="hidden h-9 min-w-0 max-w-56 flex-1 truncate rounded-lg border border-transparent bg-transparent px-2 text-sm text-nav-foreground/80 outline-none hover:border-nav-foreground/15 focus-visible:border-nav-foreground/30 lg:block"
        />

        <div className="ml-auto flex items-center gap-1">
          <Popover
            label="Order status"
            align="end"
            panelClassName="w-80"
            trigger={({ toggle, open }) => (
              <button
                type="button"
                onClick={toggle}
                aria-expanded={open}
                className={cn(navButton, open && 'bg-nav-foreground/10')}
              >
                <PackageSearch className="size-4.5" aria-hidden />
                <span className="hidden md:inline">Order Status</span>
              </button>
            )}
          >
            {() => (
              <div className="flex flex-col gap-3">
                <p className="text-sm font-semibold">Order Status</p>
                {state.orders.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No orders yet. Place an order from your cart to track production here.
                  </p>
                ) : (
                  <ul className="flex max-h-80 flex-col gap-3 overflow-auto">
                    {state.orders.map((o) => {
                      const stepIdx = STATUS_STEPS.indexOf(o.status)
                      return (
                        <li key={o.id} className="rounded-lg border border-border p-3">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-semibold">{o.id}</span>
                            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                              {o.status}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {o.quantity} × {o.label}
                          </p>
                          <p className="text-xs text-muted-foreground">via {ROUTING[o.routing].partner}</p>
                          <ol className="mt-2 grid grid-cols-4 gap-1" aria-label="Production progress">
                            {STATUS_STEPS.map((s, i) => (
                              <li
                                key={s}
                                title={s}
                                className={cn('h-1.5 rounded-full', i <= stepIdx ? 'bg-primary' : 'bg-muted')}
                              >
                                <span className="sr-only">
                                  {s} {i <= stepIdx ? '(complete)' : ''}
                                </span>
                              </li>
                            ))}
                          </ol>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            )}
          </Popover>

          <Popover
            label="Shopping cart"
            align="end"
            panelClassName="w-80"
            trigger={({ toggle, open }) => (
              <button
                type="button"
                onClick={toggle}
                aria-expanded={open}
                aria-label={`Cart, ${state.cart.length} items`}
                className={cn(navButton, open && 'bg-nav-foreground/10')}
              >
                <ShoppingCart className="size-4.5" aria-hidden />
                {state.cart.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex size-4.5 items-center justify-center rounded-full bg-cta text-[10px] font-bold text-cta-foreground">
                    {state.cart.length}
                  </span>
                )}
              </button>
            )}
          >
            {(close) => (
              <div className="flex flex-col gap-3">
                <p className="text-sm font-semibold">Your Cart</p>
                {state.cart.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Your cart is empty. Design a sign and add it here.</p>
                ) : (
                  <>
                    <ul className="flex max-h-64 flex-col divide-y divide-border overflow-auto">
                      {state.cart.map((c) => (
                        <li key={c.id} className="flex items-start gap-2 py-2">
                          <div className="flex min-w-0 flex-1 flex-col">
                            <span className="text-sm font-medium">{c.label}</span>
                            <span className="text-xs text-muted-foreground">
                              Qty {c.quantity} · {ROUTING[c.routing].partner}
                            </span>
                          </div>
                          <span className="text-sm font-semibold tabular-nums">{currency.format(c.total)}</span>
                          <button
                            type="button"
                            aria-label="Remove item"
                            onClick={() => dispatch({ type: 'removeFromCart', id: c.id })}
                            className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                    <div className="flex items-baseline justify-between border-t border-border pt-2">
                      <span className="text-sm text-muted-foreground">Total</span>
                      <span className="text-lg font-bold tabular-nums">{currency.format(cartTotal)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        dispatch({ type: 'placeOrder' })
                        close()
                        toast.success('Order placed!', { description: 'Track it anytime from Order Status.' })
                      }}
                      className="h-10 rounded-lg bg-cta text-sm font-bold text-cta-foreground hover:bg-cta/90"
                    >
                      Place Order
                    </button>
                  </>
                )}
              </div>
            )}
          </Popover>

          <button
            type="button"
            onClick={saveProject}
            className="ml-1 inline-flex h-9 items-center gap-2 rounded-lg bg-nav-foreground px-3 text-sm font-semibold text-nav transition-colors hover:bg-nav-foreground/90 outline-none focus-visible:ring-2 focus-visible:ring-nav-foreground/50 focus-visible:ring-offset-2 focus-visible:ring-offset-nav"
          >
            <Save className="size-4" aria-hidden />
            <span className="hidden sm:inline">Save Project</span>
          </button>
        </div>
      </div>
    </header>
  )
}
