// All motion lives here. Pages only mark elements:
//   data-title     words climb out of their line, the italic ones lean over as they arrive
//   data-rise="n"  rises in, n = order
//   data-scan="n"  a picture is revealed by the scanner's light
//   data-count     number that counts up
//   data-ring      score ring that fills to its number
//   data-draw="n"  a line drawing that draws itself
//   data-words     sentence that fills with ink while you scroll
//   data-drift="n" moves slower or faster than the page
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
export const plain = calm || parent !== window || new URLSearchParams(location.search).has('plain') // pages simply appear: inside a case study's frame, or with ?plain for films
const EASE = 'cubic-bezier(.2,.8,.2,1)', SOFT = 'cubic-bezier(.6,0,.15,1)'
export const SPRING = 'cubic-bezier(.3,1.5,.5,1)'
export const wait = ms => new Promise(r => setTimeout(r, ms))
export const play = (el, frames, o) => {
  const a = el.animate(frames, { easing: EASE, fill: 'backwards', ...o })
  if (o.iterations !== Infinity) setTimeout(() => { if (a.playState !== 'finished') a.finish() }, (o.delay || 0) + o.duration + 500) // a tab that draws no frames must never leave content hidden
  return a
}
// "_leaning words_ and straight ones|second line". Titles under 28 letters stay on one line.
export const title = (text, tag = 'h2', cls = '', attr = 'data-title') => {
  if (text.replace(/[_|]/g, '').length < 28) text = text.replace(/\|/g, ' ')
  let lean = false; const lines = text.split('|').map(l => `<span class="ln">${l.split(/(_)/).map(p => { if (p === '_') { lean = !lean; return '' } return p.split(/(\s+)/).map(w => !w.trim() ? w && ' ' : `<span class="w"><b class="${lean ? 'it' : ''}">${w}</b></span>`).join('') }).join('')}</span>`).join('')
  return `<${tag} class="title ${cls}" ${attr}><span class="sr">${text.replace(/_/g, '').replace(/\|/g, ' ')}</span><span aria-hidden="true">${lines}</span></${tag}>`
}
const num = (el, end, d, ms = 1300, put = n => { el.textContent = Math.round(n) }) => { const t0 = performance.now() + d; put(0); const step = now => { if (!el.isConnected) return; const k = Math.min(1, Math.max(0, (now - t0) / ms)); put(end * (1 - (1 - k) ** 4)); if (k < 1) requestAnimationFrame(step) }; requestAnimationFrame(step); setTimeout(() => put(end), d + ms + 300) }
export const beam = (el, d = 0, ms = 1150) => { const b = document.createElement('i'); b.className = 'beam'; el.append(b); play(b, [{ top: '-4%', opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .86 }, { top: '102%', opacity: 0 }], { duration: ms, delay: d, easing: SOFT }); setTimeout(() => b.remove(), d + ms + 60) }
const run = {
  title(el, d) { el.querySelectorAll('b').forEach((c, i) => play(c, [{ transform: `translateY(112%) ${c.className ? 'skewX(14deg)' : ''}` }, { transform: 'none' }], { duration: 1050, delay: d + i * 48 })) },
  rise(el, d) { play(el, [{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }], { duration: 950, delay: d + (+el.dataset.rise || 0) * 85 }) },
  scan(el, d) { d += (+el.dataset.scan || 0) * 110; play(el, [{ clipPath: 'inset(0 0 100% 0 round var(--r))' }, { clipPath: 'inset(0 0 0% 0 round var(--r))' }], { duration: 1150, delay: d, easing: SOFT }); const i = el.querySelector('img'); if (i) play(i, [{ scale: 1.18 }, { scale: 1 }], { duration: 1700, delay: d }); beam(el, d) },
  count(el, d) { num(el, +el.dataset.count, d) },
  ring(el, d) { const n = +el.dataset.ring, c = el.querySelector('circle:last-of-type'), b = el.querySelector('b'); play(c, [{ strokeDashoffset: 100 }, { strokeDashoffset: 100 - n * 10 }], { duration: 1500, delay: d + 200, easing: SOFT }); num(b, n, d + 200) },
  draw(el, d) { play(el, [{ clipPath: 'polygon(0 0,0 0,0 0,0 0)', opacity: 0 }, { opacity: 1, offset: .15 }, { clipPath: 'polygon(0 0,220% 0,0 220%,0 0)', opacity: 1 }], { duration: 1900, delay: d + (+el.dataset.draw || 0) * 170, easing: 'cubic-bezier(.45,.1,.4,1)' }) },
}
const MARKS = Object.keys(run), SEL = MARKS.map(m => `[data-${m}]`).join()
let eye
export function enter(root, delay = 0) {
  eye?.disconnect(); if (plain) return
  eye = new IntersectionObserver(list => { for (const e of list) if (e.isIntersecting) { eye.unobserve(e.target); go(e.target, 0) } }, { rootMargin: '0px 0px -8% 0px' })
  const go = (el, d) => { el.classList.remove('unseen'); for (const m of MARKS) if (m in el.dataset) run[m](el, d) }
  for (const el of root.querySelectorAll(SEL)) if (el.getBoundingClientRect().top > innerHeight * .92) { el.classList.add('unseen'); eye.observe(el) } else go(el, delay)
}
export const refresh = root => { if (!calm) root.querySelectorAll(SEL).forEach(el => MARKS.forEach(m => m in el.dataset && run[m](el, 0))) }
const clip = v => Math.min(1, Math.max(0, v))
export function follow(root) {
  const words = [...root.querySelectorAll('[data-words]')], drift = [...root.querySelectorAll('[data-drift]')]
  if (calm || !words.length && !drift.length) return () => {}
  words.forEach(w => w.bits = [...w.children]); let asked = 0
  const paint = () => {
    asked = 0; const H = innerHeight
    for (const w of words) { const b = w.getBoundingClientRect(); if (b.top > H || b.bottom < 0) continue; const n = clip((H * .86 - b.top) / (b.height * .6 + H * .3)) * (w.bits.length + 3); w.bits.forEach((x, i) => { x.style.opacity = .18 + .82 * clip((n - i) / 2.5) }) }
    for (const el of drift) { const b = el.parentElement.getBoundingClientRect(); if (b.top < H * 1.2 && b.bottom > -H * .2) el.style.translate = `0 ${((b.top + b.height / 2 - H / 2) / H * +el.dataset.drift).toFixed(1)}px` }
  }
  const ask = () => { if (!asked) asked = requestAnimationFrame(paint) }, EV = ['scroll', 'resize']
  paint(); EV.forEach(n => addEventListener(n, ask, { passive: true }))
  return () => { EV.forEach(n => removeEventListener(n, ask)); cancelAnimationFrame(asked) }
}
// Between pages: a slice of kungull rolls out from where you clicked, then opens like a window.
const sheet = document.getElementById('wipe'), at = [innerWidth / 2, innerHeight / 2]
addEventListener('pointerdown', e => { at[0] = e.clientX; at[1] = e.clientY }, true)
let busy = false
export async function cross(swap) {
  if (plain || document.hidden || busy) return swap()
  busy = true; const s = sheet.firstElementChild; sheet.style.setProperty('--x', at[0] + 'px'); sheet.style.setProperty('--y', at[1] + 'px'); sheet.classList.add('on')
  s.animate([{ transform: 'translate(-50%,-50%) scale(0) rotate(-80deg)' }, { transform: 'translate(-50%,-50%) scale(1.1) rotate(0deg)', offset: .45, easing: 'cubic-bezier(.6,0,.9,.6)' }, { transform: 'translate(-50%,-50%) scale(6.4) rotate(40deg)' }], { duration: 760, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'both' })
  await wait(780)
  try { swap() } finally {
    await wait(70); sheet.classList.add('bye')
    setTimeout(() => { s.getAnimations().forEach(a => a.cancel()); sheet.classList.remove('on', 'bye'); busy = false }, 800)
  }
}
