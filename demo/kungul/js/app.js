import { S, reset, flip, t, speak } from './store.js'
import { ROUTES } from './pages.js'
import { header, footer, say } from './parts.js'
import { cross, enter, follow, calm, plain, wait, play, SPRING } from './motion.js'
import { living } from './wind.js'
import { closeAll, toast, badMail, search, help, add } from './ui.js'
import { I } from './icons.js'
const $ = s => document.querySelector(s), main = $('#main'), top = $('#top'), foot = $('#foot'), side = $('#side'), html = document.documentElement
$('.seeds').innerHTML = [0, 120, 240].map(r => [[-11, -56, -16], [11, -56, 16], [-13, -38, -26], [13, -38, 26], [0, -47, 0]].map(([x, y, a]) => `<ellipse rx="3.600" ry="7" transform="rotate(${r}) translate(${x} ${y}) rotate(${a})"/>`).join('')).join('')
let leave = [], here = '', asked = ''
const where = () => location.hash.slice(1).split('?')[0] || '/home', extra = () => location.hash.split('?')[1] || '', spot = () => new URLSearchParams(extra()).get('at')
const match = p => { if (ROUTES[p] && !p.includes(':')) return [ROUTES[p]]; const [, a, b] = p.split('/'), r = ROUTES['/' + a + '/:id']; return r && r.ok(b) ? [r, b] : [ROUTES['/404']] }
const toSpot = soft => { const el = spot() && document.getElementById(spot()); if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - 90, behavior: soft && !calm ? 'smooth' : 'instant' }) }
function rails(root) { // rows of cards that can be pulled with the mouse
  root.querySelectorAll('[data-rail]').forEach(r => { let x = null, from = 0, moved = 0, v = 0, id
    r.onpointerdown = e => { if (e.pointerType !== 'mouse' || e.button) return; x = e.clientX; from = r.scrollLeft; moved = 0; v = 0; cancelAnimationFrame(id) }
    r.onpointermove = e => { if (x === null) return; const d = e.clientX - x; if (Math.abs(d) > 6 && !moved) { moved = 1; r.classList.add('pull'); r.setPointerCapture(e.pointerId) } if (moved) { v = e.movementX; r.scrollLeft = from - d } }
    const end = () => { if (x === null) return; x = null; const glide = () => { v *= .94; r.scrollLeft -= v; if (Math.abs(v) > .4) id = requestAnimationFrame(glide); else r.classList.remove('pull') }; if (moved) glide() }
    r.onpointerup = r.onpointercancel = end; r.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = 0 } }, true); r.ondragstart = e => e.preventDefault() })
}
addEventListener('rails', e => rails(e.detail))
const chrome = () => { side.innerHTML = `<button type="button" class="chat" data-do="help" aria-label="${t('Ask the kungull¦Pyet kungullin')}">${I.chat}</button><button type="button" class="upb" data-do="up" aria-label="${t('Back to top¦Kthehu lart')}">${I.up}</button>` }
function draw(path, still) {
  const [r, p] = match(path); leave.forEach(f => f?.()); leave = []; html.lang = S.lang; $('.skip').textContent = t('Skip to content¦Kalo te përmbajtja')
  document.body.className = r.cls || ''; top.innerHTML = header(path); foot.innerHTML = footer(); chrome()
  const v = document.createElement('div'); v.className = 'view'; v.innerHTML = r.html(p); main.replaceChildren(v)
  if (path !== here) scrollTo({ top: 0, behavior: 'instant' }); here = path; asked = extra(); low()
  leave.push(r.mount?.(v, p), follow(v), living(v)); rails(v)
  const h = v.querySelector('h1'); document.title = (path !== '/home' && h ? (h.querySelector('.sr') || h).textContent.trim() + ' · ' : '') + 'Kungul'
  toSpot(); if (!still) enter(document.body, plain ? 0 : 240)
}
const redraw = () => { const y = scrollY; draw(where(), true); scrollTo({ top: y, behavior: 'instant' }) }
addEventListener('redraw', e => { redraw(); if (e.detail === 'reviews') $('#ptabs [data-v=r]')?.click() })
addEventListener('hashchange', () => { closeAll(); menu(false); $('.helper')?.remove(); const p = where(); if (p === here) { if (spot()) toSpot(true); else if (extra() !== asked) { draw(p); if (p !== '/profile') scrollTo({ top: 0, behavior: 'instant' }) } return } const swap = () => { draw(where()); main.focus({ preventScroll: true }) }
  if (p === '/shop') return cross(swap) // the slice of kungull opens only the product page
  swap(); if (!calm && !plain) main.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }) })
