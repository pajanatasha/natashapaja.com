// State, language, drawers, the thread and small helpers.
import { icon, flower } from './icons.js'
import { P, COLORS, SIZES, LAND } from './data.js'

const Q = new URLSearchParams(location.search), KEY = 'vajze'
if (Q.has('fresh')) try { localStorage.removeItem(KEY) } catch {}
let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY)) || {} } catch {}
export const S = { bag: [], wish: [], orders: [], land: 0, user: false, seen: false, lang: 'en', ...saved }
if (['en', 'sq'].includes(Q.get('lang'))) S.lang = Q.get('lang')
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {} }
export const t = s => { const [a, b] = String(s).split('¦'); return S.lang === 'sq' && b ? b : a }
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
export const go = h => { location.hash = '#' + h }
export const prod = id => P.find(p => p.id === id)
export const money = n => 'CHF ' + n
export const pic = (n, alt = '', o = {}) => `<img src="img/${n}.webp" alt="${esc(alt)}"${o.eager ? '' : ' loading="lazy"'} decoding="async"${o.at ? ` style="object-position:${o.at}"` : ''}>`
export const count = () => S.bag.reduce((a, b) => a + b.n, 0)
export const total = () => S.bag.reduce((a, b) => a + b.n * prod(b.id).price, 0)
export const field = (name, label, o = {}) => `<label class="f${o.half ? ' half' : ''}"><span>${t(label)}${o.opt ? ' *' : ''}</span><input name="${name}" type="${o.type || 'text'}" value="${esc(o.value || '')}" autocomplete="${o.auto || 'off'}"${o.opt ? '' : ' required'}></label>`
export const select = (name, label, list, at = 0) => `<label class="f sel"><span>${t(label)}</span><select name="${name}">${list.map((x, i) => `<option value="${i}"${i === at ? ' selected' : ''}>${t(x)}</option>`).join('')}</select></label>`

/* messages */
let tm; export function say(m) { const e = $('#toast'); e.textContent = t(m); e.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => e.classList.remove('on'), 2600) }
export function check(form) {
  let bad = null; $$('input[required],textarea[required]', form).forEach(i => { const ok = i.type === 'checkbox' ? i.checked : i.value.trim() && (i.type !== 'email' || /^\S+@\S+\.\S+$/.test(i.value)); i.closest('.f,.chk').classList.toggle('bad', !ok); i.setAttribute('aria-invalid', String(!ok)); if (!ok && !bad) bad = i })
  if (bad) { bad.focus(); say(bad.type === 'email' && bad.value ? 'Please check the email address¦Kontrollo adresën e email-it' : 'Please fill in this field¦Plotëso këtë fushë') } return !bad
}

/* drawers and windows */
let back = null
export function close() {
  const d = $('#layer > *'); if (!d) return; d.classList.remove('on'); document.documentElement.classList.remove('lock'); ['#main', '#top', '#foot'].forEach(s => $(s).inert = false)
  setTimeout(() => d.remove(), calm ? 0 : 480); back?.focus?.({ preventScroll: true }); back = null
}
export function open(html, label, kind = 'side') {
  $('#layer').replaceChildren(); back = document.activeElement
  const d = document.createElement('div'); d.className = 'veil ' + kind
  d.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(t(label))}"><button class="x" data-close aria-label="${t('Close¦Mbyll')}">${icon.close}</button><div class="inn">${html}</div></div>`
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) close() })
  $('#layer').append(d); d.offsetWidth; d.classList.add('on'); document.documentElement.classList.add('lock'); ['#main', '#top', '#foot'].forEach(s => $(s).inert = true); $('.x', d).focus({ preventScroll: true }); return d
}
addEventListener('keydown', e => {
  if (e.key === 'Escape') close()
  const s = $('.sheet'); if (e.key !== 'Tab' || !s) return
  const f = $$('button,a[href],input,select,textarea', s).filter(x => x.offsetParent); const a = f[0], z = f.at(-1)
  if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() }
})

