import { FRONT_CSS } from '@/front/frontCss'

/*
 * Rasterize the live front page (exactly as it sits in the viewport) into a
 * canvas, via an SVG <foreignObject>. The front page uses only system fonts
 * and the self-contained FRONT_CSS, so the snapshot is pixel-identical and the
 * swap from DOM to WebGL is invisible.
 *
 * Rejects if the browser refuses (e.g. taints the canvas); callers fall back
 * to a crossfade.
 */
export async function snapshotFront(node, scale) {
  if (!node) throw new Error('no page to snapshot')
  const W = window.innerWidth
  const H = window.innerHeight
  const layoutW = document.documentElement.clientWidth || W
  const xml = new XMLSerializer().serializeToString(node.cloneNode(true))

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">` +
    `<foreignObject x="0" y="0" width="${W}" height="${H}">` +
    `<div xmlns="http://www.w3.org/1999/xhtml" style="width:${W}px;height:${H}px;overflow:hidden;margin:0;padding:0;background:#ffffff">` +
    `<style>${FRONT_CSS}</style>` +
    `<div style="width:${layoutW}px;transform:translateY(${-window.scrollY}px)">${xml}</div>` +
    `</div></foreignObject></svg>`

  const img = new Image()
  await new Promise((resolve, reject) => {
    img.onload = resolve
    img.onerror = () => reject(new Error('snapshot failed to render'))
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
  })

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(W * scale)
  canvas.height = Math.round(H * scale)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
  ctx.getImageData(0, 0, 1, 1) // throws if the browser tainted the canvas
  return canvas
}
