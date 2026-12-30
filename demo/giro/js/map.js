// The Giro map: one camera over coast, routes and stops. Drag, wheel, buttons, or follow the car.
import { LAND, ROUTE, AT } from './route.js'
import { DAYS } from './data.js'
import { calm } from './motion.js'
import { t } from './i18n.js'

export const ROUTE_TONE = { 2: '#D9566E', 3: '#4CB457', 4: '#EDB022', 5: '#FFFFFF' }
const NS = 'http://www.w3.org/2000/svg'
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p?.append(e); return e }
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

export function giroMap(box, { days = [2, 3, 4, 5], pad = 1.25, onStop } = {}) {
  const svg = el('svg', { class: 'giro', role: 'img', 'aria-label': t('Map of the Giro from Rome to Bologna') })
  const uid = 'm' + Math.random().toString(36).slice(2, 7), defs = el('defs', {}, svg)
  defs.innerHTML = `<pattern id="${uid}d" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="3" cy="3" r="1.15" fill="#4a4a4a"/></pattern><radialGradient id="${uid}g"><stop offset="0" stop-color="#D8B443" stop-opacity=".16"/><stop offset=".45" stop-color="#D8B443" stop-opacity=".06"/><stop offset="1" stop-color="#D8B443" stop-opacity="0"/></radialGradient>`
  // the sea: rings that leave the coast
  if (!calm) for (let i = 0; i < 4; i++) el('path', { d: LAND, class: 'shore', style: `--i:${i}` }, svg)
  el('path', { d: LAND, class: 'land' }, svg); el('path', { d: LAND, fill: `url(#${uid}d)` }, svg); el('path', { d: LAND, class: 'coast' }, svg)
  const lit = el('circle', { r: 230, fill: `url(#${uid}g)`, class: 'lit' }, svg)
  const paths = {}
  for (const d of [2, 3, 4, 5]) {
    const base = el('path', { d: ROUTE[d], class: 'way', stroke: ROUTE_TONE[d], opacity: days.includes(d) ? .38 : .16 }, svg)
    const aura = el('path', { d: ROUTE[d], class: 'way aura', stroke: ROUTE_TONE[d] }, svg)
    const p = el('path', { d: ROUTE[d], class: 'way done', stroke: ROUTE_TONE[d] }, svg)
    const len = p.getTotalLength(); paths[d] = { p, len, base, aura }
    aura.style.strokeDasharray = len; aura.style.strokeDashoffset = len
    p.style.strokeDasharray = len; p.style.strokeDashoffset = len
  }
  // a light that runs the whole route while nobody drives
  const run = days.filter(d => paths[d]), total = run.reduce((a, d) => a + paths[d].len, 0); let sum = 0
  if (!calm) for (const d of run) {
    const { len } = paths[d], tail = Math.min(len * .5, 120), a = sum / total * .8 + .04; sum += len; const b = sum / total * .8 + .04
    const q = el('path', { d: ROUTE[d], class: 'way comet' }, svg); q.style.strokeDasharray = `${tail} ${len + tail}`
    q.animate([{ strokeDashoffset: tail, offset: 0 }, { strokeDashoffset: tail, offset: a }, { strokeDashoffset: -len, offset: b }, { strokeDashoffset: -len, offset: 1 }], { duration: 2600 + total * 3.4, delay: 1800, iterations: Infinity, fill: 'backwards' })
  }
  const seen = {}, marks = []
  for (const d of DAYS) for (const s of d.stops) if (!seen[s.at]) {
    seen[s.at] = 1
    const g = el('g', { class: 'stop', 'data-at': s.at }, svg), on = days.includes(d.n) || DAYS.some(x => days.includes(x.n) && x.stops.some(y => y.at === s.at))
    if (!on) g.classList.add('dim')
    el('circle', { r: ['rome', 'florence', 'bologna'].includes(s.at) ? 9 : 6 }, g)
    const right = !['gala', 'siena', 'velona', 'bagno', 'capra', 'rome', 'florence'].includes(s.at)
    const tx = el('text', { x: right ? -15 : 15, y: s.at === 'bologna' ? 17 : 5, 'text-anchor': right ? 'end' : 'start' }, g); tx.textContent = t(s.city)
    if (onStop) { g.classList.add('tap'); g.addEventListener('click', () => onStop(s)) }
    el('circle', { r: 9, class: 'ping' }, g)
    marks.push([g, AT[s.at]])
  }
  // the group: one gold point with four rings leads, smaller ones follow on the same road
  const dot = (g, r, rings) => { rings.forEach(([R, o], i) => el('circle', { r: R, 'fill-opacity': o, class: 'ring', style: `--i:${i}` }, g)); el('circle', { r, class: 'core' }, g) }
  const fleet = [1, .85, .7].map(o => { const g = el('g', { class: 'mate', opacity: o }, svg); dot(g, 4.2, [[15, .16], [10, .34]]); return g })
  const car = el('g', { class: 'car' }, svg); dot(car, 7, [[48, .1], [36, .16], [25, .26], [15, .5]])
  let nowDay = 1, nowF = 0
  const pos = { x: AT.rome[0], y: AT.rome[1] }
  const tilt = document.createElement('div'); tilt.className = 'tilt'; tilt.append(svg); box.append(tilt)

  let c = { x: 600, y: 640, w: 1400 }, goal = null, id = 0, rate = .085
  const draw = () => {
    const W = box.clientWidth || 1, H = box.clientHeight || 1, h = c.w * H / W, k = c.w / W, z = clamp(1.5 / k, .8, 1) // smaller on the wide view
    svg.setAttribute('viewBox', `${c.x - c.w / 2} ${c.y - h / 2} ${c.w} ${h}`)
    for (const [g, p] of marks) g.setAttribute('transform', `translate(${p[0]} ${p[1]}) scale(${k})`)
    car.setAttribute('transform', `translate(${pos.x} ${pos.y}) scale(${k * z})`)
    lit.setAttribute('transform', `translate(${pos.x} ${pos.y}) scale(${k})`)
    fleet.forEach((o, j) => {
      let d = nowDay, L = (paths[d]?.len || 0) * nowF - (62 + j * 36) * k * z
      while (L < 0 && paths[d - 1]) { d--; L += paths[d].len }
      if (!paths[d] || L < 0) { o.style.display = 'none'; return }
      const { p } = paths[d], q = p.getPointAtLength(L); o.style.display = ''; o.setAttribute('transform', `translate(${q.x} ${q.y}) scale(${k * z})`)
    })
  }
  const step = () => {
    if (goal) { for (const k of ['x', 'y', 'w']) c[k] += (goal[k] - c[k]) * rate; if (Math.abs(goal.w - c.w) < .4 && Math.hypot(goal.x - c.x, goal.y - c.y) < .4) { c = goal; goal = null; rate = .085 } draw(); id = requestAnimationFrame(step) } else id = 0
  }
  const go = (g, now) => { g.w = clamp(g.w, 90, 2300); if (now || calm || document.hidden) { c = g; goal = null; draw() } else { goal = g; if (!id) id = requestAnimationFrame(step) } }
  const fit = (pts, now, p = pad) => {
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), W = box.clientWidth || 1, H = box.clientHeight || 1
    const bw = Math.max(...xs) - Math.min(...xs), bh = Math.max(...ys) - Math.min(...ys)
    go({ x: (Math.max(...xs) + Math.min(...xs)) / 2, y: (Math.max(...ys) + Math.min(...ys)) / 2, w: Math.max(bw, bh * W / H, 130) * p }, now)
  }
  const day = (n, now) => { const q = []; if (paths[n]) for (let i = 0; i <= 24; i++) { const a = paths[n].p.getPointAtLength(paths[n].len * i / 24); q.push([a.x, a.y]) } else q.push(AT.rome); fit(q, now, 1.45) }
  const all = now => fit([AT.rome, AT.bolognese, AT.gala, AT.puntaala], now, 1.22)

  // where the car is: day 1..5 and how far through it, 0..1
  const place = (n, f) => {
    for (const d of [2, 3, 4, 5]) { const { p, len, aura } = paths[d]; p.style.strokeDashoffset = aura.style.strokeDashoffset = d < n ? 0 : d > n ? len : len * (1 - f) }
    nowDay = n; nowF = f
    if (n < 2) { pos.x = AT.rome[0]; pos.y = AT.rome[1] } else {
      const { p, len } = paths[n], a = p.getPointAtLength(len * f)
      pos.x = a.x; pos.y = a.y
    }
    draw()
  }
  // draw the lines once, for still maps
  const trace = () => days.forEach((d, i) => { if (!paths[d]) return; const { p, len } = paths[d]; p.style.strokeDashoffset = 0; if (!calm) p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 1700, delay: 500 + i * 500, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'backwards' }) })
  // fly in from the car while the roads draw themselves
  const intro = () => {
    if (calm) return all(true)
    go({ x: pos.x, y: pos.y, w: 300 }, true); setTimeout(() => { rate = .035; all() }, 350)
    run.forEach((d, i) => { const { base, len } = paths[d]; base.animate([{ strokeDasharray: `${len} ${len}`, strokeDashoffset: len }, { strokeDasharray: `${len} ${len}`, strokeDashoffset: 0 }], { duration: 1300, delay: 500 + i * 420, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'backwards' }) })
  }
  // drive the whole Giro by itself, again and again, while it is on screen
  let tourId = 0, tourEye
  const tour = (ms = 30000) => {
    if (calm) return trace()
    let at = 0, last = 0, seen = false
    const go = ts => {
      if (!seen) { tourId = 0; return }
      at += Math.min(64, ts - (last || ts)); last = ts; if (at > ms + 4500) at = 0
      const x = Math.min(1, Math.max(0, (at - 1200) / ms)); let L = total * (x < .5 ? x + .5 * x * (x - .5) : 1 - (1 - x) - .5 * (1 - x) * (.5 - x)), n = 0
      while (n < run.length - 1 && L > paths[run[n]].len) L -= paths[run[n++]].len
      place(run[n], Math.min(1, L / paths[run[n]].len)); tourId = requestAnimationFrame(go)
    }
    box.classList.add('live'); place(run[0], 0)
    tourEye = new IntersectionObserver(l => { seen = l.at(-1).isIntersecting; last = 0; if (seen && !tourId) tourId = requestAnimationFrame(go) }, { threshold: .15 }); tourEye.observe(box)
  }
  const reach = at => { const g = marks.find(m => m[1] === AT[at])?.[0]; if (!g) return; svg.querySelectorAll('.stop.hit').forEach(x => x.classList.remove('hit')); g.getBBox(); g.classList.add('hit') }
  const share = {} // where each stop falls on its day's road
  for (const d of DAYS) if (paths[d.n]) share[d.n] = d.stops.map((s, i) => { const { p, len } = paths[d.n]; if (i === 0) return 0; let best = 1e9, at = 0; for (let k = 0; k <= 300; k++) { const q = p.getPointAtLength(len * k / 300), m = Math.hypot(q.x - AT[s.at][0], q.y - AT[s.at][1]); if (m < best - .01) { best = m; at = k / 300 } } return at })

  let touch = false
  const fingers = new Map(); let last = 0
  svg.addEventListener('pointerdown', e => { fingers.set(e.pointerId, e); last = 0; if (e.target.closest('.tap')) return; svg.setPointerCapture(e.pointerId) })
  svg.addEventListener('pointermove', e => {
    if (!fingers.has(e.pointerId)) return
    const was = fingers.get(e.pointerId), k = c.w / box.clientWidth; fingers.set(e.pointerId, e); touch = true; goal = null; rate = .085
    if (fingers.size === 1) { c = { ...c, x: c.x - (e.clientX - was.clientX) * k, y: c.y - (e.clientY - was.clientY) * k } } else {
      const [a, b] = [...fingers.values()], gap = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (last) c = { ...c, w: clamp(c.w * last / gap, 90, 2300) }; last = gap
    }
    draw()
  })
  for (const n of ['pointerup', 'pointercancel']) svg.addEventListener(n, e => { fingers.delete(e.pointerId); last = 0 })
  svg.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); touch = true; zoom(e.deltaY > 0 ? 1.12 : .89) }, { passive: false })
  const zoom = f => go({ ...(goal || c), w: (goal || c).w * f })
  const ro = new ResizeObserver(draw); ro.observe(box)
  return { tour, intro, reach, fit, day, all, place, trace, zoom, share, to: at => go({ x: AT[at][0], y: AT[at][1], w: 420 }), follow: w => go({ x: pos.x, y: pos.y, w }), car: on => { for (const e of [car, lit]) e.style.display = on ? '' : 'none' }, get touched() { return touch }, free: () => { touch = false }, end: () => { tourEye?.disconnect(); cancelAnimationFrame(tourId); ro.disconnect(); cancelAnimationFrame(id) } }
}
