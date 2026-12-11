'use client'

import { createContext, useContext, useMemo, useReducer, type Dispatch, type ReactNode } from 'react'
import {
  calculatePrice,
  type DeliveryId,
  getProduct,
  getSize,
  type HardwareId,
  type ProductId,
  type RoutingId,
  type SubstrateId,
} from './catalog'

export type Side = 'front' | 'back'
export type FontStyle = 'display' | 'sans' | 'script'
export type BadgeId =
  | 'for-sale'
  | 'open-house'
  | 'sold'
  | 'price-reduced'
  | 'arrow-left'
  | 'arrow-right'
  | 'arrow-up'

interface BaseElement {
  id: string
  /** Center position as a fraction (0–1) of sign width/height */
  x: number
  y: number
  rotation: number
}

export interface TextElement extends BaseElement {
  kind: 'text'
  text: string
  font: FontStyle
  /** Font size as a fraction of sign height */
  size: number
  color: string
  strokeColor: string
  strokeWidth: number
  arc: boolean
  arcAngle: number
}

export interface BadgeElement extends BaseElement {
  kind: 'badge'
  badgeId: BadgeId
  /** Badge height as a fraction of sign height */
  size: number
  color: string
  textColor: string
}

export interface ImageElement extends BaseElement {
  kind: 'image'
  src: string
  aspect: number
  /** Image height as a fraction of sign height */
  size: number
}

export type SignElement = TextElement | BadgeElement | ImageElement

export interface CartItem {
  id: string
  label: string
  quantity: number
  total: number
  routing: RoutingId
}

export interface Order {
  id: string
  label: string
  quantity: number
  total: number
  routing: RoutingId
  placedAt: number
  status: 'Received' | 'Proof Approved' | 'In Production' | 'Shipped'
}

export interface StudioState {
  projectName: string
  productId: ProductId
  sizeId: string
  substrate: SubstrateId
  doubleSided: boolean
  hardware: HardwareId
  quantity: number
  routing: RoutingId
  delivery: DeliveryId
  facility: string
  side: Side
  background: Record<Side, string>
  elements: Record<Side, SignElement[]>
  selectedId: string | null
  cart: CartItem[]
  orders: Order[]
}

type Action =
  | { type: 'setProduct'; productId: ProductId }
  | { type: 'setSize'; sizeId: string }
  | { type: 'setSubstrate'; substrate: SubstrateId }
  | { type: 'setDoubleSided'; value: boolean }
  | { type: 'setHardware'; hardware: HardwareId }
  | { type: 'setQuantity'; quantity: number }
  | { type: 'setRouting'; routing: RoutingId }
  | { type: 'setDelivery'; delivery: DeliveryId }
  | { type: 'setFacility'; facility: string }
  | { type: 'setSide'; side: Side }
  | { type: 'setBackground'; color: string }
  | { type: 'setProjectName'; name: string }
  | { type: 'addElement'; element: SignElement }
  | { type: 'updateElement'; id: string; patch: Partial<SignElement> }
  | { type: 'removeElement'; id: string }
  | { type: 'duplicateElement'; id: string }
  | { type: 'select'; id: string | null }
  | { type: 'bringForward'; id: string }
  | { type: 'sendBack'; id: string }
  | { type: 'clearCanvas' }
  | { type: 'addToCart'; item: CartItem }
  | { type: 'removeFromCart'; id: string }
  | { type: 'placeOrder' }

export const uid = () => Math.random().toString(36).slice(2, 10)

const initialState: StudioState = {
  projectName: 'Untitled Sign Project',
  productId: 'yard',
  sizeId: '18x24',
  substrate: 'coroplast',
  doubleSided: false,
  hardware: 'stakes',
  quantity: 10,
  routing: 'local',
  delivery: 'pickup',
  facility: '903signs',
  side: 'front',
  background: { front: '#ffffff', back: '#ffffff' },
  elements: {
    front: [
      {
        id: 'seed-badge',
        kind: 'badge',
        badgeId: 'for-sale',
        x: 0.5,
        y: 0.22,
        rotation: 0,
        size: 0.24,
        color: '#d7263d',
        textColor: '#ffffff',
      },
      {
        id: 'seed-title',
        kind: 'text',
        text: 'MY SIGN NOW',
        font: 'display',
        x: 0.5,
        y: 0.58,
        rotation: 0,
        size: 0.2,
        color: '#0f1b3d',
        strokeColor: '#ffffff',
        strokeWidth: 0,
        arc: false,
        arcAngle: 40,
      },
      {
        id: 'seed-phone',
        kind: 'text',
        text: '(855) 885-3555',
        font: 'sans',
        x: 0.5,
        y: 0.82,
        rotation: 0,
        size: 0.1,
        color: '#1d4ed8',
        strokeColor: '#ffffff',
        strokeWidth: 0,
        arc: false,
        arcAngle: 40,
      },
    ],
    back: [],
  },
  selectedId: null,
  cart: [],
  orders: [],
}

