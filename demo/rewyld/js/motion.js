// All motion lives here. Pages only mark elements:
//   data-grow      big title: letters grow out of the ground like shoots
//   data-rise="n"  rises in, n = order
//   data-open="n"  picture opens from a seed at the bottom
//   data-words     sentence that fills with ink while you scroll
//   data-count     number that counts up
//   data-vine      line between two sections that grows with the scroll and opens its leaves
//   data-trail     the dotted footpath of the schedule
//   data-drift="n" moves slower or faster than the page
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const EASE = 'cubic-bezier(.2,.8,.2,1)', SOFT = 'cubic-bezier(.6,0,.15,1)', SPRING = 'cubic-bezier(.3,1.5,.5,1)'
export const wait = ms => new Promise(r => setTimeout(r, ms))
export const play = (el, frames, o) => {
  const a = el.animate(frames, { easing: EASE, fill: 'backwards', ...o })
  setTimeout(() => { if (a.playState !== 'finished' && o.iterations !== Infinity) a.finish() }, (o.delay || 0) + o.duration + 500) // a tab that draws no frames must never leave content hidden
  return a
}
export const grow = (text, tag = 'h2', cls = '') => `<${tag} class="grow ${cls}" data-grow><span class="sr">${text.replace(/\|/g, ' ')}</span><span aria-hidden="true">${text.split('|').map(l => `<span class="ln">${l.split(' ').map(w => `<span class="w">${[...w].map(c => `<b>${c}</b>`).join('')}</span>`).join(' ')}</span>`).join('')}</span></${tag}>`
const run = {
  grow(el, d) { const l = [...el.querySelectorAll('b')], s = Math.min(38, 900 / l.length); l.forEach((c, i) => play(c, [{ transform: `translateY(.5em) scale(.7,0) skewX(${i % 2 ? 24 : -24}deg)`, opacity: 0 }, { opacity: 1, offset: .3 }, { transform: `translateY(0) scale(.96,1.09) skewX(${i % 2 ? -5 : 5}deg)`, offset: .66 }, { transform: 'none', opacity: 1 }], { duration: 1150, delay: d + i * s + (i % 3) * 26 })) },
  rise(el, d) { play(el, [{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }], { duration: 950, delay: d + (+el.dataset.rise || 0) * 85 }) },
  open(el, d) { d += (+el.dataset.open || 0) * 110; play(el, [{ clipPath: 'ellipse(4% 5% at 50% 104%)' }, { clipPath: 'ellipse(60% 74% at 50% 62%)', offset: .55 }, { clipPath: 'ellipse(120% 130% at 50% 50%)' }], { duration: 1350, delay: d, easing: SOFT }); const i = el.querySelector('img'); if (i) play(i, [{ scale: 1.25 }, { scale: 1 }], { duration: 1900, delay: d }) },
  count(el, d) { const end = +el.dataset.count, tail = el.dataset.tail || '', t0 = performance.now() + d; const put = n => { el.textContent = Math.round(n) + tail }; put(0); const step = now => { if (!el.isConnected) return; const k = Math.min(1, Math.max(0, (now - t0) / 1400)); put(end * (1 - (1 - k) ** 4)); if (k < 1) requestAnimationFrame(step) }; requestAnimationFrame(step); setTimeout(() => put(end), d + 1700) },
}
const MARKS = Object.keys(run), SEL = MARKS.map(m => `[data-${m}]`).join()
let eye
export function enter(root, delay = 0) {
  eye?.disconnect(); if (calm) return
  eye = new IntersectionObserver(list => { for (const e of list) if (e.isIntersecting) { eye.unobserve(e.target); go(e.target, 0) } }, { rootMargin: '0px 0px -8% 0px' })
  const go = (el, d) => { el.classList.remove('unseen'); for (const m of MARKS) if (m in el.dataset) run[m](el, d) }
  for (const el of root.querySelectorAll(SEL)) if (el.getBoundingClientRect().top > innerHeight * .92) { el.classList.add('unseen'); eye.observe(el) } else go(el, delay)
}
export const refresh = root => { if (!calm) root.querySelectorAll(SEL).forEach(el => MARKS.forEach(m => m in el.dataset && run[m](el, 0))) }

