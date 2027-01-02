import { S, reset, speak, flip, save, t, esc } from './store.js'
import { ROUTES } from './pages.js'
import { I } from './icons.js'
import { SERVICES, PLACES } from './data.js'
import { header, footer, all, logo, where, findUrl, input } from './parts.js'
import { enter, follow, links, calm, plain, play } from './motion.js'
import { waves } from './waves.js'
const $ = s => document.querySelector(s), main = $('#main'), top = $('#top'), side = $('#side'), layer = $('#layer'), html = document.documentElement
const P = new URLSearchParams(location.search)
if (P.has('fresh')) reset(); if (P.get('lang')) speak(P.get('lang'))
export const go = u => { if (location.hash === '#' + u) dispatchEvent(new CustomEvent('redraw')); else location.hash = '#' + u }
let bye; export const toast = s => { const el = $('#toast'); el.textContent = t(s); el.classList.add('on'); clearTimeout(bye); bye = setTimeout(() => el.classList.remove('on'), 3200) }
let leave = [], here = '', back
const split = () => { const [p, x = ''] = location.hash.slice(1).split('?'); return [p || '/home', x] }
const find = p => { if (ROUTES[p] && !p.includes(':')) return [ROUTES[p]]; const [, a, b] = p.split('/'), r = ROUTES['/' + a + '/:id']; return r?.ok(b) ? [r, b] : [ROUTES['/404']] }
function rails(v) { v.querySelectorAll('[data-rail]').forEach(r => {
  const pips = [...r.parentElement.querySelectorAll('.pips i')], mark = () => { const k = r.scrollLeft / (r.scrollWidth - r.clientWidth || 1) * (pips.length - 1); pips.forEach((p, i) => p.classList.toggle('on', i === Math.round(k))) }; mark(); r.addEventListener('scroll', mark, { passive: true })
  let x = null, from, moved; r.onpointerdown = e => { if (e.pointerType === 'mouse' && !e.button) { x = e.clientX; from = r.scrollLeft; moved = false } }
  r.onpointermove = e => { if (x === null) return; const d = e.clientX - x; if (!moved && Math.abs(d) > 6) { moved = true; r.setPointerCapture(e.pointerId); r.classList.add('pull') } if (moved) r.scrollLeft = from - d }
  r.onpointerup = r.onpointercancel = () => { x = null; r.classList.remove('pull') }; r.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false } }, true); r.ondragstart = e => e.preventDefault() }) }
