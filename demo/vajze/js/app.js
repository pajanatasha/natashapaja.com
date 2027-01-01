import { ROUTES } from './pages.js'
import { icon, flower, word } from './icons.js'
import { S, t, $, $$, D, count, close, check, calm, say } from './ui.js'

const main = $('#main'), top = $('#top'), foot = $('#foot'), Q = new URLSearchParams(location.search)
const N = [['collection', 'Collection¦Koleksioni'], ['about', 'About¦Rreth nesh']]

function chrome() {
  document.documentElement.lang = S.lang
  $('.skip').textContent = t('Skip to content¦Kalo te përmbajtja')
  top.innerHTML = `<a class="logo" href="#/home" aria-label="Vajzë, ${t('home¦ballina')}">${flower}</a><nav aria-label="${t('Main¦Kryesore')}">${N.map(([h, n]) => `<a href="#/${h}">${t(n)}</a>`).join('')}<a href="#/account" class="mob">${t('Account¦Llogaria')}</a><button class="mob lg" data-place>${icon.globe}${S.lang === 'sq' ? 'Shqip' : 'English'}</button></nav><div class="tools"><a href="#/search" aria-label="${t('Search¦Kërko')}">${icon.search}</a><a href="#/wishlist" data-wl aria-label="${t('Wishlist¦Lista ime')}">${icon.heart}<i></i></a><a href="#/bag" data-bag aria-label="${t('Bag¦Shporta')}">${icon.bag}<i></i></a><button class="desk" data-user aria-label="${t('Account¦Llogaria')}">${icon.user}</button><button class="desk lg" data-place aria-label="${t('Country and language¦Vendi dhe gjuha')}">${S.lang === 'sq' ? 'Sq' : 'En'}${icon.globe}</button><button class="burger" aria-expanded="false" aria-label="${t('Menu¦Menyja')}">${icon.menu}${icon.close}</button></div>`
  foot.innerHTML = `<a class="mark" href="#/home" aria-label="Vajzë">${flower}${word}</a><ul><li><a href="#/about">${t('About us¦Rreth nesh')}</a></li><li><a href="#/contact">${t('Contact¦Kontakt')}</a></li><li><a href="#/info/shipping">${t('Shipping¦Dërgesa')}</a></li></ul><ul><li><a href="#/info/demo">${t('Terms and privacy¦Kushtet dhe privatësia')}</a></li><li><a href="#/info/demo">${t('Return policy¦Kthimet')}</a></li><li><a href="#/soon">${t('The first page¦Faqja e parë')}</a></li></ul><form novalidate><label class="f line"><span>${t('Insert your email¦Shkruaj email-in')}</span><input type="email" required autocomplete="off"></label><label class="chk"><input type="checkbox" required><span>${t('I have read the information notice¦E kam lexuar njoftimin')}</span></label><button class="btn line">${t('Sign up¦Regjistrohu')}</button></form><small>© 2026 Vajzë</small>`
  $$('[data-place]').forEach(b => b.onclick = () => { menu(false); D.place() }); $('[data-user]', top).onclick = () => S.user ? location.hash = '#/account' : D.login()
  $('.burger', top).onclick = () => menu(!top.classList.contains('open'))
  $('form', foot).onsubmit = e => { e.preventDefault(); if (check(e.target)) { e.target.reset(); say('Thank you! Demo, nothing was sent.¦Faleminderit! Demo, nuk u dërgua asgjë.') } }
  badge()
}
const menu = on => { top.classList.toggle('open', on); document.documentElement.classList.toggle('lock', on); $('.burger', top).setAttribute('aria-expanded', String(on)); main.inert = foot.inert = on }
function badge() { const b = $('[data-bag] i', top), n = count(), was = +b.textContent; b.textContent = n || ''; $('[data-wl] i', top).textContent = S.wish.length || ''; if (n > was && !calm) $('[data-bag]', top).animate([{ transform: 'none' }, { transform: 'translateY(3px)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }) }

/* motion: photos open, titles rise, the wordmark hangs loosely */
const see = 'IntersectionObserver' in window && !calm ? new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); see.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' }) : null
const watch = r => $$('[data-in]:not(.in)', r).forEach(e => see ? see.observe(e) : e.classList.add('in'))
const rise = r => $$('[data-title]', r).forEach(h => { if (calm || h.dataset.ok) return; h.dataset.ok = 1; const s = h.textContent; h.setAttribute('aria-label', s); h.innerHTML = s.split(' ').map(w => `<span aria-hidden="true">${[...w].map(c => `<i>${c}</i>`).join('')}</span>`).join(' '); $$('i', h).forEach((c, i) => c.style.setProperty('--d', i * 28 + 'ms')); see.observe(h) })
let raf = 0
const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
  const y = scrollY, hero = $('.hero'); top.classList.toggle('solid', hero ? y > innerWidth * .06 : y > 8)
  if (!hero || calm) return; const k = Math.min(1.2, y / innerHeight); $('.sky img', hero).style.transform = `translateY(${k * 9}%) scale(${1 + k * .06})`
  $$('.word g', hero).forEach((g, i) => g.style.setProperty('--y', k * [26, 58, 14, 72, 38, 38, 38][i] + 'px'))
}) }
addEventListener('scroll', onScroll, { passive: true })

