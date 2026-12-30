import { brand } from '../data/home'

export type CardDetails = { schoolName: string; code: string; sentOn: string }

export const cardHint = 'Use this code to check your status'

export const cardFileName = (schoolName: string) => `zema-learn-${schoolName.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '') || 'school'}-code.png`

const width = 1200
const height = 750
const font = (size: number, weight = 500) => `${weight} ${size}px "Inter Tight Variable", system-ui, sans-serif`

/** Splits a long name into at most two lines, shortening the second. */
function lines(context: CanvasRenderingContext2D, text: string, room: number) {
  const words = text.split(/\s+/)
  const found = ['']
  for (const word of words) {
    const next = `${found.at(-1)} ${word}`.trim()
    if (context.measureText(next).width <= room || !found.at(-1)) found[found.length - 1] = next
    else found.push(word)
  }
  if (found.length > 2) found.splice(1, found.length - 1, `${found.slice(1).join(' ')}`)
  return found.map((line) => {
    if (context.measureText(line).width <= room) return line
    let short = line
    while (short && context.measureText(`${short}...`).width > room) short = short.slice(0, -1)
    return `${short}...`
  })
}

/** Draws the card in the colors of the current theme. No phone, email or license. */
export async function drawCard({ schoolName, code, sentOn }: CardDetails): Promise<Blob> {
  await document.fonts.load(font(40))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')!
  const styles = getComputedStyle(document.documentElement)
  const color = (name: string, alpha = 1) => `rgb(${styles.getPropertyValue(`--${name}`).trim()} / ${alpha})`

  context.fillStyle = color('ink')
  context.fillRect(0, 0, width, height)
  context.beginPath()
  context.roundRect(40, 40, width - 80, height - 80, 48)
  context.fillStyle = color('panel')
  context.fill()
  context.lineWidth = 3
  context.strokeStyle = color('main', 0.3)
  context.stroke()

  // The logo: two halves of a ring, then the name.
  context.save()
  context.translate(96, 96)
  context.scale(2.25, 2.25)
  context.lineWidth = 6
  context.strokeStyle = color('main')
  context.stroke(new Path2D('M13 3.4a13 13 0 0 0 0 25.2'))
  context.stroke(new Path2D('M19 3.4a13 13 0 0 1 0 25.2'))
  context.restore()
  context.fillStyle = color('main')
  context.textBaseline = 'middle'
  context.font = font(46)
  context.fillText(`${brand}.`, 190, 133)

  context.textBaseline = 'alphabetic'
  context.font = font(52)
  const name = lines(context, schoolName, width - 200)
  name.forEach((line, index) => context.fillText(line, 100, 270 + index * 62))

  context.textAlign = 'center'
  context.font = font(118, 600)
  context.letterSpacing = '6px'
  context.fillText(code, width / 2, 500, width - 200)
  context.letterSpacing = '0px'
  context.font = font(36)
  context.fillText(cardHint, width / 2, 570)
  context.textAlign = 'left'
  context.fillStyle = color('main', 0.75)
  context.font = font(32)
  context.fillText(`Sent on ${sentOn}`, 100, 658)

  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('no image'))), 'image/png'))
}

export function download(blob: Blob, name: string) {
  const address = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = address
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  // Phones can take a moment to start saving.
  setTimeout(() => URL.revokeObjectURL(address), 60_000)
}

/** Also works where the clipboard is not offered, such as a plain http address. */
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const box = document.createElement('textarea')
    box.value = text
    document.body.append(box)
    box.select()
    const done = document.execCommand('copy')
    box.remove()
    if (!done) throw new Error('not copied')
  }
}
