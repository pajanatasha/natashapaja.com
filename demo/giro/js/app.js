import { S, save, reset } from './store.js'
import { t } from './i18n.js'
import { ROUTES } from './pages.js'
import { header, footer } from './parts.js'
import { cross, enter, parallax, calm, wait } from './motion.js'
import { living } from './living.js'
import { hooks, go, closeAll } from './ui.js'

const main = document.getElementById('main'), top = document.getElementById('top'), foot = document.getElementById('foot')
let leave = [], here = ''

function match(path) {
  if (ROUTES[path]) return [ROUTES[path]]
  for (const k in ROUTES) if (k.includes(':p')) { const m = path.match(new RegExp('^' + k.replace(':p', '([\\w-]+)') + '$')); if (m && (!ROUTES[k].ok || ROUTES[k].ok(m[1]))) return [ROUTES[k], m[1]] }
  return null
}
const where = () => location.hash.slice(1).split('?')[0] || (S.in ? '/home' : '/sign-in')

function draw(path, still) {
  let m = match(path)
  if (!m) { location.replace('#' + (S.in ? '/home' : '/sign-in')); return }
  if (m[0].auth && !S.in) { location.replace('#/sign-in'); return }
  leave.forEach(f => f && f()); leave = []
  const [r, p] = m
  document.documentElement.lang = S.lang
  document.body.className = [r.bare && 'bare', r.full && 'full', r.dark && 'dark', S.in && 'in'].filter(Boolean).join(' ')
  top.innerHTML = header(path); foot.innerHTML = footer()
  const view = document.createElement('div'); view.className = 'view'; view.innerHTML = r.html(p); main.replaceChildren(view)
  if (path !== here) scrollTo(0, 0)
  here = path
  leave.push(r.mount?.(view, p), parallax(view), living(view))
  const h = view.querySelector('h1'); document.title = (h ? (h.getAttribute('aria-label') || h.textContent).trim() + ' · ' : '') + '60 Anniversary Giro'
  if (!still) enter(view, calm ? 0 : 120)
}
hooks.redraw = () => draw(where(), true)

addEventListener('hashchange', () => {
  closeAll(); const p = where(); if (p === here) return
  const tab = a => a.startsWith('/profile/') && p.startsWith('/profile/')
  if (tab(here)) { draw(p, true); document.querySelector('.infos')?.animate(calm ? [] : [{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); return }
  cross(() => { draw(where()); main.focus({ preventScroll: true }) })
})

function menu(open) {
  const b = top.querySelector('.burger'), m = top.querySelector('#menu'); if (!b) return
  b.setAttribute('aria-expanded', open); document.documentElement.classList.toggle('locked', open)
  if (open) { m.hidden = false; requestAnimationFrame(() => m.classList.add('on')) } else { m.classList.remove('on'); setTimeout(() => { if (!m.classList.contains('on')) m.hidden = true }, 350) }
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-do]'), l = top.querySelector('.lang'), ul = l?.querySelector('ul')
  if (ul && !e.target.closest('.lang')) { ul.hidden = true; l.firstElementChild.setAttribute('aria-expanded', false) }
  if (e.target.closest('#menu a')) menu(false)
  if (!b) return
  const d = b.dataset.do
  if (d === 'lang') { ul.hidden = !ul.hidden; b.setAttribute('aria-expanded', !ul.hidden) }
  if (d === 'setlang') { S.lang = b.dataset.v; save(); menu(false); hooks.redraw() }
  if (d === 'menu') menu(b.getAttribute('aria-expanded') !== 'true')
  if (d === 'out') { S.in = false; save(); menu(false); go('/sign-in') }
  if (d === 'walk') import('./walk.js').then(m => m.walk())
})
addEventListener('keydown', e => { if (e.key === 'Escape') { menu(false); const u = top.querySelector('.lang ul'); if (u) u.hidden = true } })
addEventListener('scroll', () => top.classList.toggle('low', scrollY > 40), { passive: true })

// first load: badge, gold line, then the page
const q = new URLSearchParams(location.search), start = document.getElementById('start')
if (['en', 'it'].includes(q.get('lang'))) { S.lang = q.get('lang'); save() }
if (q.has('fresh')) reset()
draw(where(), true)
const first = async () => {
  if (!calm && !document.hidden) await Promise.all([wait(1100), Promise.race([document.fonts.ready, wait(2600)])])
  start.classList.add('gone'); setTimeout(() => start.remove(), 900)
  enter(main, calm ? 0 : 260)
  if (parent !== window) parent.postMessage({ demo: 'ready' }, '*') // shown inside a case study: the page may lift its curtain
  if (q.has('walk')) import('./walk.js').then(m => m.walk())
}
first()
