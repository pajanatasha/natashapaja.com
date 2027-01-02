import { S, t, ROUTES, header, menu, footer, filterTeam, jobList } from './pages.js'
import { WORDS } from './data.js'
import { photos, calm } from './photo.js'
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], main = $('#main'), top = $('#top'), foot = $('#foot'), pop = $('#menu'), root = document.documentElement
const Q = new URLSearchParams(location.search), plain = Q.has('plain') || parent !== window
let off = [], here = ''
const wait = ms => new Promise(r => setTimeout(r, ms))
const parse = () => { const [p, q] = (location.hash.slice(1) || '/home').split('?'), [, a, id] = p.split('/'), r = ROUTES['/' + a]; return { p, q: new URLSearchParams(q), r: r && (r[2] ? r[2](id) : !id) ? r : ROUTES['/404'], id } }
function toast(s) { const b = $('#toast'); b.textContent = t(s); b.classList.add('on'); clearTimeout(b.k); b.k = setTimeout(() => b.classList.remove('on'), 3800) }
function open(on) { const b = $('.gridb'); b.setAttribute('aria-expanded', on); pop.hidden = !on; root.classList.toggle('locked', on); document.body.classList.toggle('open', on); main.inert = foot.inert = on; if (on) $('a', pop).focus({ preventScroll: true }) }
function words(el) { // the title of the cover: letters fill, then the next word comes in
  const s = $('span', el); let i = 0, on = true; off.push(() => { on = false })
  const set = w => { const m = t(w).match(/^(.*?)(?:\*(.+?)\*(.*))?$/), cut = (x, b) => [...(x || '')].map(c => c === ' ' ? ' ' : `<i${b ? ' class="f"' : ''}>${c}</i>`).join(''); s.innerHTML = cut(m[1]).replace(/((?:<i>.<\/i>)+)/g, '<u>$1</u>') + (m[2] ? `<u>${cut(m[2], 1)}</u>${cut(m[3])}` : '') }
  set(WORDS[0]); if (calm) return
  const show = () => $$('i', s).map((c, k) => c.animate([{ transform: 'translateY(105%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, delay: k * 28, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }))
  show(); (async () => { while (on) { await wait(i ? 3000 : 4200); if (!on) return; if (document.hidden) continue; $$('i:not(.f)', s).forEach((c, k) => setTimeout(() => c.classList.add('f'), k * 45)); await wait(1300); if (!on) return; $$('i', s).forEach((c, k) => c.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-105%)', opacity: 0 }], { duration: 420, delay: k * 14, easing: 'ease-in', fill: 'forwards' })); await wait(760); if (!on) return; i = (i + 1) % WORDS.length; set(WORDS[i]); show() } })()
}
async function drawing(el) { const s = await (await fetch(`img/svg-${el.dataset.draw}.svg`)).text(); el.innerHTML = s; $$('path', el).forEach(p => p.setAttribute('pathLength', 1)); const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { el.classList.add('go'); io.disconnect() } }, { threshold: .3 }); io.observe(el); off.push(() => io.disconnect()) }
function mount(v, q) {
  const word = $('.word', v); if (word) words(word)
  const sun = $('.sun input', v); if (sun) { const P = $('.hero .ph', v), set = () => { P.dataset.night = sun.value / 100; sun.style.setProperty('--v', sun.value + '%'); v.querySelector('.hero').classList.toggle('dark', sun.value > 45) }; sun.oninput = set; set() }
  $$('.strip', v).forEach(s => { const b = $$('button', s), pick = x => b.forEach(k => { k.classList.toggle('on', k === x); k.setAttribute('aria-pressed', k === x) }); b.forEach(k => { k.onclick = k.onfocus = () => pick(k); k.onpointerenter = e => e.pointerType === 'mouse' && pick(k) }) })
  $$('[data-rail]', v).forEach(r => { let x = null, from, mv; r.onpointerdown = e => { if (e.pointerType === 'mouse' && !e.button) { x = e.clientX; from = r.scrollLeft; mv = 0 } }; const m = e => { if (x === null) return; const d = e.clientX - x; if (Math.abs(d) > 6) { mv = 1; r.classList.add('pull') } if (mv) r.scrollLeft = from - d }, u = () => { x = null; r.classList.remove('pull') }; addEventListener('pointermove', m); addEventListener('pointerup', u); off.push(() => { removeEventListener('pointermove', m); removeEventListener('pointerup', u) }); r.addEventListener('click', e => { if (mv) { e.preventDefault(); mv = 0 } }, true); r.ondragstart = e => e.preventDefault() })
  const find = $('.find input', v); if (find) { let a = ''; const go = () => { $('.names', v).innerHTML = filterTeam(find.value, a) }; find.oninput = go; $$('.chips button', v).forEach(b => b.onclick = () => { a = b.dataset.a; $$('.chips button', v).forEach(k => k.setAttribute('aria-pressed', k === b)); go() }) }
  $$('.pick button', v).forEach(b => b.onclick = () => { $$('.pick button', v).forEach(k => k.setAttribute('aria-pressed', k === b)); $('.jl', v).innerHTML = jobList(b.dataset.j) })
  $$('[data-draw]', v).forEach(drawing)
  $$('[data-flip]', v).forEach(b => b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'))
  // photo follows the pointer inside a card
  $$('.cap', v).forEach(c => c.onpointermove = e => { const r = c.getBoundingClientRect(); c.style.setProperty('--x', (e.clientX - r.left) / r.width - .5); c.style.setProperty('--y', (e.clientY - r.top) / r.height - .5) })
  if (matchMedia('(hover:none)').matches) { const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('show', e.isIntersecting)), { rootMargin: '-38% 0px -38% 0px' }); $$('.cap', v).forEach(c => io.observe(c)); off.push(() => io.disconnect()) }
  const spy = $$('[data-go]', v).filter(b => b.closest('.spy,.gtabs')); const sl = calm ? [] : $$('[data-slide]', v)
  const mv = () => { let c = spy[0]; spy.forEach(b => { const e = document.getElementById(b.dataset.go); if (e.getBoundingClientRect().top < innerHeight * .4) c = b }); spy.forEach(b => b.toggleAttribute('aria-current', b === c)); sl.forEach(e => { const r = e.parentElement.getBoundingClientRect(), k = (r.top + r.height / 2 - innerHeight * .4) / innerHeight; e.style.transform = `translateX(${(Math.max(-.5, Math.min(1, k)) * +e.dataset.slide * 16).toFixed(2)}vw)` }) }
  addEventListener('scroll', mv, { passive: true }); mv(); off.push(() => removeEventListener('scroll', mv))
  const up = $$('[data-up]', v); if (!calm && !plain) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.animate([{ clipPath: 'inset(0 0 100% 0)', transform: 'translateY(28px)' }, { clipPath: 'inset(-10% -10% -20% -10%)', transform: 'none' }], { duration: 800, easing: 'cubic-bezier(.2,.8,.2,1)' }); io.unobserve(e.target) } })); up.forEach(u => io.observe(u)); off.push(() => io.disconnect()) }
  off.push(photos(v, plain))
}
function draw(keep) {
  const { p, q, r, id } = parse(), y = scrollY, same = here === p; off.forEach(f => f?.()); off = []; root.lang = S.lang; here = p
  document.body.className = r[1]; top.innerHTML = header(p); pop.innerHTML = menu(); foot.innerHTML = footer(); main.innerHTML = r[0](id, q); $('.skip').textContent = t('Skip to content¦Kalo te përmbajtja'); open(false)
  mount(main, q); scrollTo({ top: keep || same ? y : 0, behavior: 'instant' }); low(); const h = $('h1', main); document.title = (p === '/home' ? '' : (h.getAttribute('aria-label') || h.innerText).replace(/\s+/g, ' ') + ' · ') + 'Colson Hicks Eidson'
  $$('a', pop).forEach((a, i) => a.onpointerenter = a.onfocus = () => $$('.mimg img', pop).forEach((m, k) => m.classList.toggle('on', k === i)))
}
const low = () => { top.classList.toggle('low', scrollY > 40) }; addEventListener('scroll', low, { passive: true })
addEventListener('hashchange', () => { draw(); main.focus({ preventScroll: true }); if (!calm) main.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }) })
document.addEventListener('click', e => {
  const l = e.target.closest('[data-lang]'); if (l) { S.lang = l.dataset.lang; try { localStorage.colson = S.lang } catch {} return draw(true) }
  if (e.target.closest('.gridb')) return open(pop.hidden)
  const a = e.target.closest('a[href^="#/"]'); if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); open(false); return scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }) }
  const g = e.target.closest('[data-go]'); if (g) document.getElementById(g.dataset.go).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })
  if (e.target.closest('.skip')) { e.preventDefault(); main.focus() }
})
addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) { open(false); $('.gridb').focus() } })
const good = m => /^\S+@\S+\.\S{2,}$/.test(m.trim())
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target, m = f.elements.mail
  if (f.matches('[data-letter]')) { if (!good(m.value)) { toast('Please write a full email.¦Shkruaj një email të plotë.'); return m.focus() } f.reset(); return toast('Thank you. In this demo nothing is sent.¦Faleminderit. Në këtë demo nuk dërgohet asgjë.') }
  const bad = [...f.elements].find(x => x.name && (x.name === 'mail' ? !good(x.value) : !x.value.trim())), er = $('.err', f); [...f.elements].forEach(x => x.name && x.setAttribute('aria-invalid', x === bad)); if (bad) { er.textContent = t({ name: 'Please write your name.¦Shkruaj emrin.', mail: 'Please write a full email.¦Shkruaj një email të plotë.', text: 'Tell us briefly what happened.¦Na trego shkurt çfarë ndodhi.' }[bad.name]); return bad.focus() }
  er.textContent = ''; f.reset(); toast('Thank you. In this demo nothing is sent.¦Faleminderit. Në këtë demo nuk dërgohet asgjë.') })
try { S.lang = Q.get('lang') || localStorage.colson || 'en' } catch { S.lang = Q.get('lang') || 'en' } if (S.lang !== 'sq') S.lang = 'en'
draw(); document.fonts.ready.then(() => { if (parent !== window) parent.postMessage({ demo: 'ready' }, '*') })
