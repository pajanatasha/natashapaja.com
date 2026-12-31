import { S, save, reset, flip, t, speak } from './store.js'
import { ROUTES } from './pages.js'
import { header, footer } from './parts.js'
import { cross, enter, follow, calm, plain, wait } from './motion.js'
import { living } from './wind.js'
import { closeAll, toast, enterBox, book, ask, badMail } from './ui.js'
import { guide } from './data.js'
const main = document.getElementById('main'), top = document.getElementById('top'), foot = document.getElementById('foot'), html = document.documentElement
let leave = [], here = ''
const where = () => location.hash.slice(1).split('?')[0] || '/home', spot = () => new URLSearchParams(location.hash.split('?')[1] || '').get('at')
const match = p => { if (ROUTES[p]) return [ROUTES[p]]; const [, a, b] = p.split('/'), r = ROUTES['/' + a + '/:id']; return r && r.ok(b) ? [r, b] : [ROUTES['/404']] }
const toSpot = soft => { const el = spot() && document.getElementById(spot()); if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - 110, behavior: soft && !calm ? 'smooth' : 'instant' }) }
function rails(root) { // rows of cards that can be pulled with the mouse
  root.querySelectorAll('[data-rail]').forEach(r => { let x = null, from = 0, moved = 0, v = 0, id
    r.onpointerdown = e => { if (e.pointerType !== 'mouse' || e.button) return; x = e.clientX; from = r.scrollLeft; moved = 0; v = 0; cancelAnimationFrame(id) }
    r.onpointermove = e => { if (x === null) return; const d = e.clientX - x; if (Math.abs(d) > 6 && !moved) { moved = 1; r.classList.add('pull'); r.setPointerCapture(e.pointerId) } if (moved) { v = e.movementX; r.scrollLeft = from - d } }
    const end = () => { if (x === null) return; x = null; const glide = () => { v *= .94; r.scrollLeft -= v; if (Math.abs(v) > .4) id = requestAnimationFrame(glide); else r.classList.remove('pull') }; moved ? glide() : 0 }
    r.onpointerup = r.onpointercancel = end; r.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = 0 } }, true); r.ondragstart = e => e.preventDefault() })
}
function draw(path, still) {
  const [r, p] = match(path); leave.forEach(f => f?.()); leave = []; html.lang = S.lang; document.querySelector('.skip').textContent = t('Skip to content¦Kalo te përmbajtja')
  document.body.className = r.cls || ''; top.innerHTML = header(path); foot.innerHTML = footer()
  const v = document.createElement('div'); v.className = 'view'; v.innerHTML = r.html(p); main.replaceChildren(v)
  if (path !== here) scrollTo({ top: 0, behavior: 'instant' }); here = path; low()
  leave.push(r.mount?.(v, p), follow(v), living(v)); rails(v)
  const h = v.querySelector('h1'); document.title = (path !== '/home' && h ? (h.querySelector('.sr') || h).textContent.trim() + ' · ' : '') + 'Rewyld'
  toSpot(); if (!still) enter(document.body, calm ? 0 : 260)
}
const redraw = () => { const y = scrollY; draw(where(), true); scrollTo({ top: y, behavior: 'instant' }); enter(document.body) }
addEventListener('redraw', redraw); addEventListener('redraw-top', () => { top.innerHTML = header(where()) })
const TONES = { '/experiences': '#f3e4c8', '/trip': '#e8d6ae', '/guides': '#cfdcc4', '/guide': '#cfdcc4', '/schools': '#fbdcc6', '/school': '#fbdcc6', '/home': '#a8432f' }
addEventListener('hashchange', () => { closeAll(); menu(false); const p = where(); if (p === here) return toSpot(true); cross(() => { draw(where()); main.focus({ preventScroll: true }) }, TONES['/' + p.split('/')[1]]) })
const low = () => top.classList.toggle('low', scrollY > 40); addEventListener('scroll', low, { passive: true })
function menu(on) { const b = top.querySelector('.burger'), m = top.querySelector('#menu'); if (!b) return; b.setAttribute('aria-expanded', on); top.classList.toggle('open', on); html.classList.toggle('locked', on); m.hidden = !on }
const tongue = on => { const b = top.querySelector('.lang'); if (b) { b.setAttribute('aria-expanded', on); b.nextElementSibling.hidden = !on } }
document.addEventListener('click', e => {
  if (!e.target.closest('.langs')) tongue(false)
  const a = e.target.closest('a[href^="#/"]'); if (a && a.getAttribute('href').slice(1) === location.hash.slice(1)) { menu(false); closeAll(); spot() ? toSpot(true) : scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }) }
  const b = e.target.closest('[data-do]'); if (!b) return; const v = b.dataset.v
  ;({ langs() { tongue(b.getAttribute('aria-expanded') !== 'true') }, async lang() { await speak(v); menu(false); redraw() }, menu() { menu(b.getAttribute('aria-expanded') !== 'true') }, enter() { menu(false); enterBox() }, book() { book(v) }, ask() { ask(guide(v)) },
    slot() { book(null, { host: v, title: b.dataset.title, date: b.dataset.date }) },
    keep() { const on = flip('saved', v); document.querySelectorAll(`.keep[data-v="${v}"]`).forEach(k => { k.classList.toggle('on', on); k.setAttribute('aria-pressed', on) }); toast(on ? 'Kept on your path¦U ruajt në rrugën tënde' : 'Let go¦U la të shkojë'); if (where() === '/path') redraw() },
    follow() { const on = flip('follow', v); b.classList.toggle('on', on); b.firstElementChild.textContent = t(on ? 'Following¦E ndjek' : 'Follow¦Ndiq') },
    walk() { import('./walk.js').then(m => m.walk()) } })[b.dataset.do]?.()
})
document.addEventListener('submit', e => { const f = e.target.closest('[data-letter]'); if (!f) return; e.preventDefault(); const i = f.elements.mail; if (badMail(i.value.trim())) { toast('Please write a full email¦Shkruaj një email të plotë'); return i.focus() } i.value = ''; f.classList.add('sent'); setTimeout(() => f.classList.remove('sent'), 3500); toast('You are in the circle. In the demo, nothing is sent.¦Je në rreth. Në demo nuk dërgohet asgjë.'); if (!calm) import('./leaves.js').then(m => m.gustOver(document.getElementById('layer'), 24, 1500)) })
addEventListener('keydown', e => { if (e.key === 'Escape') { menu(false); tongue(false) } })
document.querySelector('.skip').addEventListener('click', e => { e.preventDefault(); main.focus() })
// first load
const q = new URLSearchParams(location.search), start = document.getElementById('start')
if (q.has('fresh')) reset(); await speak(q.get('lang') || S.lang)
draw(where(), true)
;(async () => {
  if (plain) start.remove()
  else if (!document.hidden) await Promise.all([wait(1250), Promise.race([document.fonts.ready, wait(2600)])])
  start.classList.add('gone'); setTimeout(() => start.remove(), 1100); enter(document.body, calm ? 0 : 380)
  if (parent !== window) parent.postMessage({ demo: 'ready' }, '*') // shown inside a case study: the page may lift its curtain
  if (q.has('walk')) import('./walk.js').then(m => m.walk())
})()