const low = () => { top.classList.toggle('low', scrollY > 30); side.classList.toggle('low', scrollY > innerHeight * .8) }; addEventListener('scroll', low, { passive: true })
function menu(on) { const b = top.querySelector('.burger'), m = top.querySelector('#menu'); if (!b) return; b.setAttribute('aria-expanded', on); top.classList.toggle('open', on); html.classList.toggle('locked', on); m.hidden = !on; if (on && !calm) m.querySelectorAll('nav a').forEach((a, i) => play(a, [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 60 + i * 45 })) }
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#/"]'); if (a && a.getAttribute('href').slice(1) === location.hash.slice(1)) { menu(false); closeAll(); spot() ? toSpot(true) : scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }) }
  const m = e.target.closest('.buddy'); if (m) return say(m)
  const b = e.target.closest('[data-do]'); if (!b) return; const v = b.dataset.v
  ;({ lang() { speak(v); const open = top.classList.contains('open'); redraw(); if (open) menu(false) }, menu() { menu(b.getAttribute('aria-expanded') !== 'true') }, search() { menu(false); search() }, help, up() { scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }) },
    add() { add(v, 1, b.closest('.card').querySelector('img')); b.classList.add('ok'); setTimeout(() => b.classList.remove('ok'), 1200) },
    wish() { const on = flip('wish', v); document.querySelectorAll(`.wish[data-v="${v}"]`).forEach(k => { k.classList.toggle('on', on); k.setAttribute('aria-pressed', on) }); if (on && !calm) play(b.firstElementChild, [{ transform: 'scale(.3)' }, { transform: 'none' }], { duration: 500, easing: SPRING }); toast(on ? 'Added to your wishlist¦U shtua te të preferuarat' : 'Taken off the wishlist¦U hoq nga të preferuarat', on && ['See it¦Shihe', '/wishlist']); if (where() === '/wishlist') redraw() },
    walk() { import('./walk.js').then(m => m.walk()) } })[b.dataset.do]?.()
})
// mascots lean towards the pointer
if (!calm) addEventListener('pointermove', e => { document.querySelectorAll('.buddy').forEach(b => { const r = b.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; b.style.setProperty('--lean', (Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / innerWidth * 2)) * 7).toFixed(1) + 'deg') }) }, { passive: true })
document.addEventListener('submit', e => { const f = e.target.closest('[data-letter]'); if (!f) return; e.preventDefault(); const i = f.elements.mail; if (badMail(i.value.trim())) { toast('Please write a full email¦Shkruaj një email të plotë'); return i.focus() } i.value = ''; toast('Welcome! In the demo, nothing is sent.¦Mirë se erdhe! Në demo nuk dërgohet asgjë.') })
addEventListener('keydown', e => { if (e.key === 'Escape') menu(false) })
$('.skip').addEventListener('click', e => { e.preventDefault(); main.focus() })
// first load
const q = new URLSearchParams(location.search), start = $('#start')
if (q.has('fresh')) reset(); speak(q.get('lang') || S.lang)
draw(where(), true)
;(async () => {
  if (plain) start.remove()
  else if (!document.hidden) await Promise.all([wait(1150), Promise.race([Promise.all([document.fonts.ready, main.querySelector('.hero>img')?.decode().catch(() => {})]), wait(2600)])])
  start.classList.add('gone'); setTimeout(() => start.remove(), 900); enter(document.body, calm ? 0 : 260)
  if (parent !== window) parent.postMessage({ demo: 'ready' }, '*') // shown inside a case study: the page may lift its curtain
  if (q.has('walk')) import('./walk.js').then(m => m.walk())
})()