function mapSide(state: StudioState, fn: (els: SignElement[]) => SignElement[]): StudioState {
  return { ...state, elements: { ...state.elements, [state.side]: fn(state.elements[state.side]) } }
}

function reducer(state: StudioState, action: Action): StudioState {
  switch (action.type) {
    case 'setProduct': {
      const product = getProduct(action.productId)
      return {
        ...state,
        productId: product.id,
        sizeId: product.defaultSizeId,
        substrate: product.defaultSubstrate,
        hardware: product.defaultHardware,
      }
    }
    case 'setSize':
      return { ...state, sizeId: action.sizeId }
    case 'setSubstrate':
      return { ...state, substrate: action.substrate }
    case 'setDoubleSided':
      return { ...state, doubleSided: action.value, side: action.value ? state.side : 'front' }
    case 'setHardware':
      return { ...state, hardware: action.hardware }
    case 'setQuantity':
      return { ...state, quantity: Math.min(5000, Math.max(1, Math.round(action.quantity) || 1)) }
    case 'setRouting':
      return { ...state, routing: action.routing }
    case 'setDelivery':
      return { ...state, delivery: action.delivery }
    case 'setFacility':
      return { ...state, facility: action.facility }
    case 'setSide':
      return { ...state, side: action.side, selectedId: null }
    case 'setBackground':
      return { ...state, background: { ...state.background, [state.side]: action.color } }
    case 'setProjectName':
      return { ...state, projectName: action.name }
    case 'addElement':
      return { ...mapSide(state, (els) => [...els, action.element]), selectedId: action.element.id }
    case 'updateElement':
      return mapSide(state, (els) =>
        els.map((el) => (el.id === action.id ? ({ ...el, ...action.patch } as SignElement) : el)),
      )
    case 'removeElement':
      return {
        ...mapSide(state, (els) => els.filter((el) => el.id !== action.id)),
        selectedId: state.selectedId === action.id ? null : state.selectedId,
      }
    case 'duplicateElement': {
      const source = state.elements[state.side].find((el) => el.id === action.id)
      if (!source) return state
      const copy = { ...source, id: uid(), x: Math.min(0.95, source.x + 0.04), y: Math.min(0.95, source.y + 0.04) }
      return { ...mapSide(state, (els) => [...els, copy]), selectedId: copy.id }
    }
    case 'select':
      return { ...state, selectedId: action.id }
    case 'bringForward':
      return mapSide(state, (els) => {
        const i = els.findIndex((el) => el.id === action.id)
        if (i < 0 || i === els.length - 1) return els
        const next = [...els]
        ;[next[i], next[i + 1]] = [next[i + 1], next[i]]
        return next
      })
    case 'sendBack':
      return mapSide(state, (els) => {
        const i = els.findIndex((el) => el.id === action.id)
        if (i <= 0) return els
        const next = [...els]
        ;[next[i], next[i - 1]] = [next[i - 1], next[i]]
        return next
      })
    case 'clearCanvas':
      return { ...mapSide(state, () => []), selectedId: null }
    case 'addToCart':
      return { ...state, cart: [...state.cart, action.item] }
    case 'removeFromCart':
      return { ...state, cart: state.cart.filter((c) => c.id !== action.id) }
    case 'placeOrder': {
      if (state.cart.length === 0) return state
      const now = Date.now()
      const newOrders: Order[] = state.cart.map((c, i) => ({
        ...c,
        id: `MSN-${String(now).slice(-6)}${i}`,
        placedAt: now,
        status: 'Received',
      }))
      return { ...state, cart: [], orders: [...newOrders, ...state.orders] }
    }
    default:
      return state
  }
}

interface StudioContextValue {
  state: StudioState
  dispatch: Dispatch<Action>
  derived: ReturnType<typeof useDerived>
}

const StudioContext = createContext<StudioContextValue | null>(null)

function useDerived(state: StudioState) {
  return useMemo(() => {
    const product = getProduct(state.productId)
    const size = getSize(product, state.sizeId)
    const price = calculatePrice({
      widthIn: size.widthIn,
      heightIn: size.heightIn,
      substrate: state.substrate,
      doubleSided: state.doubleSided,
      hardware: state.hardware,
      quantity: state.quantity,
      routing: state.routing,
      delivery: state.delivery,
    })
    const elements = state.elements[state.side]
    const selected = elements.find((el) => el.id === state.selectedId) ?? null
    return { product, size, price, elements, selected }
  }, [state])
}

export function StudioProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const derived = useDerived(state)
  const value = useMemo(() => ({ state, dispatch, derived }), [state, derived])
  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>
}

export function useStudio() {
  const ctx = useContext(StudioContext)
  if (!ctx) throw new Error('useStudio must be used within StudioProvider')
  return ctx
}
