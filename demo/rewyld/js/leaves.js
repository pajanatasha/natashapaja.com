// Leaves in the wind: the small leaf shapes from the project card, now over the whole cover.
// They tumble in depth, follow the pointer's wind, and rest for a while on the title before the next gust.
import { calm } from './motion.js'
export const LEAF = 'M2 18C2 8 8 2 18 2c0 10-6 16-16 16z', INKS = ['#a3503c', '#8b8a55', '#c4964a', '#b86e50', '#84a385']
const pick = a => a[Math.random() * a.length | 0], rnd = (a, b) => a + Math.random() * (b - a)

function sprite(color, blur) { // one leaf, painted once
  const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'), p = new Path2D(LEAF)
  if (blur) g.filter = `blur(${blur}px)`
  g.translate(16, 16); g.scale(6.4, 6.4); g.fillStyle = color; g.fill(p)
  const s = g.createLinearGradient(2, 18, 18, 2); s.addColorStop(0, 'rgba(0,0,0,.22)'); s.addColorStop(.55, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(255,240,210,.3)'); g.fillStyle = s; g.fill(p)
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = .5; g.lineCap = 'round'; g.beginPath(); g.moveTo(1, 19); g.lineTo(13.5, 6.5)
  for (const k of [5, 7.5, 10]) { g.moveTo(k, 20 - k); g.lineTo(k + 3.4, 19.4 - k); g.moveTo(k, 20 - k); g.lineTo(k + .6, 16 - k) }
  g.stroke(); return c
}

// host: the element to fill. seats: elements whose top edge can hold a leaf. many: how many leaves.
export function leaves(host, { seats = [], many = 26, floor = true } = {}) {
  if (calm || !host) return () => {}
  const cv = document.createElement('canvas'); cv.className = 'leaves'; cv.setAttribute('aria-hidden', 'true'); host.append(cv)
  const g = cv.getContext('2d'), near = INKS.map(c => sprite(c, 7)), mid = INKS.map(c => sprite(c, 0))
  let W = 0, H = 0, spots = [], id = 0, seen = true, last = performance.now(), wind = 0, gust = 0, next = last + 4200, lift = 0, sy = scrollY
  const all = []
  const born = (l, first) => { const z = Math.random(); l.z = z < .15 ? 2 : z < .75 ? 1 : 0; l.s = [rnd(14, 20), rnd(26, 42), rnd(64, 118)][l.z] * (W < 600 ? .74 : 1); l.k = Math.random() * INKS.length | 0; l.x = rnd(-.25, 1) * W; l.y = first ? rnd(-.5, .9) * H : rnd(-140, -40); l.vx = 0; l.vy = rnd(22, 46) * (1 + l.z * .5); l.a = rnd(0, 6.3); l.va = rnd(-1, 1); l.t = rnd(0, 6.3); l.vt = rnd(.9, 2.2); l.o = first ? 1 : 0; l.rest = 0; l.can = l.z === 1 && Math.random() < .6; return l }
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2), b = host.getBoundingClientRect(); W = b.width; H = b.height; if (!W) return
    cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0)
    spots = seats.flatMap(s => [...host.querySelectorAll(s)]).map(e => { const r = e.getBoundingClientRect(); return [r.left - b.left, r.right - b.left, r.top - b.top + (e.dataset.seat ? +e.dataset.seat * r.height : 0)] })
  }
  size(); const n = Math.round(many * (W < 600 ? .6 : 1)); for (let i = 0; i < n; i++) all.push(born({}, true))
  const move = e => { wind = Math.max(-420, Math.min(420, wind + e.movementX * 5)); if (Math.abs(e.movementX) + Math.abs(e.movementY) < 5) return
    const b = host.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top
    for (const l of all) { const q = Math.hypot(l.x - x, l.y - y); if (q < 120) { l.rest = 0; l.free = 1.6; l.vx += e.movementX * 9 * (1 - q / 120); l.vy += e.movementY * 7 * (1 - q / 120) - 20 } } }
  const roll = () => { const d = scrollY - sy; sy = scrollY; lift = Math.max(-260, Math.min(260, lift + d * 3)) }
  const tick = now => {
    id = 0; const dt = Math.min(.05, (now - last) / 1000); last = now
    if (now > next) { gust = rnd(120, 300) * (Math.random() < .75 ? 1 : -1); next = now + rnd(5200, 9500) }
    gust *= 1 - dt * .55; wind *= 1 - dt * 1.7; lift *= 1 - dt * 2.4
    g.clearRect(0, 0, W, H)
    for (const l of all) {
      const push = (14 + wind + gust) * (.55 + l.z * .4)
      l.free = Math.max(0, (l.free || 0) - dt)
      if (l.rest > 0) { l.rest -= dt; l.sway = Math.sin(now / 420 + l.t) * .05; if (Math.abs(wind + gust) > 210 || Math.abs(lift) > 60 || l.rest <= 0) { l.rest = 0; l.free = 2; l.vy = -rnd(30, 80) } } else {
        l.t += l.vt * dt; l.vx += (push + Math.sin(l.t) * 46 - l.vx) * dt * 1.5; l.vy += ((30 + l.s * .7) - lift * (.5 + l.z * .3) + Math.cos(l.t * 2) * 16 - l.vy) * dt * 1.7
        const y0 = l.y; l.x += l.vx * dt; l.y += l.vy * dt; l.a += (l.va + l.vx * .006) * dt
        if (l.can && !l.free && l.vy > 0) for (const [a, b, top] of spots) if (l.x > a + 4 && l.x < b - 8 && y0 <= top - l.s * .22 && l.y >= top - l.s * .22 && Math.random() < .55) { l.y = top - l.s * .22; l.rest = rnd(4, 11); l.can = Math.random() < .5; break }
        if (floor && l.y > H - 14 - (l.k * 5) && !l.free && l.vy > 0 && l.z < 2) { l.y = H - 14 - l.k * 5; l.rest = rnd(3, 7); l.can = false; l.free = 0; l.down = 1 }
      }
      l.o = l.down && l.rest < 1.2 ? Math.max(0, l.o - dt) : Math.min(1, l.o + dt * 1.4)
      if (l.y > H + 120 || l.x > W + 160 || l.x < -260 || (l.down && l.o <= 0)) { l.down = 0; born(l); if (gust < -60 || wind < -60) l.x += W * .4 }
      const f = l.rest > 0 ? .5 : Math.cos(l.t * 1.3), e = Math.sin(l.t * .9) * .4
      g.save(); g.globalAlpha = l.o * [.72, .96, .6][l.z]; g.translate(l.x, l.y); g.rotate(l.rest > 0 ? l.a % .9 + (l.sway || 0) : l.a); g.transform(1, e * .5, 0, (Math.abs(f) * .8 + .2) * (f < 0 ? -1 : 1), 0, 0); g.drawImage((l.z === 2 ? near : mid)[l.k], -l.s / 2, -l.s / 2, l.s, l.s); g.restore()
    }
    if (seen) id = requestAnimationFrame(tick)
  }
  const wake = () => { if (!id && seen) { last = performance.now(); id = requestAnimationFrame(tick) } }
  const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake() }); eye.observe(host)
  const ro = new ResizeObserver(size); ro.observe(host); const late = [1500, 3200].map(ms => setTimeout(size, ms))
  addEventListener('pointermove', move, { passive: true }); addEventListener('scroll', roll, { passive: true }); wake()
  return () => { seen = false; cancelAnimationFrame(id); late.forEach(clearTimeout); eye.disconnect(); ro.disconnect(); removeEventListener('pointermove', move); removeEventListener('scroll', roll); cv.remove() }
}