/* one thread runs from the button to the bag, then is pulled in */
export function thread(from, to) {
  const badge = () => document.dispatchEvent(new Event('bag')); if (calm || !from || !to) return badge()
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), x1 = a.left + a.width / 2, y1 = a.top + a.height / 2, x2 = b.left + b.width / 2, y2 = b.top + b.height / 2
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'thread'); const drop = Math.min(180, innerHeight * .2)
  s.innerHTML = `<path pathLength="1" d="M${x1} ${y1}C${x1 - 190} ${y1 + drop},${x1 - 260} ${y1 - drop * 1.3},${(x1 + x2) / 2 - 60} ${(y1 + y2) / 2}S${x2 - 90} ${y2 + drop},${x2} ${y2}"/>`
  document.body.append(s); const p = s.firstChild
  p.animate([{ strokeDasharray: '0 1', strokeDashoffset: 0 }, { strokeDasharray: '1 1', strokeDashoffset: 0, offset: .55 }, { strokeDasharray: '1 1', strokeDashoffset: -1 }], { duration: 1500, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' }).finished.then(() => { s.remove() })
  setTimeout(badge, 900)
}
export function add(id, color, size, from) {
  const had = S.bag.find(b => b.id === id && b.color === color && b.size === size); had ? had.n++ : S.bag.push({ id, color, size, n: 1 }); save()
  thread(from, $('#top [data-bag]')); say('Added to your bag¦U shtua në shportë')
}
export function wish(id, color) { const k = id + '/' + color, i = S.wish.indexOf(k); i < 0 ? S.wish.push(k) : S.wish.splice(i, 1); save(); document.dispatchEvent(new Event('bag')); say(i < 0 ? 'Kept in your wishlist¦U ruajt te lista jote' : 'Removed from your wishlist¦U hoq nga lista jote'); return i < 0 }

/* the drawers of the design */
export const D = {
  login() {
    const d = open(`<h2>${t('Login¦Hyrja')}</h2><p>${t('I already have an account¦Kam tashmë një llogari')}</p><form novalidate>${field('email', 'Email', { type: 'email', value: 'ana@example.com' })}${field('pass', 'Password¦Fjalëkalimi', { type: 'password', value: 'sample-only' })}<button class="btn">${t('Sign in¦Hyr')}</button></form><p class="dim">${t('Sample account, any details open it.¦Llogari shembull, hapet me çdo të dhënë.')}</p><div class="end"><p>${t('I do not have an account¦Nuk kam llogari')}</p><button class="btn line" data-new>${t('Create account¦Krijo llogari')}</button></div>`, 'Login¦Hyrja')
    const inn = () => { S.user = true; save(); close(); go('/account') }
    $('form', d).onsubmit = e => { e.preventDefault(); if (check(e.target)) inn() }; $('[data-new]', d).onclick = inn
  },
  place() {
    const d = open(`<h2>${t('Your shipping country¦Vendi i dërgesës')}</h2><p>${t('Select your location and language to see content tailored for you.¦Zgjidh vendin dhe gjuhën, që përmbajtja të jetë për ty.')}</p><form>${select('land', 'Country¦Shteti', LAND, S.land)}${select('lang', 'Language¦Gjuha', ['English', 'Shqip'], S.lang === 'sq' ? 1 : 0)}<button class="btn">${t('Save¦Ruaj')}</button></form>`, 'Your shipping country¦Vendi i dërgesës')
    $('form', d).onsubmit = e => { e.preventDefault(); S.land = +e.target.land.value; S.lang = e.target.lang.value === '1' ? 'sq' : 'en'; save(); close(); document.dispatchEvent(new Event('lang')) }
  },
  size(p) {
    const T = SIZES[p.table]; open(`<h2>${t('Size guide¦Tabela e masave')}</h2><p>${p.name}</p><div class="tbl"><table><thead><tr><th scope="col">cm</th>${T.cols.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${T.rows.map(([n, ...v]) => `<tr><th scope="row">${t(n)}</th>${v.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`, 'Size guide¦Tabela e masave', 'mid')
  },
  join() {
    S.seen = true; save()
    const d = open(`<div class="join"><div class="jp">${pic('tall-3', '', { eager: 1 })}</div><div class="jf"><h2>${t('Subscribe¦Abonohu')}</h2><p>${t('Join our circle. Inspiration, stories and news straight to you.¦Bëhu pjesë e rrethit tonë. Frymëzim, histori dhe lajme drejt te ti.')}</p><form novalidate class="two">${field('a', 'First name¦Emri', { half: 1 })}${field('b', 'Last name¦Mbiemri', { half: 1 })}${field('c', 'Email', { type: 'email' })}<label class="chk"><input type="checkbox" required><span>${t('I agree to receive updates from Vajzë.¦Pranoj të marr lajme nga Vajzë.')}</span></label><button class="btn">${t('Subscribe¦Abonohu')}</button></form></div></div>`, 'Subscribe¦Abonohu', 'mid join-w')
    $('form', d).onsubmit = e => { e.preventDefault(); if (check(e.target)) $('.jf', d).innerHTML = `<div class="ok">${flower}<h2>${t('Thank you!¦Faleminderit!')}</h2><p>${t('The new collection will whisper to you first.¦Koleksioni i ri do të të pëshpëritë ty i pari.')}</p></div>` }
  },
  address() {
    const d = open(`<h2>${t('Add a new address¦Shto një adresë')}</h2><form novalidate>${field('n', 'First and last name¦Emri dhe mbiemri')}${field('s', 'Address¦Adresa')}${field('z', 'Postal code¦Kodi postar')}${field('c', 'City¦Qyteti')}${select('l', 'Country¦Shteti', LAND)}<button class="btn">${t('Add address¦Shto adresën')}</button></form>`, 'Add a new address¦Shto një adresë')
    $('form', d).onsubmit = e => { e.preventDefault(); if (!check(e.target)) return; const f = e.target; S.addr = [f.n.value, f.s.value, f.z.value + ' ' + f.c.value, LAND[f.l.value]]; save(); close(); document.dispatchEvent(new Event('lang')) }
  },
  quick(p, color) {
    let size = p.sizes.length === 1 ? p.sizes[0] : null
    const d = open(`<h2>${p.name}</h2><p class="big">${money(p.price)}</p><h3>${t('Color¦Ngjyra')}</h3><p class="cname">${t(COLORS[color][0])}</p><i class="dot on" style="--c:${COLORS[color][1]}"></i><h3>${t('Size¦Masa')}</h3><div class="sizes">${p.sizes.map(s => `<button aria-pressed="${s === size}">${s}</button>`).join('')}</div><a class="u" href="#/product/${p.id}/${color}" data-close>${t('View details¦Shiko hollësitë')}</a><div class="end"><button class="btn" data-add>${t('Add to bag¦Shto në shportë')}</button></div>`, p.name)
    $$('.sizes button', d).forEach(b => b.onclick = () => { size = b.textContent; $$('.sizes button', d).forEach(x => x.setAttribute('aria-pressed', String(x === b))) })
    $('[data-add]', d).onclick = e => { if (!size) return need($('.sizes', d)); const r = e.target; add(p.id, color, size, r); close() }
  }
}
export function need(e) { say('Choose a size first¦Zgjidh më parë masën'); e.classList.remove('shake'); e.offsetWidth; e.classList.add('shake') }
