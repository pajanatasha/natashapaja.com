// All motion lives here. Pages only mark elements:
//   data-title     words climb in, the blue highlight sweeps behind the marked ones
//   data-rise="n"  rises in, n = order
//   data-photo     picture opens from the left
//   data-count     number that counts up
//   data-words     sentence that fills with colour while you scroll
//   data-link="a>b" a dashed path from one card to the next, drawn once, then always walking
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
export const plain = calm || parent !== window || new URLSearchParams(location.search).has('plain')
export const wait = ms => new Promise(r => setTimeout(r, ms))
const OUT = 'cubic-bezier(.2,.8,.2,1)', SOFT = 'cubic-bezier(.65,0,.2,1)'
export const play = (el, frames, o) => {
  const a = el.animate(frames, { easing: OUT, fill: 'backwards', ...o })
  setTimeout(() => { if (a.playState !== 'finished') a.finish() }, (o.delay || 0) + o.duration + 500) // never leave content hidden in a sleeping tab
  return a
}
export const title = (text, tag = 'h2', cls = '') => {
  const words = s => s.split(/(\s+)/).map(w => w.trim() ? `<span class="w"><b>${w}</b></span>` : w && ' ').join('')
  const body = text.split(/(\[[^\]]+\])/).map(p => p[0] === '[' ? `<mark>${p.slice(1, -1)}</mark>` : p.split('|').map(words).join('<br>')).join('')
  return `<${tag} class="title ${cls}" data-title><span class="sr">${text.replace(/[[\]]/g, '').replace(/\|/g, ' ')}</span><span aria-hidden="true">${body}</span></${tag}>`
}
export const num = (el, end, d = 0, ms = 1300, put = n => { el.textContent = Math.round(n).toLocaleString('en-US') }) => {
  const from = +el.dataset.now || 0, id = el.numId = (el.numId || 0) + 1, t0 = performance.now() + d; el.dataset.now = end; put(from)
  const step = now => { if (!el.isConnected || el.numId !== id) return; const k = Math.min(1, Math.max(0, (now - t0) / ms)); put(from + (end - from) * (1 - (1 - k) ** 4)); if (k < 1) requestAnimationFrame(step) }
  requestAnimationFrame(step); setTimeout(() => { if (el.numId === id) put(end) }, d + ms + 300)
}
export const sweep = (m, d = 0) => play(m, [{ backgroundSize: '0% 100%', color: 'var(--ink)' }, { color: '#fff', offset: .6 }, { backgroundSize: '100% 100%', color: '#fff' }], { duration: 800, delay: d, easing: SOFT })
const run = {
  title(el, d) { el.querySelectorAll('.w b').forEach((c, i) => play(c, [{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 900, delay: d + i * 38 })); el.querySelectorAll('mark').forEach((m, i) => sweep(m, d + 260 + i * 160)) },
  rise(el, d) { play(el, [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 850, delay: d + (+el.dataset.rise || 0) * 80 }) },
  photo(el, d) { play(el, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], { duration: 1100, delay: d + 150, easing: SOFT }); const i = el.querySelector('img'); if (i) play(i, [{ scale: 1.16 }, { scale: 1 }], { duration: 1900, delay: d + 150 }) },
  count(el, d) { num(el, +el.dataset.count, d) },
}
const MARKS = Object.keys(run), SEL = MARKS.map(m => `[data-${m}]`).join()
let eye
export function enter(root, delay = 0) {
  eye?.disconnect(); if (plain) { root.querySelectorAll('[data-count]').forEach(e => { e.textContent = (+e.dataset.count).toLocaleString('en-US'); e.dataset.now = e.dataset.count }); return }
  const go = (el, d) => { el.classList.remove('unseen'); for (const m of MARKS) if (m in el.dataset) run[m](el, d) }
  eye = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { eye.unobserve(e.target); go(e.target, 0) } }, { rootMargin: '0px 0px -7% 0px' })
  for (const el of root.querySelectorAll(SEL)) if (el.getBoundingClientRect().top > innerHeight * .93) { el.classList.add('unseen'); eye.observe(el) } else go(el, delay)
}
const clip = v => Math.min(1, Math.max(0, v))
export function follow(root) {
  const list = [...root.querySelectorAll('[data-words]')]; if (calm || !list.length) return () => {}
  let asked = 0; const paint = () => { asked = 0; const H = innerHeight; for (const w of list) { const b = w.getBoundingClientRect(); if (b.top > H || b.bottom < 0) continue; const n = clip((H * .88 - b.top) / (b.height * .6 + H * .28)) * (w.children.length + 3); [...w.children].forEach((x, i) => { x.style.opacity = .2 + .8 * clip((n - i) / 2.5) }) } }
  const ask = () => { if (!asked) asked = requestAnimationFrame(paint) }; paint(); addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask)
  return () => { removeEventListener('scroll', ask); removeEventListener('resize', ask) }
}
let uid = 0
export function links(root) { // dashed paths between cards, as in the design
  const all = [...root.querySelectorAll('[data-links]')]; if (!all.length) return () => {}
  const draw = first => all.forEach(box => {
    box.querySelector(':scope>.paths')?.remove(); const B = box.getBoundingClientRect(); if (innerWidth < 1000) return
    const paths = box.dataset.links.split(' ').map(s => {
      const [a, b] = s.split('>').map(q => box.querySelector(`[data-at="${q}"]`).getBoundingClientRect()), x1 = a.right - B.left - 34, y1 = a.bottom - B.top + 4, x2 = b.left - B.left + Math.min(46, b.width * .25), y2 = b.bottom - B.top + 12, y = Math.max(y1, y2) + 44, r = 18
      return [`M${x1} ${y1}V${y - r}Q${x1} ${y} ${x1 + r} ${y}H${x2 - r}Q${x2} ${y} ${x2} ${y - r}V${y2}`, x2, y2]
    })
    const n = ++uid, s = document.createElement('div'); s.className = 'paths'
    s.innerHTML = `<svg width="${B.width}" height="${B.height + 80}" aria-hidden="true"><defs>${paths.map((p, i) => `<mask id="m${n}-${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="${B.width}" height="${B.height + 90}"><path d="${p[0]}" pathLength="100" stroke="#fff" stroke-width="12" fill="none" stroke-dasharray="100" class="un"/></mask>`).join('')}</defs>${paths.map((p, i) => `<g mask="url(#m${n}-${i})"><path class="walk" d="${p[0]}"/></g><path class="tip" d="M${p[1] - 6} ${p[2] + 7}l6-7 6 7"/>`).join('')}</svg>`
    box.append(s)
    if (first && !plain) { const see = new IntersectionObserver(l => { if (!l[0].isIntersecting) return; see.disconnect(); s.querySelectorAll('.un').forEach((u, i) => { play(u, [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: 1100, delay: 500 + i * 900, easing: SOFT }); play(s.querySelectorAll('.tip')[i], [{ opacity: 0 }, { opacity: 1 }], { duration: 250, delay: 1500 + i * 900 }) }) }); see.observe(box) }
  })
  draw(true); let skip = true
  const ob = new ResizeObserver(() => { if (skip) { skip = false; return } clearTimeout(ob.t); ob.t = setTimeout(() => draw(), 120) }); all.forEach(b => ob.observe(b)); return () => ob.disconnect()
}