// A gust that carries leaves across the whole window, used between pages and after a booking.
export function gustOver(layer, count = 34, ms = 1150) {
  for (let i = 0; i < count; i++) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), z = rnd(16, 74), y = rnd(-10, 100), d = Math.random() * .4
    s.setAttribute('viewBox', '0 0 20 20'); s.innerHTML = `<path d="${LEAF}" fill="${pick(INKS)}"/><path d="M1 19L13.500 6.500" stroke="#fff" stroke-opacity=".5" stroke-width=".6"/>`
    s.style.cssText = `position:absolute;left:0;top:${y}%;width:${z}px;height:${z}px;${z > 60 ? 'filter:blur(3px);' : ''}`
    layer.append(s)
    const r = rnd(-1, 1) * 360
    s.animate([{ transform: `translate(-14vw,${rnd(5, 22)}vh) rotate(0) rotateX(0)` }, { transform: `translate(45vw,${rnd(-14, 8)}vh) rotate(${r / 2}deg) rotateX(180deg)`, offset: .5 }, { transform: `translate(114vw,${rnd(-26, 6)}vh) rotate(${r}deg) rotateX(420deg)` }], { duration: ms * rnd(.75, 1.25), delay: d * ms, easing: 'cubic-bezier(.45,.1,.6,.95)', fill: 'both' }).finished.then(() => s.remove(), () => s.remove())
  }
}
