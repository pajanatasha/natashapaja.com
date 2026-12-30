import { S, save, reset } from './store.js'
import { t } from './i18n.js'
import { ROUTES, shared } from './pages.js'
import { header, footer, mega } from './parts.js'
import { cross, enter, follow, calm, wait } from './motion.js'
import { go, closeAll, toast, peek, showreel, searchBox, apply } from './ui.js'
import { JOBS } from './data.js'

const main = document.getElementById('main'), top = document.getElementById('top'), foot = document.getElementById('foot'), html = document.documentElement
let leave = [], here = ''
const where = () => location.hash.slice(1).split('?')[0] || '/home'
const spot = () => new URLSearchParams(location.hash.split('?')[1] || '').get('at')

function match(path) {
  if (ROUTES[path]) return [ROUTES[path]]
  for (const k in ROUTES) if (k.includes(':p')) { const m = path.match(new RegExp('^' + k.replace(':p', '([\\w-]+)') + '$')); if (m && ROUTES[k].ok(m[1])) return [ROUTES[k], m[1]] }
  return [ROUTES['/404']]
}
function toSpot(soft) { const s = spot(), el = s && main.querySelector(s === 'voices' ? '[data-voices]' : '#' + CSS.escape(s)); if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - 100, behavior: soft && !calm ? 'smooth' : 'instant' }) }

function draw(path, still) {
  const [r, p] = match(path)
  leave.forEach(f => typeof f === 'function' && f()); leave = []
  html.lang = S.lang
  document.body.className = `look-${r.look?.(p) || 'light'}${r.bare ? ' bare' : ''}`
  top.innerHTML = header(path); foot.innerHTML = r.bare ? '' : footer()
  const view = document.createElement('div'); view.className = 'view'; view.innerHTML = r.html(p); main.replaceChildren(view)
  if (path !== here) scrollTo({ top: 0, behavior: 'instant' })
  here = path; low()
  leave.push(shared(view), r.mount?.(view, p), follow(view))
  const h = view.querySelector('h1'); document.title = (path !== '/home' && h ? (h.getAttribute('aria-label') || [...h.querySelectorAll('.sr')].map(x => x.textContent).join(' ') || h.textContent).trim() + ' · ' : '') + 'Tactica'
  toSpot()
  if (!still) enter(document.body, calm ? 0 : 180)
}
const redraw = () => { const y = scrollY; draw(where(), true); scrollTo({ top: y, behavior: 'instant' }); enter(document.body) }

addEventListener('hashchange', () => { closeAll(); menu(false); shutMega(); const p = where(); if (p === here) return toSpot(true); cross(() => { draw(where()); main.focus({ preventScroll: true }) }) })

// ---- header
const low = () => top.classList.toggle('low', scrollY > 30)
addEventListener('scroll', low, { passive: true })
function menu(on) { const b = top.querySelector('.burger'), m = top.querySelector('#menu'); if (!b) return; b.setAttribute('aria-expanded', on); top.classList.toggle('open', on); html.classList.toggle('locked', on); m.hidden = !on }
let mi = -1, mt
function openMega(i) {
  clearTimeout(mt); if (mi === i) return; const m = top.querySelector('#mega'); mi = i; m.innerHTML = mega(i); m.hidden = false; top.classList.add('mega')
  top.querySelectorAll('.nav-more').forEach(b => b.setAttribute('aria-expanded', +b.dataset.open === i))
  const pics = [...m.querySelectorAll('.mega-p img')], pick = a => pics.forEach(p => p.classList.toggle('on', p.dataset.p === a.dataset.pic))
  pick(m.querySelector('a')); m.onpointerover = m.onfocusin = e => { const a = e.target.closest('a'); if (a) pick(a) }
}
function shutMega() { clearTimeout(mt); if (mi < 0) return; mi = -1; top.querySelector('#mega').hidden = true; top.classList.remove('mega'); top.querySelectorAll('.nav-more').forEach(b => b.setAttribute('aria-expanded', false)) }
if (matchMedia('(hover:hover)').matches) {
  top.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const a = e.target.closest('[data-sub]'); if (a) { clearTimeout(mt); mt = setTimeout(() => openMega(+a.dataset.sub), 90) } else if (e.target.closest('#mega')) clearTimeout(mt); else if (!e.target.closest('.nav-i')) { clearTimeout(mt); mt = setTimeout(shutMega, 260) } })
  top.addEventListener('pointerleave', () => { clearTimeout(mt); mt = setTimeout(shutMega, 260) })
}

document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o) return +o.dataset.open === mi ? shutMega() : openMega(+o.dataset.open)
  if (!e.target.closest('#mega')) shutMega()
  const a = e.target.closest('a[href^="#/"]'); if (a && a.getAttribute('href').slice(1) === location.hash.slice(1)) { menu(false); shutMega(); spot() ? toSpot(true) : scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }) }
  const b = e.target.closest('[data-do]'); if (!b) return
  const v = b.dataset.v
  ;({
    lang() { S.lang = S.lang === 'en' ? 'sq' : 'en'; save(); menu(false); redraw() }, menu() { menu(b.getAttribute('aria-expanded') !== 'true') },
    search() { menu(false); searchBox() }, reel: showreel, peek() { peek(v) }, apply() { apply(JOBS.find(j => j.id === v)) },
    social() { toast(`${v}: ${t('this link is off in the demo')}`) }, walk() { import('./walk.js').then(m => m.walk()) },
  })[b.dataset.do]?.()
})
// Every "Enter your website" box leads to the contact page, with the address already filled in.
document.addEventListener('submit', e => {
  const f = e.target.closest('[data-ask]'); if (!f) return; e.preventDefault()
  const v = f.elements.site.value.trim(); if (!/^\S+\.\S{2,}$/.test(v)) { toast(t('Please write a website, for example yourcompany.com')); f.elements.site.focus(); return }
  S.site = v; save(); if (where() === '/contact') redraw(); else go('/contact')
})
addEventListener('keydown', e => { if (e.key === 'Escape') { menu(false); shutMega() } })
document.querySelector('.skip').addEventListener('click', e => { e.preventDefault(); main.focus() })

// ---- first load
const q = new URLSearchParams(location.search), start = document.getElementById('start')
if (['en', 'sq'].includes(q.get('lang'))) { S.lang = q.get('lang'); save() }
if (q.has('fresh')) reset()
draw(where(), true)
;(async () => {
  if (!calm && !document.hidden) await Promise.all([wait(750), Promise.race([document.fonts.ready, wait(2400)])])
  start.classList.add('gone'); setTimeout(() => start.remove(), 900)
  enter(document.body, calm ? 0 : 320)
  if (parent !== window) parent.postMessage({ demo: 'ready' }, '*') // shown inside a case study: the page may lift its curtain
  if (q.has('walk')) import('./walk.js').then(m => m.walk())
})()
