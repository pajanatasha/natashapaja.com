// Blocks shared by many pages.
import { I } from './icons.js'
import { S, t } from './store.js'
import { grow } from './motion.js'
import { TYPES, guide, money } from './data.js'
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
export const img = (n, o = {}) => `<img src="img/${n}.webp" alt="${o.alt ? esc(t(o.alt)) : ''}" ${o.at ? `style="object-position:${o.at}"` : ''} ${o.live ? `data-live="${n}"` : ''} ${o.now ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`
export const pic = (n, o = {}) => `<div class="pic ${o.cls || ''}" ${o.open !== undefined ? `data-open="${o.open}"` : ''}>${img(n, o)}${o.in || ''}</div>`
export const btn = (label, href, cls = '', attr = '') => { const h = `<span>${t(label)}</span>${/\barr\b/.test(cls) ? I.arrow : ''}`; return href ? `<a class="btn ${cls}" href="#${href}" ${attr}>${h}</a>` : `<button type="button" class="btn ${cls}" ${attr}>${h}</button>` }
export const head = (title, text = '', cls = '') => `<div class="head ${cls}">${grow(t(title))}${text ? `<p data-rise="1">${t(text)}</p>` : ''}</div>`
const NAV = [['/about', 'About us¦Rreth nesh'], ['/experiences', 'Experiences¦Përvoja'], ['/seekers', 'Seekers¦Kërkues'], ['/guides', 'Guides¦Udhërrëfyes'], ['/schools', 'Schools¦Shkolla']]
const mine = { '/way': '/seekers', '/trip': '/experiences', '/guide': '/guides', '/school': '/schools' }
export const header = path => {
  const now = mine['/' + path.split('/')[1]] || path, links = NAV.map(([h, l]) => `<a href="#${h}" ${h === now ? 'aria-current="page"' : ''}>${t(l)}</a>`).join('')
  const me = S.name ? `<a class="btn line me" href="#/path">${I.sprout}<span>${esc(S.name)}</span></a>` : btn('Sign in¦Hyr', '', 'line', 'data-do="enter"')
  const lang = `<button type="button" class="lang" data-do="lang" aria-label="${S.lang === 'en' ? 'Shqip' : 'English'}">${S.lang === 'en' ? 'SQ' : 'EN'}</button>`
  return `<div class="bar"><a class="logo" href="#/home" aria-label="Rewyld">${I.logo}</a><nav aria-label="${t('Main¦Kryesore')}">${links}</nav>${lang}${me}<button type="button" class="burger" data-do="menu" aria-expanded="false" aria-label="${t('Menu¦Menyja')}"><i></i><i></i></button></div><div id="menu" hidden><nav>${links}<a href="#/contact">${t('Contact¦Kontakt')}</a></nav>${me}</div>`
}
export const footer = () => `<div class="wrap foot"><div class="foot-a"><a class="logo-b" href="#/home" aria-label="Rewyld">${I.logoBig}</a><p>${t('“Life consists with wildness. The most alive is the wildest.”¦“Jeta rri me të egrën. Më i gjallë është më i egri.”')}<small>Henry David Thoreau</small></p></div>
<nav><b>${t('Explore¦Zbulo')}</b><a href="#/experiences">${t('Experiences¦Përvoja')}</a><a href="#/seekers">${t('Pathways¦Rrugë')}</a><a href="#/guides">${t('Guides¦Udhërrëfyes')}</a><a href="#/schools">${t('Schools¦Shkolla')}</a></nav>
<nav><b>${t('Community¦Bashkësia')}</b><a href="#/about">${t('About¦Rreth nesh')}</a><a href="#/about?at=values">${t('Values¦Vlerat')}</a><a href="#/path">${t('Your path¦Rruga jote')}</a><a href="#/contact">${t('Contact¦Kontakt')}</a></nav>
<form class="letter" data-letter novalidate><label for="nl">${t('A letter each new moon¦Një letër në çdo hënë të re')}</label><div class="mail"><input id="nl" name="mail" type="email" placeholder="${t('Enter your email¦Shkruaj emailin')}" autocomplete="off"><button aria-label="${t('Subscribe¦Regjistrohu')}">${I.arrow}</button></div></form></div>
<div class="wrap foot-z"><span>© 2027 Rewyld. ${t('Made with¦Bërë me')} ${I.heart} ${t('for the earth.¦për tokën.')}</span><button type="button" data-do="walk">${t('Watch the site walk by itself¦Shiko faqen të ecë vetë')}</button></div>`
export const saved = id => { const on = S.saved.includes(id); return `<button type="button" class="keep ${on ? 'on' : ''}" data-do="keep" data-v="${id}" aria-pressed="${on}" aria-label="${t('Keep for later¦Ruaj për më vonë')}">${I.heart}</button>` }
export const card = (x, i = 0, tall = true) => `<article class="card ${tall ? 'tall' : ''}" data-rise="${i % 4}"><a href="#/trip/${x.id}"><div class="pic">${img(x.img, { at: x.at })}<span class="chip">${t(TYPES[x.type])}</span></div><small>${t(x.theme)}</small><h3>${t(x.title)}</h3><p>${t(x.short)}</p><span class="go">${t(x.date)}<i></i>${t(money(x.price))}</span></a>${saved(x.id)}</article>`
export const rail = (title, list, link = '/experiences') => `<section class="block"><div class="wrap rail-h">${grow(t(title))}${link ? `<a class="under" href="#${link}">${t('Walk further¦Ec më tej')}</a>` : ''}</div><div class="rail" data-rail tabindex="0" aria-label="${esc(t(title).replace(/\|/g, ' '))}">${list.map((x, i) => card(x, i)).join('')}</div></section>`
export const person = (g, i = 0) => `<article class="person" data-rise="${i % 4}"><a href="#/guide/${g.id}"><div class="pic">${img(g.img, { at: g.at })}</div><h3>${g.name}</h3><p>${t(g.line)}</p><span class="btn dark">${t('Meet¦Njihu')} ${g.name.split(' ')[0]}</span></a></article>`
export const voices = (title, list) => `<section class="block"><div class="wrap">${grow(t(title))}</div><div class="rail says" data-rail tabindex="0" aria-label="${esc(t(title))}">${list.map(([q, who, f], i) => `<blockquote class="say c${i % 3}" data-rise="${i}"><p>“${t(q)}”</p><footer>${img(f)}<span>${t(who)}</span></footer></blockquote>`).join('')}</div></section>`
export const call = (title, text, label, href, photo, at) => `<section class="wrap block"><div class="call">${img(photo, { live: true, at })}<div>${grow(t(title), 'h2', 'big')}<p data-rise="2">${t(text)}</p>${btn(label, href, 'light', 'data-rise="3"')}</div></div></section>`
export const crumbs = (href, label) => `<a class="crumb" href="#${href}">${I.back}<span>${t(label)}</span></a>`
export const fold = (q, a, open) => `<details class="fold" name="f" ${open ? 'open' : ''}><summary>${t(q)}${I.arrow}</summary><p>${t(a)}</p></details>`
export const hostLine = id => { const g = guide(id); return `<a class="host" href="#/guide/${g.id}">${img(g.img, { at: g.at })}<span><small>${t('Held by¦Udhëhiqet nga')}</small>${g.name}</span></a>` }
