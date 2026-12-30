// All motion lives here. Pages only mark elements:
//   data-title  big title: letters rise, then the colour runs through them
//   data-r="n"  rises in, n = order      data-line  a rule that draws itself
//   data-frame  framed photo that opens  data-bg    background that settles and follows the pointer
//   data-seen   waits until it scrolls into view
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const EASE = 'cubic-bezier(.2,.8,.2,1)', SHARP = 'cubic-bezier(.76,0,.18,1)'
export const wait = ms => new Promise(r => setTimeout(r, ms))
const play = (el, frames, o) => {
  const a = el.animate(frames, { easing: EASE, fill: 'backwards', ...o })
  // a tab that draws no frames must never leave text hidden
  setTimeout(() => { if (a.playState !== 'finished') a.finish() }, (o.delay || 0) + o.duration + 400)
  return a
}

export function title(text, { look = 'solid', tag = 'h1', cls = '' } = {}) {
  const letters = text.split(' ').map(w => `<span class="w">${[...w].map(c => `<b>${c}</b>`).join('')}</span>`).join(' ')
  return `<${tag} class="title ${look} ${cls}" data-title aria-label="${text}"><span class="t-line" aria-hidden="true">${letters}</span><span class="t-fill" aria-hidden="true">${letters}</span></${tag}>`
}

function runTitle(el, delay) {
  const line = el.querySelector('.t-line'), fill = el.querySelector('.t-fill')
  const a = line.querySelectorAll('b'), b = fill.querySelectorAll('b')
  const step = Math.min(42, 620 / a.length)
  a.forEach((c, i) => play(c, [{ transform: 'translateY(38%) skewY(9deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 760, delay: delay + i * step }))
  b.forEach((c, i) => play(c, [{ transform: 'translateY(38%) skewY(9deg)' }, { transform: 'none' }], { duration: 760, delay: delay + i * step }))
  const at = delay + 420 + a.length * step * .5
  if (el.classList.contains('solid')) {
    play(fill, [{ clipPath: 'polygon(-20% -10%,-20% -10%,-32% 110%,-32% 110%)' }, { clipPath: 'polygon(-20% -10%,125% -10%,113% 110%,-32% 110%)' }], { duration: 1050, delay: at, easing: SHARP })
  } else {
    play(fill, [{ clipPath: 'polygon(-30% -10%,-12% -10%,-24% 110%,-42% 110%)' }, { clipPath: 'polygon(112% -10%,130% -10%,118% 110%,100% 110%)' }], { duration: 1500, delay: at, easing: SHARP })
  }
}

function runOne(el, delay) {
  if ('title' in el.dataset) return runTitle(el, delay)
  if ('line' in el.dataset) return play(el, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 1000, delay, easing: SHARP })
  if ('frame' in el.dataset) {
    const pic = el.querySelector('.f-pic'), img = el.querySelector('.f-pic img')
    play(el, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 1100, delay, easing: SHARP })
    if (pic) play(pic, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 1100, delay: delay + 260, easing: SHARP })
    if (img) play(img, [{ transform: 'scale(1.35)' }, { transform: 'none' }], { duration: 1900, delay: delay + 260 })
    return
  }
  if ('bg' in el.dataset) return play(el, [{ transform: 'scale(1.14)' }, { transform: 'none' }], { duration: 2600, delay: 0 })
  const x = el.dataset.from === 'right' ? '40px,0' : el.dataset.from === 'left' ? '-40px,0' : '0,26px'
  play(el, [{ opacity: 0, transform: `translate(${x})` }, { opacity: 1, transform: 'none' }], { duration: 800, delay: delay + (+el.dataset.r || 0) * 85 })
}

let eye
export function enter(root, delay = 0) {
  eye?.disconnect()
  if (calm) return
  const all = [...root.querySelectorAll('[data-title],[data-r],[data-line],[data-frame],[data-bg]')]
  eye = new IntersectionObserver(list => { for (const e of list) if (e.isIntersecting) { eye.unobserve(e.target); e.target.classList.remove('unseen'); runOne(e.target, 0) } }, { rootMargin: '0px 0px -8% 0px' })
  for (const el of all) {
    if (el.closest('[data-seen]') && el.getBoundingClientRect().top > innerHeight * .92) { el.classList.add('unseen'); eye.observe(el) } else runOne(el, delay)
  }
}

// Three slanted panels cross the screen between pages.
const wipe = document.getElementById('wipe')
let busy = false
export async function cross(swap) {
  if (calm || document.hidden) return swap()
  if (busy) { swap(); return }
  busy = true
  wipe.classList.add('on')
  const bars = [...wipe.children]
  bars.forEach((b, i) => b.animate([{ transform: 'translateX(-125%) skewX(-14deg)' }, { transform: 'translateX(0) skewX(-14deg)' }], { duration: 430, delay: i * 70, easing: SHARP, fill: 'both' }))
  await wait(590)
  try { swap() } finally {
    bars.forEach((b, i) => b.animate([{ transform: 'translateX(0) skewX(-14deg)' }, { transform: 'translateX(125%) skewX(-14deg)' }], { duration: 520, delay: (2 - i) * 70, easing: SHARP, fill: 'both' }))
    setTimeout(() => { bars.forEach(b => b.getAnimations().forEach(a => a.cancel())); wipe.classList.remove('on'); busy = false }, 700)
  }
}

// Background and framed photo drift against each other with the pointer.
export function parallax(root) {
  if (calm || !matchMedia('(hover:hover)').matches) return () => {}
  const layers = [...root.querySelectorAll('[data-depth]')]
  if (!layers.length) return () => {}
  let x = 0, y = 0, tx = 0, ty = 0, id = 0
  const tick = () => {
    x += (tx - x) * .07; y += (ty - y) * .07
    for (const l of layers) l.style.translate = `${(x * l.dataset.depth).toFixed(2)}px ${(y * l.dataset.depth).toFixed(2)}px`
    id = Math.abs(tx - x) + Math.abs(ty - y) > .002 ? requestAnimationFrame(tick) : 0
  }
  const move = e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; if (!id) id = requestAnimationFrame(tick) }
  addEventListener('pointermove', move, { passive: true })
  return () => { removeEventListener('pointermove', move); cancelAnimationFrame(id) }
}

// Light streaks for the night drive.
export function streaks(canvas) {
  if (calm || !canvas) return () => {}
  const g = canvas.getContext('2d'); let id, w, h
  const size = () => { w = canvas.width = canvas.clientWidth; h = canvas.height = canvas.clientHeight }
  size(); addEventListener('resize', size)
  const rows = Array.from({ length: 26 }, () => ({ p: Math.random(), y: Math.random(), v: .004 + Math.random() * .012, l: .08 + Math.random() * .25, o: .08 + Math.random() * .3 }))
  const draw = () => {
    g.clearRect(0, 0, w, h)
    for (const r of rows) {
      r.p += r.v; if (r.p > 1.3) { r.p = -.3; r.y = Math.random() }
      const x = (1 - r.p) * w * 1.2 - w * .1, y = r.y * h * 1.1 - (r.p) * h * .28, dx = r.l * w, dy = dx * .3
      const q = g.createLinearGradient(x, y, x + dx, y + dy); q.addColorStop(0, `rgba(255,232,170,${r.o})`); q.addColorStop(1, 'rgba(255,232,170,0)')
      g.strokeStyle = q; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y + dy); g.stroke()
    }
    id = requestAnimationFrame(draw)
  }
  id = requestAnimationFrame(draw)
  return () => { cancelAnimationFrame(id); removeEventListener('resize', size) }
}