// ---- lines that grow with the scroll
const LEAF = 'M0 0C0-10 6-16 16-16C16-6 10 0 0 0z', TINT = ['#84a385', '#a3503c', '#c4964a', '#8b8a55', '#95b77e']
const VINES = ['M-20 150C140 40 260 40 380 120S560 230 690 130 760 10 830 60 760 170 900 150 1180 30 1460 110', 'M1460 60C1300 170 1180 190 1040 110S860 10 760 90 700 210 620 170 640 60 470 90 200 200 -20 90', 'M-20 90C200 10 330 190 520 150S740 30 720 100 850 220 980 120 1230 60 1460 160']
export const vine = (n = 0) => `<div class="vine" data-vine aria-hidden="true"><svg viewBox="0 0 1440 220" preserveAspectRatio="xMidYMid slice"><path d="${VINES[n % 3]}" pathLength="1"/></svg></div>`
function plant(v) {
  const s = v.firstElementChild, p = s.firstElementChild, L = p.getTotalLength(); v.buds = []
  for (let i = 0, k = .05; k < .97; i++, k += .055 + (i * 7 % 5) * .009) {
    const a = p.getPointAtLength(L * k), b = p.getPointAtLength(L * k + 2), g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), up = i % 2, z = .9 + (i * 5 % 4) * .22, r = Math.atan2(b.y - a.y, b.x - a.x) * 57.3 + (up ? 25 : 115) - (i % 3) * 12
    g.innerHTML = `<g class="bud"><path d="${LEAF}" fill="${TINT[i % 5]}"/><path d="M0 0L10-10" class="rib"/></g>`; g.setAttribute('transform', `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${r.toFixed(0)}) scale(${z.toFixed(2)})`); s.append(g); v.buds.push([k, g.firstElementChild])
  }
}
const back = v => v <= 0 ? 0 : v >= 1 ? 1 : 1 + 2.7 * (v - 1) ** 3 + 1.7 * (v - 1) ** 2, clip = v => Math.min(1, Math.max(0, v))

export function follow(root) {
  const vines = [...root.querySelectorAll('[data-vine]')]; vines.forEach(plant)
  const words = [...root.querySelectorAll('[data-words]')], trails = [...root.querySelectorAll('[data-trail]')], drift = [...root.querySelectorAll('[data-drift]')]
  if (calm) { trails.forEach(t => t.classList.add('done')); return () => {} }
  vines.forEach(v => { v.now = 0; v.classList.add('go') }); trails.forEach(t => { t.dots = [...t.querySelectorAll('.dots i')]; t.steps = [...t.querySelectorAll('.step')]; t.classList.add('go') })
  words.forEach(w => w.bits = [...w.children])
  let asked = 0
  const paint = () => {
    asked = 0; const H = innerHeight; let more = false
    for (const v of vines) { const b = v.getBoundingClientRect(); if (b.top > H * 1.1 || b.bottom < -80) continue; const to = clip((H * .96 - b.top) / (H * .62)); if (to > v.now) { v.now = Math.min(to, v.now + .022); if (v.now < to) more = true; v.style.setProperty('--k', v.now); for (const [k, g] of v.buds) g.style.scale = back(clip((v.now - k) * 9)) } }
    for (const w of words) { const b = w.getBoundingClientRect(); if (b.top > H || b.bottom < 0) continue; const n = clip((H * .86 - b.top) / (b.height * .6 + H * .3)) * (w.bits.length + 3); w.bits.forEach((x, i) => { const v = clip((n - i) / 2.5); x.style.opacity = .16 + .84 * v; x.style.translate = `0 ${((1 - v) * .16).toFixed(3)}em` }) }
    for (const t of trails) { const b = t.getBoundingClientRect(); if (b.top > H || b.bottom < 0) continue; const y = H * .66 - b.top, n = t.dots.length; let last = -1; t.dots.forEach((d, i) => { const on = y > (i + .5) / n * b.height; d.classList.toggle('on', on); if (on) last = i }); t.dots.forEach((d, i) => d.classList.toggle('me', i === last)); t.steps.forEach(s => { if (y > s.offsetTop + 30) s.classList.add('on') }) }
    for (const el of drift) { const b = el.parentElement.getBoundingClientRect(); if (b.top < H * 1.2 && b.bottom > -H * .2) el.style.translate = `0 ${((b.top + b.height / 2 - H / 2) / H * +el.dataset.drift).toFixed(1)}px` }
    if (more) ask()
  }
  const ask = () => { if (!asked) asked = requestAnimationFrame(paint) }
  paint(); const EV = ['scroll', 'resize']; EV.forEach(n => addEventListener(n, ask, { passive: true }))
  return () => { EV.forEach(n => removeEventListener(n, ask)); cancelAnimationFrame(asked) }
}

// Between pages: a hill rises, a gust of leaves crosses, the hill moves on.
const sheet = document.getElementById('wipe')
let busy = false
export async function cross(swap, tone = '#dfe8c9') {
  if (calm || document.hidden || busy) return swap()
  busy = true; sheet.classList.add('on'); const s = sheet.firstElementChild; s.style.background = tone
  import('./leaves.js').then(m => m.gustOver(sheet, 26))
  s.animate([{ transform: 'translateY(104%)', borderRadius: '50% 50% 0 0 / 34vh 34vh 0 0' }, { transform: 'none', borderRadius: '50% 50% 0 0 / 0 0 0 0' }], { duration: 620, easing: SOFT, fill: 'both' })
  await wait(640)
  try { swap() } finally {
    await wait(90)
    s.animate([{ transform: 'none', borderRadius: '0 0 50% 50% / 0 0 0 0' }, { transform: 'translateY(-104%)', borderRadius: '0 0 50% 50% / 0 0 34vh 34vh' }], { duration: 760, easing: SOFT, fill: 'both' })
    setTimeout(() => { s.getAnimations().forEach(a => a.cancel()); sheet.classList.remove('on'); busy = false }, 1000)
  }
}
export { SPRING }
