import * as T from 'three'
// Wrap the eyes round the face so they also read at three quarters.
export function portrait(gran: boolean, helper: boolean, glasses: boolean, compact: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = compact ? 512 : 1024
  canvas.height = canvas.width / 2
  const c = canvas.getContext('2d')!
  const ink = '#352531'
  c.fillStyle = gran ? '#ffd6b2' : helper ? '#ffbc8d' : '#ffc290'
  if (compact) c.scale(0.5, 0.5)
  c.fillRect(0, 0, 1024, 512)
  c.translate(512, 256)
  c.scale(1024 / Math.PI / 100, 1024 / Math.PI / 100)
  c.lineCap = 'round'
  function oval(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
    c.fill()
  }
  function arc(x: number, y: number, w: number, h: number, t: number, color = ink) {
    c.strokeStyle = color
    c.lineWidth = t
    c.beginPath()
    c.moveTo(x - w, y)
    c.quadraticCurveTo(x, y + h, x + w, y)
    c.stroke()
  }
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    const blush = c.createRadialGradient(28, 13, 0, 28, 13, 14)
    blush.addColorStop(0, '#ef654ca8')
    blush.addColorStop(1, '#f9794a00')
    c.fillStyle = blush
    c.fillRect(14, -4, 30, 34)
    if (helper) for (let j = 0; j < 3; j++) oval(23 + j * 4, 12 + (j % 2) * 3, 0.9, 1, '#c36d43')
    if (gran) {
      arc(17, 5, 5.8, -6, 2.5)
      arc(29, 6, 1.8, 1, 1.2, '#b95b46')
    } else {
      const h = helper ? 8.4 : 7.2
      oval(17, 3, 7.6, h + 0.9, ink)
      oval(17, 4, 7.1, h, '#fffcf5')
      oval(16, 3, 5.9, h, ink)
      oval(16, 3 + h * 0.55, 4.8, h * 0.37, helper ? '#b5753d' : '#90533a')
      oval(15, 2, 3.55, h * 0.71, ink)
      oval(14, 0, 2.05, 2.2, '#fff')
      arc(17, 3 - h * 0.49, 7.8, -h, 2.1)
      if (helper) arc(24, -2, 2, 3.5, 1.9)
    }
    if (glasses) {
      c.beginPath()
      c.ellipse(17, 5, 12, 10, 0, 0, Math.PI * 2)
      c.lineWidth = 1.65
      c.strokeStyle = '#6f3032'
      c.stroke()
      arc(34, 3, 5, -2, 1.5, '#6f3032')
    }
    c.translate(18, -10)
    c.rotate(helper || gran ? 0.14 : -0.165)
    arc(0, 0, 6.6, -3, gran ? 2 : 2.7, gran ? '#8b685f' : ink)
    c.restore()
  }
  if (glasses) arc(0, 4, 5, -3, 1.33, '#6f3032')
  arc(0, 10, 1.6, 1.22, 1.62, '#d77c5f')
  if (helper) {
    arc(0, 15, 6.4, 8, 2.5, '#883430')
    arc(0, 15, 5, 3, 2, '#912932')
  } else arc(0, 16, gran ? 7 : 5.3, gran ? 6.5 : 4, 2, '#8b392f')
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