let shot = null, last = null, spots = {}
document.addEventListener('click', e => { const a = e.target.closest('.card a,[data-shot]'); shot = a ? $('.ph img,img', a.closest('.card') || a) : null })
function paint() {
  const [, name = 'home', ...rest] = location.hash.replace(/^#/, '').split('/'), pg = (ROUTES[name] || ROUTES.lost)(...rest)
  main.innerHTML = pg.html; main.className = pg.cls; document.body.dataset.page = pg.cls
  document.title = (pg.title || $('h1', main)?.textContent.trim() || 'Vajzë') + (pg.cls === 'home' ? '' : ' | Vajzë')
  $$('#top nav a').forEach(a => a.setAttribute('aria-current', String(a.hash === '#/' + name))); pg.run?.(main); watch(main); rise(main)
}
async function route() {
  const h = location.hash, swap = last && h.split('/')[2] && last.split('/')[2] === h.split('/')[2]; if (last) spots[last] = scrollY; menu(false); if ($('#layer > *')) close()
  const isBack = route.pop; route.pop = false
  const work = () => { paint(); scrollTo({ top: swap ? scrollY : isBack ? spots[h] || 0 : 0, behavior: 'instant' }); onScroll(); const b = $('[data-big]'); if (b && shot) b.style.viewTransitionName = 'shot' }
  if (document.startViewTransition && !calm && last && !document.hidden) { const s = shot; if (s && h.startsWith('#/product')) s.style.viewTransitionName = 'shot'; const v = document.startViewTransition(() => { if (s) s.style.viewTransitionName = ''; work() }); v.finished.finally(() => { const b = $('[data-big]'); if (b) b.style.viewTransitionName = ''; shot = null }).catch(() => {}); v.ready.catch(() => {}); await v.updateCallbackDone.catch(() => {}) } else work()
  if (last) main.focus({ preventScroll: true }); last = h
  if (h.startsWith('#/search')) $('.search input')?.focus({ preventScroll: true })
}
addEventListener('popstate', () => route.pop = true); document.addEventListener('click', () => setTimeout(() => route.pop = false), true)
addEventListener('hashchange', route)
document.addEventListener('bag', badge); document.addEventListener('drawn', () => watch(main))
document.addEventListener('lang', () => { const y = scrollY; chrome(); paint(); scrollTo({ top: y, behavior: 'instant' }); onScroll() })

history.scrollRestoration = 'manual'; chrome(); route()
if (window.parent !== window) window.parent.postMessage({ demo: 'ready' }, '*')
document.documentElement.classList.add('ready')
if (Q.get('walk')) import('./walk.js').then(m => setTimeout(m.walk, 600))
