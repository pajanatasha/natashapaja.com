// All motion lives here. Pages only mark elements:
//   data-letters   big title, letters climb up one by one
//   data-rise="n"  rises in, n = order
//   data-wipe      picture that opens like a blind
//   data-words     sentence that fills with ink while you scroll; its little pictures pop in
//   data-pills     pills that fall and settle at their own angle
//   data-count     number that counts up
//   data-draw      line drawing that draws itself
//   data-drift="n" moves slower or faster than the page, n = strength
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const EASE = 'cubic-bezier(.2,.8,.2,1)', SHARP = 'cubic-bezier(.76,0,.18,1)', DROP = 'cubic-bezier(.34,1.45,.5,1)'
export const wait = ms => new Promise(r => setTimeout(r, ms))
export const play = (el, frames, o) => {
  const a = el.animate(frames, { easing: EASE, fill: 'backwards', ...o })
  // a tab that draws no frames must never leave content hidden
  setTimeout(() => { if (a.playState !== 'finished' && o.iterations !== Infinity) a.finish() }, (o.delay || 0) + o.duration + 500)
  return a
}

export const letters = (text, tag = 'span', cls = '') => `<${tag} class="letters ${cls}" data-letters><span class="sr">${text}</span><span aria-hidden="true">${text.split(' ').map(w => `<span class="w">${[...w].map(c => `<b>${c}</b>`).join('')}</span>`).join(' ')}</span></${tag}>`

const run = {
  letters(el, d) { const l = [...el.querySelectorAll('b')], s = Math.min(34, 560 / l.length); l.forEach((c, i) => play(c, [{ transform: 'translateY(112%) rotate(7deg)' }, { transform: 'none' }], { duration: 820, delay: d + i * s })) },
  rise(el, d) { play(el, [{ opacity: 0, transform: 'translateY(34px)' }, { opacity: 1, transform: 'none' }], { duration: 850, delay: d + (+el.dataset.rise || 0) * 80 }) },
  wipe(el, d) { play(el, [{ clipPath: 'inset(100% 0 0 0 round var(--r,0px))' }, { clipPath: 'inset(0 0 0 0 round var(--r,0px))' }], { duration: 1050, delay: d + (+el.dataset.wipe || 0) * 90, easing: SHARP }); const i = el.querySelector('img'); if (i) play(i, [{ scale: 1.3 }, { scale: 1 }], { duration: 1700, delay: d + (+el.dataset.wipe || 0) * 90 }) },
  pills(el, d) { [...el.children].forEach((p, i) => play(p, [{ translate: `0 -${320 + i * 40}px`, rotate: `${i % 2 ? 50 : -50}deg`, opacity: 0 }, { opacity: 1, offset: .25 }, { translate: '0 0', rotate: '0deg', opacity: 1 }], { duration: 1000 + i * 40, delay: d + i * 75, easing: DROP })) },
  draw(el, d) { el.querySelectorAll('[pathLength]').forEach((p, i) => play(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 2000, delay: d + 250, easing: SHARP })); el.querySelectorAll('[data-pop]').forEach((p, i) => play(p, [{ opacity: 0, scale: .2 }, { opacity: 1, scale: 1 }], { duration: 520, delay: d + 380 + i * 270, easing: DROP })) },
  scribble(el, d) { play(el, [{ clipPath: 'inset(-20% 100% -20% 0)' }, { clipPath: 'inset(-20% 0 -20% 0)' }], { duration: 900, delay: d + 700, easing: SHARP }) },
  count(el, d) {
    const end = +el.dataset.count, tail = el.dataset.tail || '', fmt = n => (el.dataset.lead || '') + Math.round(n).toLocaleString('en-US') + tail, t0 = performance.now() + d
    el.textContent = fmt(0)
    const step = now => { if (!el.isConnected) return; const k = Math.min(1, Math.max(0, (now - t0) / 1500)); el.textContent = fmt(end * (1 - (1 - k) ** 4)); if (k < 1) requestAnimationFrame(step) }
    requestAnimationFrame(step); setTimeout(() => el.textContent = fmt(end), 1500 + d + 300)
  },
}
const MARKS = Object.keys(run), SEL = MARKS.map(m => `[data-${m}]`).join()