function draw(still) {
  const [path, x] = split(), [r, id] = find(path); leave.forEach(f => f?.()); html.lang = S.lang; $('.skip').textContent = t('Skip to content¦Kalo te përmbajtja')
  if (path === '/find') window.lastFind = '/find' + (x && '?' + x)
  side.classList.toggle('aside', ['/match', '/team', '/signup', '/signin', '/listing', '/contact'].includes(path) || path.startsWith('/review')); top.innerHTML = header(path); $('#foot').innerHTML = footer(); side.innerHTML = `<button type="button" data-do="call" aria-label="${t('Ask for a call¦Kërko një telefonatë')}">${I.phone}</button>`
  const v = document.createElement('div'); v.className = 'view'; v.innerHTML = r.html(id, x); main.replaceChildren(v); if (!still) scrollTo({ top: 0, behavior: 'instant' }); here = path + '?' + x
  leave = [r.mount?.(v, id, x), waves(v), links(v), follow(v)]; rails(v); low()
  const h = v.querySelector('h1'); document.title = (path !== '/home' && h ? (h.querySelector('.sr') || h).textContent.trim() + ' · ' : '') + 'Outsorcy'
  if (!still) enter(v, plain ? 0 : 60); else v.querySelectorAll('[data-count]').forEach(e => { e.textContent = (+e.dataset.count).toLocaleString('en-US') })
}
addEventListener('hashchange', () => { shut(); menu(false); const [p, x] = split(); if (here === p + '?' + x) return; draw(); main.focus({ preventScroll: true }); if (!plain) main.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' }) })
addEventListener('redraw', () => { const y = scrollY; draw(true); scrollTo({ top: y, behavior: 'instant' }) })
addEventListener('quiet', e => { const { at, y } = e.detail; draw(true); const el = main.querySelector(at); scrollTo({ top: el.getBoundingClientRect().top + scrollY - y, behavior: 'instant' }); enter(main.querySelector('.rows')) }) // filters change the page without moving it
const low = () => top.classList.toggle('low', scrollY > 20); addEventListener('scroll', low, { passive: true })
function menu(on) { const b = top.querySelector('.burger'); if (!b) return; b.setAttribute('aria-expanded', on); b.innerHTML = on ? I.x : I.menu; top.classList.toggle('open', on); html.classList.toggle('locked', on) }
const drops = one => top.querySelectorAll('.drop').forEach(d => { const on = d === one && !d.classList.contains('on'); d.classList.toggle('on', on); d.firstElementChild.setAttribute('aria-expanded', on) })
function shut() { if (!layer.firstChild) return; layer.replaceChildren(); html.classList.remove('locked'); back?.focus?.(); back = null }
function open(body, cls = '') { back = document.activeElement; layer.innerHTML = `<div class="veil" data-shut></div><div class="box ${cls}" role="dialog" aria-modal="true"><button type="button" class="ico shut" data-shut aria-label="${t('Close¦Mbyll')}">${I.x}</button>${body}</div>`; html.classList.add('locked'); const b = layer.querySelector('.box'); if (!plain) play(b, [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 420 }); (b.querySelector('input') || b.querySelector('button')).focus(); return b }
export const ask = () => { const b = open(`<h2>${t('We call you¦Të telefonojmë ne')}</h2><p>${t('Leave a number and a good moment.¦Lër një numër dhe kohën që të vjen mirë.')}</p><form novalidate>${input('tel', 'Phone¦Telefoni', { type: 'tel', need: 1, hint: '+383 …', auto: 'tel' })}<div class="seg three-s">${['Morning¦Paradite', 'Afternoon¦Pasdite', 'Any time¦Kurdo'].map((s, i) => `<label><input type="radio" name="w" ${i ? '' : 'checked'}><span>${t(s)}</span></label>`).join('')}</div><button class="btn big">${t('Call me¦Më telefononi')}</button></form>`, 'small-b'); b.querySelector('form').onsubmit = e => { e.preventDefault(); const i = e.target.tel; if (i.value.replace(/\D/g, '').length < 7) { i.closest('.in').classList.add('bad'); i.focus(); return toast('Please write a full number¦Shkruaj numrin e plotë') } S.asked.unshift({ to: 'Outsorcy', text: t('Call me back¦Më telefononi'), at: Date.now() }); save(); shut(); toast('Noted. In the demo nobody will call.¦U shënua. Në demo nuk telefonon askush.') } }
function search() {
  const b = open(`<label class="ask">${I.search}<span class="sr">${t('Search¦Kërko')}</span><input type="search" placeholder="${t('Company, service or country¦Kompani, shërbim ose vend')}"></label><div class="hits"></div>`, 'find-b'), i = b.querySelector('input'), h = b.querySelector('.hits')
  const has = (s, w) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(w)
  const paint = () => { const w = i.value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), A = SERVICES.filter(s => has(s.name, w)), B = PLACES.filter(s => has(s.name, w)), C = all().filter(c => has([c.name, c.city, c.line, c.at, c.does].join(' '), w)).slice(0, w ? 6 : 3)
    h.innerHTML = `${A.length ? `<p class="chips">${A.map(s => `<a href="#${findUrl(s.id)}">${t(s.name)}</a>`).join('')}</p>` : ''}${B.length ? `<p class="chips">${B.map(s => `<a href="#${findUrl('', s.id)}">${t(s.name)}</a>`).join('')}</p>` : ''}${C.map(c => `<a class="hit" href="#/company/${c.id}">${logo(c)}<span>${where(c)}</span>${I.right}</a>`).join('')}` || `<p>${t('Nothing found.¦S’u gjet asgjë.')}</p>` }
  i.oninput = paint; paint(); i.onkeydown = e => { if (e.key === 'Enter') h.querySelector('a')?.click() }
}
document.addEventListener('click', e => {
  const d = e.target.closest('.drop>button'); if (d) return drops(d.parentElement); if (!e.target.closest('.pop')) drops()
  if (e.target.closest('[data-shut]')) return shut()
  const a = e.target.closest('a[href^="#/"]'); if (a) { drops(); if (a.getAttribute('href') === location.hash) { shut(); menu(false); if (!a.dataset.to) scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }) } return }
  const b = e.target.closest('[data-do]'); if (!b) return; const v = b.dataset.v
  ;({ lang() { speak(v); const y = scrollY; draw(true); scrollTo({ top: y, behavior: 'instant' }) }, menu() { menu(b.getAttribute('aria-expanded') !== 'true') }, search, call: ask, out() { S.user = null; save(); go('/home') }, walk() { import('./walk.js').then(m => m.walk()) },
    keep() { const on = flip(v); document.querySelectorAll(`.heart[data-v="${v}"]`).forEach(h => { h.setAttribute('aria-pressed', on); if (on && !calm) play(h.firstElementChild, [{ scale: .5 }, { scale: 1.3 }, { scale: 1 }], { duration: 420 }) }); toast(on ? 'Kept in your shortlist¦U ruajt në listën tënde' : 'Taken off the shortlist¦U hoq nga lista'); if (split()[0] === '/account') dispatchEvent(new CustomEvent('redraw')) },
    async share() { try { await navigator.clipboard.writeText(location.href); toast('Link copied¦Linku u kopjua') } catch { toast('Copy the address from the browser bar¦Kopjoje adresën nga shfletuesi') } },
    zoom() { open(`<img src="img/${v}.webp" alt="${esc(b.querySelector('img').alt)}">`, 'pic') } })[b.dataset.do]?.()
})
document.addEventListener('submit', e => { const f = e.target, k = f.dataset.form; if (k === 'none') e.preventDefault(); if (k === 'find') { e.preventDefault(); go(findUrl(f.s.value, f.c.value)) } if (k === 'stop') { e.preventDefault(); const E = f.elements, bad = [E.name, E.mail].find(i => !i.checkValidity()); if (bad) { bad.closest('.in').classList.add('bad'); bad.focus(); return toast('Please fill in this field¦Të lutem plotëso këtë fushë') } S.ask = { name: E.name.value, mail: E.mail.value }; go('/match' + findUrl(f.s.value, f.c.value).slice(5)) } })
document.addEventListener('input', e => e.target.closest('.bad')?.classList.remove('bad'))
document.addEventListener('keydown', e => { if (e.key === 'Escape') { shut(); drops(); menu(false) } if (e.key === 'Tab' && layer.firstChild) { const l = [...layer.querySelectorAll('a,button,input')], a = l[0], z = l.at(-1); if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() } } })
document.fonts?.ready.then(() => dispatchEvent(new Event('resize')))
draw(); if (P.has('walk')) import('./walk.js').then(m => m.walk())
