import { currency, DELIVERY, HARDWARE, ROUTING, SUBSTRATES } from './catalog'
import type { StudioState } from './studio-store'

export const PROOF_CONTAINER_ID = 'msn-proof-render'

interface ProofMeta {
  state: StudioState
  productName: string
  sizeLabel: string
  facilityName?: string
  subtotal: number
  unitPrice: number
  shipping: number
  total: number
}

export async function downloadProofPdf(meta: ProofMeta) {
  const [{ toPng }, { jsPDF }] = await Promise.all([import('html-to-image'), import('jspdf')])
  const container = document.getElementById(PROOF_CONTAINER_ID)
  if (!container) throw new Error('Proof renderer not mounted')

  const sides = meta.state.doubleSided ? (['front', 'back'] as const) : (['front'] as const)
  const images: { side: string; dataUrl: string; w: number; h: number }[] = []
  for (const side of sides) {
    const node = container.querySelector<HTMLElement>(`[data-proof-side="${side}"]`)
    if (!node) continue
    const dataUrl = await toPng(node, { pixelRatio: 2, backgroundColor: '#ffffff', cacheBust: true })
    images.push({ side, dataUrl, w: node.offsetWidth, h: node.offsetHeight })
  }

  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'letter' })
  const pageW = doc.internal.pageSize.getWidth()
  const pageH = doc.internal.pageSize.getHeight()
  const margin = 36
  const { state } = meta

  doc.setFillColor(15, 27, 61)
  doc.rect(0, 0, pageW, 56, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.text('MY SIGN NOW  |  Design Proof', margin, 35)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text(new Date().toLocaleDateString('en-US', { dateStyle: 'long' }), pageW - margin, 35, { align: 'right' })

  const panelW = pageW - margin * 2 - 220
  const gap = 16
  const slotW = images.length > 1 ? (panelW - gap) / 2 : panelW
  const slotH = pageH - 56 - margin * 2 - 60
  images.forEach((img, i) => {
    const scale = Math.min(slotW / img.w, slotH / img.h)
    const w = img.w * scale
    const h = img.h * scale
    const x = margin + i * (slotW + gap) + (slotW - w) / 2
    const y = 56 + margin + 18
    doc.setTextColor(100, 116, 139)
    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.text(`${img.side.toUpperCase()} SIDE`, margin + i * (slotW + gap), 56 + margin + 6)
    doc.addImage(img.dataUrl, 'PNG', x, y, w, h)
  })

  const sx = pageW - margin - 200
  let sy = 56 + margin + 6
  doc.setTextColor(15, 27, 61)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.text('JOB SPECIFICATIONS', sx, sy)
  sy += 18
  const rows: [string, string][] = [
    ['Project', state.projectName],
    ['Product', meta.productName],
    ['Size', meta.sizeLabel],
    ['Substrate', SUBSTRATES[state.substrate].name],
    ['Sides', state.doubleSided ? 'Double Sided' : 'Single Sided'],
    ['Hardware', HARDWARE[state.hardware].label],
    ['Quantity', String(state.quantity)],
    ['Routing', ROUTING[state.routing].partner],
    ...(meta.facilityName ? ([['Facility', meta.facilityName]] as [string, string][]) : []),
    ['Unit Price', currency.format(meta.unitPrice)],
    ['Fulfillment', DELIVERY[state.delivery].label],
    ['Subtotal', currency.format(meta.subtotal)],
    ['Shipping', meta.shipping > 0 ? currency.format(meta.shipping) : 'Free'],
    ['Total', currency.format(meta.total)],
  ]
  doc.setFontSize(9)
  for (const [k, v] of rows) {
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(100, 116, 139)
    doc.text(k, sx, sy)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(15, 23, 42)
    const lines = doc.splitTextToSize(v, 120)
    doc.text(lines, sx + 200, sy, { align: 'right' })
    sy += 16 * lines.length
  }

  doc.setDrawColor(203, 213, 225)
  doc.line(margin, pageH - margin - 20, margin + 260, pageH - margin - 20)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(100, 116, 139)
  doc.setFontSize(8)
  doc.text('Customer approval signature / date', margin, pageH - margin - 8)
  doc.text(
    'Colors on screen may vary from final print. Please review spelling, layout and contact details carefully.',
    pageW - margin,
    pageH - margin - 8,
    { align: 'right' },
  )

  const filename = `${state.projectName.replace(/[^a-z0-9]+/gi, '-').toLowerCase() || 'sign'}-proof.pdf`
  doc.save(filename)
}
