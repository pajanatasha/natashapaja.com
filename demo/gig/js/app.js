import { S, save, reset, flip, t, speak } from './store.js'
import { ROUTES } from './pages.js'
import { header, footer, toast, box, shut, retop } from './parts.js'
import { cross, enter, videos, calm, plain, wait } from './motion.js'
import { course } from './data.js'
const main = document.getElementById('main'), top = document.getElementById('top'), foot = document.getElementById('foot'), html = document.documentElement
let leave, here = ''
const full = () => location.hash.slice(1) || '/home', path = () => full().split('?')[0], spot = () => new URLSearchParams(full().split('?')[1] || '').get('at')
const match = p => { if (ROUTES[p]) return [ROUTES[p]]; const [, a, b] = p.split('/'), r = ROUTES[`/${a}/:id`]; if (r?.ok(b)) return [r, b]; if (['learn', 'test', 'certificate'].includes(a) && course(b)) { history.replaceState(null, '', '#/course/' + b); return [ROUTES['/course/:id'], b] } return [ROUTES['/404']] } // a course you do not have shows its shop page
const toSpot = soft => { const el = spot() && document.getElementById(spot()); if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - 90, behavior: soft && !calm ? 'smooth' : 'instant' }) }
function draw(still) {
  const [r, id] = match(path()), p = path(); leave?.(); html.lang = S.lang; document.body.className = r.cls || ''; document.querySelector('.skip').textContent = t('Skip to content¦Kalo te përmbajtja'); top.innerHTML = header(p); foot.innerHTML = footer()
  const v = document.createElement('div'); v.className = 'view'; v.innerHTML = r.html(id); main.replaceChildren(v); if (full() !== here) scrollTo({ top: 0, behavior: 'instant' }); here = full()
  leave = r.mount?.(v, id); videos(v); const h = v.querySelector('h1'); document.title = (p !== '/home' && h ? (h.querySelector('.sr') || h).textContent.trim() + ' · ' : '') + 'GiG'; toSpot(); if (!still) enter(v, calm ? 0 : 200)
}
addEventListener('redraw', () => { const y = scrollY; draw(true); scrollTo({ top: y, behavior: 'instant' }) }); addEventListener('redraw-top', () => { top.innerHTML = header(path()) })
addEventListener('hashchange', () => { shut(); menu(false); drops(); const same = path() === here.split('?')[0]; if (same) { if (spot()) { here = full(); return toSpot(true) } const y = scrollY; draw(true); if (!path().startsWith('/courses')) scrollTo({ top: y, behavior: 'instant' }); return } cross(() => { draw(); main.focus({ preventScroll: true }) }) })
const menu = on => { top.classList.toggle('open', on); html.classList.toggle('locked', on); top.querySelector('.burger')?.setAttribute('aria-expanded', on) }
const drops = but => top.querySelectorAll('.drop > button').forEach(b => { if (b !== but) { b.setAttribute('aria-expanded', false); b.nextElementSibling.hidden = true } })
const fly = from => { if (calm) return; const c = document.getElementById('cart'); if (!c || !from) return; const a = from.getBoundingClientRect(), b = c.getBoundingClientRect(), d = document.createElement('i'); d.className = 'fly'; document.body.append(d); d.animate([{ transform: `translate(${a.left + a.width / 2}px,${a.top}px) scale(1.4)` }, { transform: `translate(${(a.left + b.left) / 2}px,${Math.min(a.top, b.top) - 60}px) scale(1.8) rotate(160deg)`, offset: .5 }, { transform: `translate(${b.left + 12}px,${b.top + 12}px) scale(.3) rotate(320deg)` }], { duration: 700, easing: 'ease-in-out' }).finished.finally(() => d.remove()) }
const add = id => { if (!S.cart.includes(id) && !S.own[id]) S.cart.push(id); save() }
document.addEventListener('click', e => {
  if (!e.target.closest('.drop')) drops()
  const a = e.target.closest('a[href^="#/"]'); if (a && a.getAttribute('href') === location.hash) { menu(false); drops(); spot() ? toSpot(true) : scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }) }
  const b = e.target.closest('[data-do]'); if (!b) return; const v = b.dataset.v
  ;({ drop() { const on = b.getAttribute('aria-expanded') !== 'true'; drops(b); b.setAttribute('aria-expanded', on); b.nextElementSibling.hidden = !on },
    menu() { menu(b.getAttribute('aria-expanded') !== 'true') }, lang() { speak(S.lang === 'sq' ? 'en' : 'sq'); menu(false); draw(true); toast('This is GiG in English¦Tani GiG është në shqip') }, shut, reset() { reset(); location.hash = '/home'; draw(true); toast('The demo starts again¦Demoja nisi nga e para') },
    keep() { const on = flip('saved', v); document.querySelectorAll(`.keep[data-v="${v}"]`).forEach(k => { k.classList.toggle('on', on); k.setAttribute('aria-pressed', on) }); retop(); toast(on ? 'Saved¦U ruajt' : 'Removed¦U hoq'); if (path() === '/learning') draw(true) },
    add() { add(v); fly(b); setTimeout(retop, calm ? 0 : 650); toast('In the cart¦Në shportë'); const l = document.createElement('a'); l.className = 'btn'; l.href = '#/cart'; l.textContent = t('Open the cart¦Hap shportën'); b.replaceWith(l); l.focus({ preventScroll: true }) },
    now() { add(v); location.hash = '/checkout' }, 'drop-c'() { S.cart = S.cart.filter(x => x !== v); save(); draw(true); toast('Removed¦U hoq') },
    trailer() { const c = course(v); box(`<video src="video/${c.film}.mp4" poster="img/${c.img}.webp" autoplay muted loop playsinline controls></video><h2>${t(c.title)}</h2><p>${t(c.sub)}</p>`, 'film') },
    walk() { import('./walk.js').then(m => m.walk()) } })[b.dataset.do]?.()
})
document.addEventListener('submit', e => { const f = e.target
  if ('find' in f.dataset) { e.preventDefault(); const q = f.q.value.trim(); menu(false); location.hash = '/courses' + (q ? '?q=' + encodeURIComponent(q) : '') }
  if ('letter' in f.dataset) { e.preventDefault(); if (!/^\S+@\S+\.\S{2,}$/.test(f.mail.value.trim())) { toast('Please check the e-mail¦Kontrollo e-mailin'); return f.mail.focus() } f.mail.value = ''; toast('Thank you. In the demo nothing is sent.¦Faleminderit. Në demo nuk dërgohet asgjë.') } })
addEventListener('keydown', e => { if (e.key === 'Escape') { menu(false); drops() } }); document.querySelector('.skip').addEventListener('click', e => { e.preventDefault(); main.focus() })
const q = new URLSearchParams(location.search), start = document.getElementById('start'); if (q.has('fresh')) reset(); speak(q.get('lang') || S.lang)
draw(true)
;(async () => { if (plain || parent !== window) start.remove(); else { await Promise.race([document.fonts.ready, wait(2000)]); start.classList.add('gone'); setTimeout(() => start.remove(), 900) } enter(main, 150); if (parent !== window) parent.postMessage({ demo: 'ready' }, '*'); if (q.has('walk')) import('./walk.js').then(m => m.walk()) })()
