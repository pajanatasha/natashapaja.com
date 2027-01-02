// The two waves of the design. The curves are the originals; their handles breathe slowly, and the dots of the logo travel along the crest.
import { calm } from './motion.js'
const A = [[1968, 0], [1830, 212, 1474, 176, 1232, 242.5], [1034, 297, 973, 433, 833, 525], [661, 638, 493, 729, 295, 781], [117, 828, -28, 787, -201, 840], [-325, 877, -426, 934, -500, 1001]]
const B = [[1968, 180], [1692, 416, 1336, 295, 1094, 338], [896, 373, 835, 462, 695, 521], [523, 595, 355, 654, 157, 688], [-21, 719, -166, 692, -339, 726], [-463, 751, -564, 787, -638, 831]]
let n = 0
export const wave = (cls = '') => `<div class="wave ${cls}" aria-hidden="true"><svg viewBox="0 0 1920 1001" preserveAspectRatio="none"><defs><linearGradient id="wg${++n}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path fill="url(#wg${n})"/><path fill="url(#wg${n})"/></svg></div>`
const bend = (P, s, k) => P.map((p, i) => p.map((v, j) => j % 2 ? v + Math.sin(s * k + i * 1.3 + (j >> 1) * .55) * (i ? 15 : 6) : v + Math.cos(s * k * .8 + i * 1.7) * (i && i < 5 ? 11 : 0)))
// joined smoothly: the first handle of a piece mirrors the last handle of the piece before
const smooth = P => { for (let i = 2; i < P.length; i++) { const a = P[i - 1], [x, y] = a.slice(-2), dx = x - a[2], dy = y - a[3], m = Math.hypot(P[i][0] - x, P[i][1] - y) / (Math.hypot(dx, dy) || 1); P[i][0] = x + dx * m; P[i][1] = y + dy * m } return P }
const d = P => `M${P[0].map(v => v.toFixed(1))}` + P.slice(1).map(p => 'C' + p.map(v => v.toFixed(1))).join('') + 'V1001H1968Z'
const at = (P, u) => { const i = Math.min(4, u | 0), k = u - i, a = P[i].slice(-2), c = P[i + 1], q = 1 - k, f = j => q ** 3 * a[j] + 3 * q * q * k * c[j] + 3 * q * k * k * c[2 + j] + k ** 3 * c[4 + j]; return [f(0), f(1)] }
export function waves(root) {
  const list = [...root.querySelectorAll('.wave')].map(el => {
    const o = { el, p: el.querySelectorAll('path'), on: true, dots: [] }
    if (el.classList.contains('dots')) for (let i = 0; i < 15; i++) { const s = document.createElement('i'), z = [5, 8, 12][i % 3]; s.style.cssText = `width:${z}px;height:${z}px;margin:${-z / 2}px`; el.append(s); o.dots.push({ s, u: i / 15 * 2.5, v: .03 + (i * 7 % 5) * .006, up: (i * 37 % 46) - 12 }) }
    return o
  })
  if (!list.length) return () => {}
  const paint = s => { for (const o of list) { if (!o.on) continue; const a = smooth(bend(A, s, .5)), b = smooth(bend(B, s, .38)); o.p[0].setAttribute('d', d(a)); o.p[1].setAttribute('d', d(b)); const w = o.el.clientWidth / 1920, h = o.el.clientHeight / 1001; for (const t of o.dots) { const u = (t.u + s * t.v) % 2.5, [x, y] = at(a, u); t.s.style.transform = `translate(${(x * w).toFixed(1)}px,${(y * h - t.up).toFixed(1)}px)`; t.s.style.opacity = Math.min(1, u * 4, (2.5 - u) * 3) * .75 } } }
  paint(0); if (calm) return () => {}
  const io = new IntersectionObserver(l => l.forEach(e => { list.find(o => o.el === e.target).on = e.isIntersecting })); list.forEach(o => io.observe(o.el))
  let id, last = 0; const loop = now => { id = requestAnimationFrame(loop); if (now - last < 30) return; last = now; paint(now / 1000) }; id = requestAnimationFrame(loop)
  return () => { cancelAnimationFrame(id); io.disconnect() }
}
