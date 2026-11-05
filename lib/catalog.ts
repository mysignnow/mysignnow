export type SubstrateId = 'coroplast' | 'vinyl' | 'aluminum'
export type HardwareId = 'stakes' | 'grommets' | 'none'
export type RoutingId = 'local' | 'dropship'
export type ProductId = 'yard' | 'banner' | 'rider' | 'aluminum'

export interface SizeOption {
  id: string
  label: string
  widthIn: number
  heightIn: number
}

export interface Product {
  id: ProductId
  name: string
  shortName: string
  sizes: SizeOption[]
  defaultSizeId: string
  substrates: SubstrateId[]
  defaultSubstrate: SubstrateId
  defaultHardware: HardwareId
}

export interface Substrate {
  id: SubstrateId
  name: string
  detail: string
  retailPerSqft: number
  localCostPerSqft: number
  wholesaleCostPerSqft: number
  doubleSidedMultiplier: number
  boardColor: string
}

export const PRODUCTS: Product[] = [
  {
    id: 'yard',
    name: 'Yard Signs 18x24',
    shortName: 'Yard Sign',
    sizes: [
      { id: '18x24', label: '18" x 24"', widthIn: 24, heightIn: 18 },
      { id: '12x18', label: '12" x 18"', widthIn: 18, heightIn: 12 },
      { id: '24x36', label: '24" x 36"', widthIn: 36, heightIn: 24 },
    ],
    defaultSizeId: '18x24',
    substrates: ['coroplast', 'aluminum'],
    defaultSubstrate: 'coroplast',
    defaultHardware: 'stakes',
  },
  {
    id: 'banner',
    name: 'Vinyl Banners 3x6',
    shortName: 'Vinyl Banner',
    sizes: [
      { id: '3x6', label: "3' x 6'", widthIn: 72, heightIn: 36 },
      { id: '2x4', label: "2' x 4'", widthIn: 48, heightIn: 24 },
      { id: '4x8', label: "4' x 8'", widthIn: 96, heightIn: 48 },
    ],
    defaultSizeId: '3x6',
    substrates: ['vinyl'],
    defaultSubstrate: 'vinyl',
    defaultHardware: 'grommets',
  },
  {
    id: 'rider',
    name: 'Real Estate Riders',
    shortName: 'Rider',
    sizes: [
      { id: '6x24', label: '6" x 24"', widthIn: 24, heightIn: 6 },
      { id: '6x18', label: '6" x 18"', widthIn: 18, heightIn: 6 },
    ],
    defaultSizeId: '6x24',
    substrates: ['coroplast', 'aluminum'],
    defaultSubstrate: 'aluminum',
    defaultHardware: 'none',
  },
  {
    id: 'aluminum',
    name: 'Aluminum Signs',
    shortName: 'Aluminum Sign',
    sizes: [
      { id: '12x18', label: '12" x 18"', widthIn: 18, heightIn: 12 },
      { id: '18x24', label: '18" x 24"', widthIn: 24, heightIn: 18 },
      { id: '24x36', label: '24" x 36"', widthIn: 36, heightIn: 24 },
    ],
    defaultSizeId: '18x24',
    substrates: ['aluminum'],
    defaultSubstrate: 'aluminum',
    defaultHardware: 'grommets',
  },
]

export const SUBSTRATES: Record<SubstrateId, Substrate> = {
  coroplast: {
    id: 'coroplast',
    name: 'Corrugated Plastic 4mm',
    detail: 'Lightweight, weatherproof flutes',
    retailPerSqft: 6,
    localCostPerSqft: 1.6,
    wholesaleCostPerSqft: 2.1,
    doubleSidedMultiplier: 1.5,
    boardColor: '#ffffff',
  },
  vinyl: {
    id: 'vinyl',
    name: '13oz Vinyl',
    detail: 'Scrim banner, hemmed edges',
    retailPerSqft: 5,
    localCostPerSqft: 1.4,
    wholesaleCostPerSqft: 1.9,
    doubleSidedMultiplier: 1.6,
    boardColor: '#ffffff',
  },
  aluminum: {
    id: 'aluminum',
    name: 'Heavy Duty 0.080 Aluminum',
    detail: 'Rigid, rust-proof, 7+ yr life',
    retailPerSqft: 14,
    localCostPerSqft: 4.8,
    wholesaleCostPerSqft: 5.6,
    doubleSidedMultiplier: 1.45,
    boardColor: '#ffffff',
  },
}

