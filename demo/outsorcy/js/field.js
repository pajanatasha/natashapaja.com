// The matching field: one hundred companies as dots, standing in the rings of the logo. Every answer sends away the ones that do not fit, until five are left.
import { calm } from './motion.js'
import { SERVICES, PLACES } from './data.js'
const N = 100, rnd = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x) }
const DOTS = Array.from({ length: N }, (_, i) => ({ i, sv: SERVICES.map((_, k) => rnd(i, k) < .42), at: rnd(i, 9) * 6 | 0, bud: rnd(i, 10) * 5 | 0, x: 0, y: 0, r: 0, a: 0 }))
export const fits = q => { // q: { services, place, budget, done }
  let L = DOTS; const need = (f, min) => { const k = L.filter(f); if (k.length >= min) return k; return [...k, ...L.filter(d => !f(d)).slice(0, min - k.length)] }
  q.services?.forEach((s, n) => { const k = SERVICES.findIndex(x => x.id === s); L = need(d => d.sv[k], n ? Math.max(15, 24 - n * 4) : 24) }) // one company that can do all of it
  if (q.place) { const p = PLACES.findIndex(x => x.id === q.place); L = need(d => d.at === p || rnd(d.i, 20 + p) < .28, 11) }
  if (q.budget != null && q.budget < 5) L = need(d => Math.abs(d.bud - q.budget) < 2, 8)
  return q.done ? L.slice(0, 5) : L
}
export function field(cv, q) {
  const c = cv.getContext('2d'); let W, H, id, live = new Set(), T = new Map(), moving = true, seen = true
  const place = () => {
    const keep = fits(q); live = new Set(keep.map(d => d.i)); const R = Math.min(W, H) / 2, rings = []; let left = keep.length, k = 0
    if (left <= 5) rings.push([left, R * .56, R * .085]); else { const caps = left > 60 ? [14, 20, 28, 38] : left > 26 ? [12, 18, 26] : [12, 16]; let r = R * .44; for (const cap of caps) { const n = k === caps.length - 1 ? left : Math.min(cap, left); if (n > 0) rings.push([n, r, R * (k % 2 ? .021 : .03)]); left -= n; r += R * .145; k++ } }
    let j = 0; rings.forEach(([n, r, z], ri) => { for (let m = 0; m < n; m++) { const d = keep[j++]; T.set(d.i, { a: m / n * Math.PI * 2 - Math.PI / 2 + ri * .13, r, z, sp: (ri % 2 ? -1 : 1) * .045 }) } })
    DOTS.forEach(d => { if (!live.has(d.i)) T.set(d.i, { a: rnd(d.i, 30) * 6.283, r: R * (1.02 + rnd(d.i, 31) * .34), z: R * .009, sp: .008, off: 1 }) }); moving = true
  }
  const size = () => { const b = cv.getBoundingClientRect(), p = Math.min(2, devicePixelRatio); W = b.width; H = b.height; cv.width = W * p; cv.height = H * p; c.setTransform(p, 0, 0, p, 0, 0); place() }
  const draw = (s, snap) => { c.clearRect(0, 0, W, H); for (const d of DOTS) { const t = T.get(d.i), a = t.a + s * t.sp, x = Math.cos(a) * t.r, y = Math.sin(a) * t.r, k = snap ? 1 : .045 + rnd(d.i, 40) * .05; d.x += (x - d.x) * k; d.y += (y - d.y) * k; d.r += (t.z - d.r) * k; d.a += ((t.off ? .22 : 1) - d.a) * k; c.globalAlpha = d.a; c.fillStyle = '#2f29c4'; c.beginPath(); c.arc(W / 2 + d.x, H / 2 + d.y, Math.max(.5, d.r), 0, 6.283); c.fill() } }
  const ro = new ResizeObserver(size); size(); DOTS.forEach(d => { d.x = d.y = d.r = d.a = 0 }); draw(0, calm); ro.observe(cv)
  const io = new IntersectionObserver(l => { seen = l[0].isIntersecting }); io.observe(cv)
  const loop = n => { id = requestAnimationFrame(loop); if (seen) draw(n / 1000) }; if (!calm) id = requestAnimationFrame(loop)
  return { set(o) { Object.assign(q, o); place(); if (calm) draw(0, true); return live.size }, count: () => live.size, stop() { cancelAnimationFrame(id); ro.disconnect(); io.disconnect() } }
}