let eye
export function enter(root, delay = 0) {
  eye?.disconnect(); if (calm) return
  eye = new IntersectionObserver(list => { for (const e of list) if (e.isIntersecting) { eye.unobserve(e.target); go(e.target, 0) } }, { rootMargin: '0px 0px -7% 0px' })
  const go = (el, d) => { el.classList.remove('unseen'); for (const m of MARKS) if (m in el.dataset) run[m](el, d) }
  for (const el of root.querySelectorAll(SEL)) if (el.getBoundingClientRect().top > innerHeight * .93) { el.classList.add('unseen'); eye.observe(el) } else go(el, delay)
}
// Plays the marks inside a part of the page that has just been replaced.
export const refresh = root => { if (!calm) root.querySelectorAll(SEL).forEach(el => MARKS.forEach(m => m in el.dataset && run[m](el, 0))); dispatchEvent(new Event('ink')) }

// The big sentence. Words rise one after the other, still warm (orange), then turn to ink. Faces drop in between them.
// Once it is written it stays alive: faces breathe, trade places two by two, lean towards the pointer, and a wave runs through the words.
const INK = new WeakMap(), SPEED = 15 // words a second at most
const back = v => v <= 0 ? 0 : v >= 1 ? 1 : 1 + 2.4 * (v - 1) ** 3 + 1.4 * (v - 1) ** 2
function sentence(el, H) {
  let st = INK.get(el)
  if (!st) {
    INK.set(el, st = { w: [...el.children], at: 0, to: 0, live: false, moving: false, done: false, from: performance.now() + (document.getElementById('start') ? 1500 : 480) })
    st.w.forEach(x => ink(x, 0, 0))
  }
  const b = el.getBoundingClientRect(); st.live = b.top < H && b.bottom > 0
  if (b.top > H * 1.2 || st.done) return
  st.to = Math.max(st.to, Math.min(1, Math.max(0, (H * .92 - b.top) / (b.height * .7 + H * .28))) * (st.w.length + 4))
  if (st.moving || st.at >= st.to) return
  st.moving = true; let last = performance.now()
  const step = now => {
    if (!el.isConnected) return
    const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now
    if (now >= st.from) st.at = Math.min(st.to, st.at + dt * SPEED)
    st.w.forEach((x, i) => ink(x, Math.min(1, Math.max(0, (st.at - i) / 1.6)), st.at - i))
    if (st.at >= st.w.length + 4) { st.done = true; st.moving = false; return alive(el, st) }
    if (st.at < st.to) requestAnimationFrame(step); else st.moving = false
  }
  requestAnimationFrame(step)
}
function ink(x, v, age) {
  if (x.className === 'face') { x.style.scale = back(v); x.style.rotate = `${((1 - v) * -140).toFixed(1)}deg`; return }
  const e = 1 - (1 - v) ** 3
  x.style.opacity = .1 + .9 * e; x.style.translate = `0 ${((1 - e) * .55).toFixed(3)}em`; x.style.rotate = `${((1 - e) * 5).toFixed(2)}deg`
  x.classList.toggle('warm', age > 0 && age < 3.6)
}
async function alive(el, st) {
  const faces = st.w.filter(x => x.className === 'face'), pics = faces.map(f => f.firstElementChild), words = st.w.filter(x => x.className !== 'face')
  if (!faces.length) return
  const breathe = pics.map((p, i) => p.animate([{ translate: '0 0', rotate: '0deg' }, { translate: `0 ${i % 2 ? -7 : 6}%`, rotate: `${i % 2 ? 5 : -5}deg` }], { duration: 1700 + i % 4 * 260, delay: i * 90, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' }))
  const lean = e => pics.forEach((p, i) => { const b = faces[i].getBoundingClientRect(), d = Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2), k = Math.max(0, 1 - d / 170); p.style.scale = (1 + k * .55).toFixed(3); faces[i].style.zIndex = k > .5 ? 2 : '' })
  const rest = () => pics.forEach(p => { p.style.scale = '' })
  if (matchMedia('(hover: hover)').matches) { el.addEventListener('pointermove', lean); el.addEventListener('pointerleave', rest) }
  const wave = () => st.w.forEach((x, i) => { x.animate([{ transform: 'none' }, { transform: `translateY(-.${x.className === 'face' ? 26 : 13}em)` }, { transform: 'none' }], { duration: 620, delay: i * 42, easing: 'ease-in-out' }) })
  // two people whose shapes are equally wide can change seats without moving the text
  const wide = p => p.offsetWidth / (p.offsetHeight || 1), pairs = []
  pics.forEach((a, i) => pics.forEach((b, j) => { if (j > i && a.tagName === 'IMG' && b.tagName === 'IMG' && Math.abs(wide(a) - wide(b)) < .05) pairs.push([a, b]) }))
  const HALF = { duration: 200, easing: 'ease-in', fill: 'forwards' }
  const trade = async (a, b) => {
    const out = [a, b].map((p, i) => p.animate([{ transform: 'none' }, { transform: `perspective(300px) rotateY(${i ? -90 : 90}deg) scale(1.12)` }], { ...HALF, delay: i * 60 }))
    await Promise.all(out.map(x => x.finished)); const s = a.getAttribute('src'); a.src = b.getAttribute('src'); b.src = s
    await Promise.all([a, b].map(p => p.decode?.().catch(() => {})))
    ;[a, b].forEach((p, i) => { p.animate([{ transform: `perspective(300px) rotateY(${i ? 90 : -90}deg) scale(1.12)` }, { transform: 'none' }], { duration: 620, easing: DROP }); out[i].cancel() })
  }
  const alone = pics.filter(p => !pairs.some(x => x.includes(p))) // the others turn once on the spot
  wave()
  for (let n = 1, last = -1; ; n++) {
    await wait(1500); if (!el.isConnected) return
    breathe.forEach(x => st.live && !document.hidden ? x.play() : x.pause()); if (!st.live || document.hidden) continue
    if (n % 6 === 0) { wave(); continue }
    if (alone.length && (n % 2 || !pairs.length)) alone[(n >> 1) % alone.length].animate([{ transform: 'none' }, { transform: 'rotate(180deg) scale(1.16)' }, { transform: 'rotate(360deg)' }], { duration: 900, easing: 'cubic-bezier(.5,0,.2,1)' })
    if (!pairs.length) continue
    let k; do k = Math.floor(Math.random() * pairs.length); while (pairs.length > 1 && k === last); last = k
    await trade(...pairs[k])
  }
}

// Everything that follows the scroll: ink in sentences, drifting pictures, posters.
export function follow(root) {
  const drift = [...root.querySelectorAll('[data-drift]')], reel = root.querySelector('.reel')
  if (calm) return () => {}
  let asked = 0
  const paint = () => {
    asked = 0; const H = innerHeight
    for (const el of root.querySelectorAll('[data-words]')) sentence(el, H)
    for (const el of drift) { const b = el.parentElement.getBoundingClientRect(); if (b.top < H * 1.2 && b.bottom > -H * .2) el.style.translate = `0 ${((b.top + b.height / 2 - H / 2) / H * +el.dataset.drift).toFixed(1)}px` }
    if (reel) { const b = reel.getBoundingClientRect(), k = Math.min(1, Math.max(0, (H - b.top) / (H + b.height))); reel.style.setProperty('--k', k.toFixed(4)) }
  }
  const ask = () => { if (!asked) asked = requestAnimationFrame(paint) }
  paint(); const EV = ['scroll', 'resize', 'ink']; EV.forEach(n => addEventListener(n, ask, { passive: true }))
  return () => { EV.forEach(n => removeEventListener(n, ask)); cancelAnimationFrame(asked) }
}

// An orange sheet passes over the screen between pages.
const sheet = document.getElementById('wipe')
let busy = false
export async function cross(swap) {
  if (calm || document.hidden || busy) return swap()
  busy = true; sheet.classList.add('on'); const s = sheet.firstElementChild
  s.animate([{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 430, easing: SHARP, fill: 'both' })
  await wait(450)
  try { swap() } finally {
    await wait(60)
    s.animate([{ transform: 'none' }, { transform: 'translateY(-105%)' }], { duration: 520, easing: SHARP, fill: 'both' })
    setTimeout(() => { s.getAnimations().forEach(a => a.cancel()); sheet.classList.remove('on'); busy = false }, 560)
  }
}