export const HARDWARE: Record<HardwareId, { label: string; unitPrice: number; unitCost: number }> = {
  stakes: { label: 'Wire H-Stakes', unitPrice: 1.5, unitCost: 0.55 },
  grommets: { label: 'Metal Grommets', unitPrice: 0.5, unitCost: 0.1 },
  none: { label: 'No Hardware', unitPrice: 0, unitCost: 0 },
}

export const ROUTING: Record<
  RoutingId,
  { label: string; partner: string; turnaround: string; flatFee: number }
> = {
  local: {
    label: 'Local Production / In-House Pickup',
    partner: '903signs / B&D Signs',
    turnaround: '1–2 business days',
    flatFee: 0,
  },
  dropship: {
    label: 'Wholesale Blind Drop-Ship',
    partner: 'B2 Signs Network',
    turnaround: '3–5 business days',
    flatFee: 9.95,
  },
}

export type DeliveryId = 'pickup' | 'ground'

export const WHOLESALE_PICKUP_FREIGHT = 12
export const GROUND_SHIPPING_FEE = 15

export const DELIVERY: Record<DeliveryId, { label: string; blurb: string; customerFee: number }> = {
  pickup: {
    label: 'Local Shop Pickup',
    blurb: 'Pick up at the shop counter. No shipping charge.',
    customerFee: 0,
  },
  ground: {
    label: 'Standard Ground Delivery',
    blurb: 'Flat-rate ground shipping to the customer address.',
    customerFee: GROUND_SHIPPING_FEE,
  },
}

export const LOCAL_FACILITIES = [
  { id: '903signs', name: '903signs', location: 'Tyler, TX' },
  { id: 'bd-signs', name: 'B&D Signs', location: 'Longview, TX' },
] as const

export const DISCOUNT_TIERS = [
  { min: 1, pct: 0, label: '1–9' },
  { min: 10, pct: 15, label: '10+' },
  { min: 25, pct: 20, label: '25+' },
  { min: 50, pct: 30, label: '50+' },
  { min: 100, pct: 35, label: '100+' },
]

export function getProduct(id: ProductId) {
  return PRODUCTS.find((p) => p.id === id) ?? PRODUCTS[0]
}

export function getSize(product: Product, sizeId: string) {
  return product.sizes.find((s) => s.id === sizeId) ?? product.sizes[0]
}

export function getTier(qty: number) {
  let tier = DISCOUNT_TIERS[0]
  for (const t of DISCOUNT_TIERS) if (qty >= t.min) tier = t
  return tier
}

export function getNextTier(qty: number) {
  return DISCOUNT_TIERS.find((t) => t.min > qty) ?? null
}

export interface PriceInput {
  widthIn: number
  heightIn: number
  substrate: SubstrateId
  doubleSided: boolean
  hardware: HardwareId
  quantity: number
  routing: RoutingId
  delivery: DeliveryId
}

export function calculatePrice(input: PriceInput) {
  const sub = SUBSTRATES[input.substrate]
  const hw = HARDWARE[input.hardware]
  const sqft = (input.widthIn * input.heightIn) / 144
  const sidesMult = input.doubleSided ? sub.doubleSidedMultiplier : 1
  const unitRetail = Math.max(8, sqft * sub.retailPerSqft * sidesMult) + hw.unitPrice
  const retail = unitRetail * input.quantity
  const tier = getTier(input.quantity)
  const discount = retail * (tier.pct / 100)
  const discountedRetail = retail - discount

  const costPerSqft = input.routing === 'local' ? sub.localCostPerSqft : sub.wholesaleCostPerSqft
  const unitCost = sqft * costPerSqft * (input.doubleSided ? 1.35 : 1) + hw.unitCost
  const productionCost = unitCost * input.quantity + ROUTING[input.routing].flatFee

  // Wholesale jobs picked up at the shop must be freighted in from B2 Signs. The allowance is added to the
  // base cost and marked up at the job's own cost-to-retail ratio so the margin percentage is unchanged.
  const inboundFreight =
    input.delivery === 'pickup' && input.routing === 'dropship' ? WHOLESALE_PICKUP_FREIGHT : 0
  const markup = productionCost > 0 ? discountedRetail / productionCost : 1
  const freightRecovery = inboundFreight * markup

  const subtotal = discountedRetail + freightRecovery
  const cost = productionCost + inboundFreight
  const shipping = DELIVERY[input.delivery].customerFee
  const total = subtotal + shipping
  const profit = subtotal - cost
  const margin = subtotal > 0 ? (profit / subtotal) * 100 : 0

  return {
    sqft,
    unitRetail,
    retail,
    tier,
    discount,
    productionCost,
    inboundFreight,
    freightRecovery,
    subtotal,
    unitPrice: subtotal / input.quantity,
    shipping,
    total,
    cost,
    profit,
    margin,
  }
}

export const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
