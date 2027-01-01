// All motion. Pages only mark elements:
//   data-title   a big title, words come up line by line
//   data-rise=n  comes in, n = order
//   data-count   number that counts up
//   data-auto    video that plays while it is on screen
//   data-peek    video that plays under the pointer
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
export const plain = calm || new URLSearchParams(location.search).has('plain')
export const wait = ms => new Promise(r => setTimeout(r, ms))
const EASE = 'cubic-bezier(.2,.8,.2,1)', SHARP = 'cubic-bezier(.7,0,.2,1)'
const play = (el, f, o) => { const a = el.animate(f, { easing: EASE, fill: 'backwards', ...o }); setTimeout(() => { if (a.playState !== 'finished') a.finish() }, (o.delay || 0) + o.duration + 500); return a } // content must never stay hidden
export const title = (text, tag = 'h2', cls = '') => `<${tag} class="${cls}" data-title><span class="sr">${text}</span><span aria-hidden="true">${text.split(' ').map(w => `<span class="w"><b>${w}</b></span>`).join(' ')}</span></${tag}>`
const run = {
  title(el, d) { el.querySelectorAll('b').forEach((b, i) => play(b, [{ transform: 'translateY(105%) rotate(6deg)' }, { transform: 'none' }], { duration: 850, delay: d + i * 65 })) },
  rise(el, d) { play(el, [{ opacity: 0, transform: 'translateY(34px)' }, { opacity: 1, transform: 'none' }], { duration: 850, delay: d + (+el.dataset.rise || 0) * 80 }) },
  count(el, d) { const end = +el.dataset.count, t0 = performance.now() + d, step = n => { if (!el.isConnected) return; const k = Math.min(1, Math.max(0, (n - t0) / 1200)); el.textContent = Math.round(end * (1 - (1 - k) ** 4)); if (k < 1) requestAnimationFrame(step) }; requestAnimationFrame(step); setTimeout(() => { el.textContent = end }, d + 1500) },
}
const MARKS = Object.keys(run), SEL = MARKS.map(m => `[data-${m}]`).join()
let eye, films
export function enter(root, delay = 0) {
  eye?.disconnect(); if (plain) return
  const go = (el, d) => { el.classList.remove('unseen'); for (const m of MARKS) if (m in el.dataset) run[m](el, d) }
  eye = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { eye.unobserve(e.target); go(e.target, 0) } }), { rootMargin: '0px 0px -7% 0px' })
  root.querySelectorAll(SEL).forEach(el => { if (el.getBoundingClientRect().top > innerHeight * .93) { el.classList.add('unseen'); eye.observe(el) } else go(el, delay) })
}
export function videos(root) {
  films?.disconnect(); if (calm) return
  films = new IntersectionObserver(l => l.forEach(({ target: v, isIntersecting: on }) => { if (on) { if (!v.src) v.src = v.dataset.auto; v.play().catch(() => {}) } else v.pause() }), { rootMargin: '80px' })
  root.querySelectorAll('video[data-auto]').forEach(v => films.observe(v))
  root.querySelectorAll('[data-peek]').forEach(box => { const v = box.querySelector('video'); if (!v) return
    const on = () => { if (!v.src) v.src = v.dataset.src; box.classList.add('live'); v.play().catch(() => {}) }, off = () => { box.classList.remove('live'); v.pause() }
    box.addEventListener('pointerenter', on); box.addEventListener('pointerleave', off); box.addEventListener('focusin', on); box.addEventListener('focusout', off) })
}
// The cover: shards and the figure answer to the pointer.
export function stage(el) {
  if (!el || calm) return
  let tx = 0, ty = 0, x = 0, y = 0, id, live = true; const parts = [...el.querySelectorAll('[data-deep]')]
  const move = e => { const b = el.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width - .5; ty = (e.clientY - b.top) / b.height - .5 }
  const step = now => { if (!live) return; id = requestAnimationFrame(step); if (scrollY > innerHeight) return; x += (tx - x) * .06; y += (ty - y) * .06
    parts.forEach((p, i) => { const k = +p.dataset.deep, s = Math.sin(now / 1900 + i * 1.7); p.style.transform = `translate(${(x * k + s * k * .1).toFixed(2)}px,${(y * k * .6 + Math.cos(now / 2300 + i) * k * .1).toFixed(2)}px) rotate(${(x * k * .03 + s * k * .012).toFixed(2)}deg)` }) }
  el.addEventListener('pointermove', move); id = requestAnimationFrame(step); return () => { live = false; cancelAnimationFrame(id) }
}
// Between two pages three shards cut across the screen.
const sheet = document.getElementById('wipe'); let busy = false
export async function cross(swap) {
  if (plain || document.hidden || busy) return swap()
  busy = true; sheet.innerHTML = '<i></i><i></i><i></i>'; sheet.classList.add('on'); const s = [...sheet.children]
  const A = 'polygon(-60% 100%,-60% 100%,-30% 100%,-90% 100%)', B = 'polygon(-60% 0%,130% -20%,160% 120%,-90% 100%)', C = 'polygon(130% 0%,130% -20%,160% 120%,160% 100%)'
  s.forEach((e, i) => e.animate([{ clipPath: 'polygon(-60% 0%,-60% -20%,-30% 120%,-90% 100%)' }, { clipPath: B }], { duration: 480, delay: i * 70, easing: SHARP, fill: 'both' }))
  await wait(630)
  try { swap() } finally { s.reverse().forEach((e, i) => e.animate([{ clipPath: B }, { clipPath: C }], { duration: 520, delay: 60 + i * 70, easing: SHARP, fill: 'both' })); setTimeout(() => { sheet.classList.remove('on'); sheet.innerHTML = ''; busy = false }, 800) }
}
export function party(root) { // after a passed test
  if (calm) return; const box = document.createElement('div'); box.className = 'party'; root.append(box); const col = ['#844aff', '#ecf2ae', '#eb5528', '#c1a4ff', '#3d3bf6', '#d8dafc']
  for (let i = 0; i < 70; i++) { const p = document.createElement('i'), s = 10 + Math.random() * 20; p.style.cssText = `width:${s}px;height:${s}px;background:${col[i % 6]};clip-path:${['polygon(50% 0,100% 100%,0 80%)', 'circle(50%)', 'polygon(0 20%,100% 0,70% 100%)'][i % 3]}`; box.append(p); const a = Math.random() * 6.3, r = 180 + Math.random() * 520
    p.animate([{ transform: 'translate(-50%,-50%) scale(0)' }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r * .7 - 120}px) rotate(${Math.random() * 500}deg)`, opacity: 1, offset: .5 }, { transform: `translate(${Math.cos(a) * r * 1.1}px,${Math.sin(a) * r * .7 + 420}px) rotate(${Math.random() * 900}deg)`, opacity: 0 }], { duration: 2200 + Math.random() * 1200, easing: 'cubic-bezier(.15,.7,.4,1)', fill: 'both' }) }
  setTimeout(() => box.remove(), 3600)
}
