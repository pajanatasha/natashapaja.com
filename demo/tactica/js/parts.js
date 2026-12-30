// Pieces that many pages share: the design's reusable blocks.
import { I } from './icons.js'
import { S } from './store.js'
import { t } from './i18n.js'
import { letters } from './motion.js'
import { SERVICES, WORK, VOICES, CLIENTS, TOPICS, POSTS, PROCESS, TOOLS } from './data.js'

export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
export const img = (f, alt = '', x = '') => `<img src="img/${f.includes('.') ? f : f + '.webp'}" alt="${esc(alt)}" ${x}>`
export const lazy = (f, alt = '') => img(f, alt, 'loading="lazy" decoding="async"')
export const btn = (label, href, cls = '', icon = 'right', x = '') => { const a = `class="btn ${cls}" ${x}`, b = `<span>${t(label)}</span>${icon ? I[icon] : ''}`; return href ? `<a href="#${href}" ${a}>${b}</a>` : `<button type="button" ${a}>${b}</button>` }
export const dots = (n, on = 0, label = 'Page') => `<div class="dots">${Array.from({ length: n }, (_, i) => `<button type="button" data-i="${i}" aria-label="${t(label)} ${i + 1}" ${i === on ? 'aria-current="true"' : ''}></button>`).join('')}</div>`

// "{f1}" in a sentence becomes the picture f1.
export const words = (text, cls = '', tag = 'p') => `<${tag} class="ink ${cls}" data-words>${t(text).split(' ').map(w => { const m = w.match(/^\{(\w+)\}$/); return m ? `<span class="face">${I[m[1]] || img(m[1])}</span>` : `<span>${w}</span>` }).join(' ')}</${tag}>`
export const STAGE = 'Whatever {f1} stage your {f3} business is at, the {f9} Tactica experts will {f8} meet you {f4} there. With {f10} many {f2} years of experience under {f7} our belt, we have the resources {f11} and strategy {f12} to help {f6} your business {f5} of any size.'

export const NAV = [
  ['/about', 'About', [['/about', 'About Us', 'team'], ['/about?at=values', 'Our Values', 'meeting'], ['/careers', 'Careers', 'studio'], ['/about?at=people', 'People', 'm3']]],
  ['/services', 'Services', SERVICES.map((s, i) => ['/services/' + s.id, s.name, ['desk', 'm3', 'w-super', 'article', 'w-growth', 'chain', 'menu-serv', 'b3'][i]])],
  ['/work', 'Our Work', [['/work/abbn', 'ABBN', 'abbn'], ['/work/paracelsus', 'Paracelsus Recovery', 'para'], ['/work/3cis', '3CIS', 'ux-mock'], ['/work', 'All projects', 'ship']]],
  ['/learn', 'Learn', TOPICS.filter(x => x.id !== 'career').map(x => ['/learn/' + x.id, x.name, { 'content-marketing': 'b2', ppc: 'b3', 'link-building': 'chain', 'graphic-design': 'b4', 'on-page-seo': 'desk', 'digital-marketing-career': 'studio', 'social-media-marketing': 'm3', 'ui-ux-design': 'w-super' }[x.id]])],
  ['/contact', 'Contact Us'],
]
export function header(path) {
  const cur = h => path === h || path.startsWith(h + '/') || (h === '/services' && path.startsWith('/city')) || (h === '/learn' && path === '/article') || (h === '/about' && path.startsWith('/careers')) ? 'aria-current="page"' : ''
  return `<div class="bar"><a class="logo" href="#/home" aria-label="${t('Tactica, home')}">${I.logo}${I.logol}</a>
  <nav aria-label="${t('Main')}">${NAV.map(([h, l, sub], i) => `<div class="nav-i"><a href="#${h}" ${cur(h)} ${sub ? `data-sub="${i}"` : ''}>${t(l)}</a>${sub ? `<button type="button" class="nav-more" data-open="${i}" aria-expanded="false" aria-label="${t('More')}: ${t(l)}">${I.caret}</button>` : ''}</div>`).join('')}</nav>
  <button type="button" class="lang" data-do="lang" aria-label="${S.lang === 'en' ? 'Shqip' : 'English'}">${S.lang === 'en' ? 'Sq' : 'En'}</button>
  <button type="button" class="seek" data-do="search" aria-label="${t('Search')}">${I.find}</button>
  ${btn("Let's talk", '/contact', 'small talk')}
  <button type="button" class="burger" data-do="menu" aria-expanded="false" aria-controls="menu" aria-label="${t('Menu')}"><i></i><i></i></button></div>
  <div id="mega" hidden></div>
  <div id="menu" hidden><nav>${NAV.map(([h, l], i) => `<a href="#${h}" style="--i:${i}">${t(l)}</a>`).join('')}</nav><div class="menu-b">${btn("Let's talk", '/contact')}<button type="button" class="pill" data-do="lang">${S.lang === 'en' ? 'Shqip' : 'English'}</button><button type="button" class="pill" data-do="search">${t('Search')}</button></div></div>`
}
export const mega = i => { const sub = NAV[i][2]; return `<div class="mega-l ${sub.length > 4 ? 'two' : ''}" style="--n:${sub.length > 4 ? Math.ceil(sub.length / 2) : sub.length}">${sub.map(([h, l, p]) => `<a href="#${h}" data-pic="${p}">${t(l)}</a>`).join('')}</div><div class="mega-p" aria-hidden="true">${[...new Set(sub.map(s => s[2]))].map(p => img(p, '', `data-p="${p}"`)).join('')}</div>` }

const SOCIAL = [['s_fb', 'Facebook'], ['s_ig', 'Instagram'], ['s_in', 'LinkedIn'], ['s_tt', 'TikTok'], ['s_be', 'Behance']]
export const socials = () => SOCIAL.map(([i, n]) => `<button type="button" data-do="social" data-v="${n}" aria-label="${n}">${I[i]}</button>`).join('')
export const socialPills = () => SOCIAL.map(([i, n]) => `<button type="button" class="btn dark small" data-do="social" data-v="${n}"><span>${n}</span><i class="ring">${I[i]}</i></button>`).join('')

export const contactBar = () => `<section class="cbar"><div class="wrap cbar-in"><div class="cb-who">${img('person', 'Blendrit Elezaj')}<div><p><i>${I.c2}${I.c1}</i><span>${t('Ready to speak with a marketing expert?')} <b>${t('Get in touch')}</b></span></p>
  <form class="ask cb-form" data-ask><span class="pill">Blendrit Elezaj</span><label class="sr" for="ask-bar">${t('Enter your website')}</label><input id="ask-bar" name="site" placeholder="${t('Enter your website')}" autocomplete="url" required><button aria-label="${t('Get a proposal')}">${I.down}</button></form></div></div>
  <dl>${[[350, 'K', 'Hours of consulting'], [50, '+', 'Digital marketing experts on staff'], [200, '+', 'Projects managed']].map(([n, s, l]) => `<div><dd data-count="${n}" data-tail="${s}">${n}${s}</dd><dt>${t(l)}</dt></div>`).join('')}</dl></div></section>`
export const footer = () => contactBar() + `<section class="foot"><div class="wrap foot-in"><div><h2>${t('Want to collaborate with us')} ${btn("Let's talk", '/contact', 'small')}</h2><div class="soc">${socials()}</div></div>
  <div class="foot-a"><h3>${t('United States')}</h3><p>655 Amboy Ave, Woodbridge, New Jersey, United States, 07095<br>info@seotactica.com / +1 201 942 0242</p><h3>${t('Kosovo')}</h3><p>Perandori Justiniani Str, Prishtinë 10000<br>info@seotactica.com / +383 49 665 677</p><h3>${t('Switzerland')}</h3><p>${t('Zurich – coming soon')}</p></div>
  <nav aria-label="${t('Services')}"><h3>${t('Services')}</h3>${SERVICES.map(s => `<a href="#/services/${s.id}">${t(s.name)}</a>`).join('')}</nav>
  <nav aria-label="${t('Company')}"><h3>${t('Company')}</h3>${NAV.map(([h, l]) => `<a href="#${h}">${t(l)}</a>`).join('')}<a href="#/careers">${t('Careers')}</a><a href="#/city/new-jersey">${t('Cities')}</a></nav>
  <a class="foot-logo" href="#/home" aria-label="${t('Tactica, home')}">${I.logol}</a></div>
  <div class="foot-b"><div class="wrap"><span>© 2023 Tactica</span><span>${t('Design demo by Natasha Paja. Not the official website. Some texts and projects are samples.')}</span><button type="button" data-do="walk">${t('Play the walkthrough')}</button></div></div></section>`

export const reel = () => `<section class="reel" aria-label="${t('Showreel')}">${img('cloth', '', 'class="cloth"')}<div class="posters"><div class="po p1">${img('poster1', t('Terranova poster with a blue dress'))}</div><div class="po p2">${img('poster2', t('Terranova poster for a jeans jacket'))}</div></div><button type="button" class="playb" data-do="reel" aria-label="${t('Play the showreel')}">${I.play}</button></section>`

export const card = (w, i = 0) => { const x = `<div class="pic" data-wipe="${i % 3}">${lazy(w.img)}<span class="see">${t('View')}</span></div><p>${t(w.title)}</p><span class="more">${t('View more')}${I.right}</span>`; return w.page ? `<a class="card" href="#/work/${w.id}">${x}</a>` : `<button type="button" class="card" data-do="peek" data-v="${w.id}">${x}</button>` }
export const chips = (list, on, cls = '') => `<div class="chips ${cls}" role="group">${list.map(c => `<button type="button" data-v="${esc(c)}" aria-pressed="${c === on}">${t(c)}</button>`).join('')}</div>`
export const workRow = (h = 'Our Work', filter = false) => `<section class="wrap sec works"><div class="head"><div><h2>${t(h)}</h2>${filter ? chips(['All', ...['Social Media', 'Branding', 'UI/UX Design', 'Video Production', 'Motion Design']], 'All') : ''}</div>${btn('See all', '/work', 'dark small')}</div><div class="grid3" data-grid>${(filter ? WORK.slice(3).concat(WORK.slice(0, 3)).slice(0, 6) : WORK.slice(0, 3)).map(card).join('')}</div></section>`

const ask = (id, cls = '') => `<form class="ask ${cls}" data-ask><label class="sr" for="${id}">${t('Enter your website')}</label><input id="${id}" name="site" placeholder="${t('Enter your website')}" autocomplete="url" required>`
export const unlock = () => `<section class="wrap"><div class="unlock" data-rise><h2><b>${t('Unlock the potential')}</b> ${t('of your brand, product, or service. With Tactica.')}<i>${I.runner}</i></h2>${ask('ask-u')}<button class="go"><span>${t('Get a proposal')}</span><i>${I.down}</i></button></form></div></section>`
export const stories = () => `<section class="wrap sec stories"><div class="st-a" data-rise><div class="st-h"><i>${I.trend}</i><h2><b data-count="247">247</b> <em>${t('success stories and counting')}</em></h2></div><p>${t('Discover how we can help your business grow')}</p>${ask('ask-s', 'side')}<button class="btn dark"><span>${t('Get a proposal')}</span></button></form></div><div class="st-b" data-wipe="1" style="--r:var(--rad)"><div class="slow">${lazy('sign', t('The Tactica sign in the office'))}</div></div></section>`
export const clients = () => `<section class="grey"><div class="wrap sec clients"><h2>${t('Our clients')}</h2><div class="belts" aria-hidden="true">${CLIENTS.map((r, i) => `<div class="belt" style="--s:${34 + i * 5}s;--d:${i % 2 ? 'reverse' : 'normal'}">${[0, 1].map(() => `<div>${r.map(([f, w, h]) => `<img src="img/${f}.webp" alt="" loading="lazy" style="--w:${w};--h:${h}">`).join('')}</div>`).join('')}</div>`).join('')}</div></div></section>`

const face = v => v.face ? img(v.face) : `<b class="mark">${v.mark}</b>`
export const voiceCard = i => { const v = VOICES[i]; return `<div class="vo-top">${v.logo ? img('lotmix', '', 'class="lot"') : ''}<h3>${v.co}</h3></div>${v.quote ? `<blockquote>“${t(v.quote)}”</blockquote>` : `<p class="say"><small>${t('Project summary, not a quote')}</small>${t(v.text)}</p>`}<div class="vo-b"><span class="who">${face(v)}<span class="pill">${v.who}</span></span>${v.href ? `<a class="more" href="#${v.href}">${t('Read the story')}${I.right}</a>` : ''}<span class="gain"><b>${v.n}</b><span>${t(v.what)}</span></span></div>` }
export const voices = () => `<section class="wrap sec voices" data-voices><h2>${t('Testimonials')}</h2><div class="vo-l" role="group" aria-label="${t('Testimonials')}">${VOICES.map((v, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}"><span class="who">${face(v)}<span class="pill">${v.who}</span></span><small>${v.co}</small></button>`).join('')}</div>${dots(3, 0, 'Testimonial')}<div class="vo-c" aria-live="polite">${voiceCard(0)}</div></section>`

export const topicCard = x => `<div class="tc-art">${img(x.art)}</div><div class="tc-t"><h3>${t(x.name)}</h3><p>${t(x.text)}</p></div><div class="tc-l"><h4>${t('Articles')}</h4>${x.list.map(a => `<a href="#${a.startsWith('6 Best') ? '/article' : '/learn/' + x.id}">${I.down}<span>${t(a)}</span></a>`).join('')}<a class="hot" href="#/learn/${x.id}">${I.down}<span>${t('Other Articles')}</span></a></div>`
const TILT = [-29, 12, -14, 11, -1, -8, 1, 19, 1]
export const pills = (on, link) => `<div class="pills" data-pills>${TOPICS.map((x, i) => `<${link ? `a href="#/learn/${x.id}"` : `button type="button" data-v="${x.id}" aria-pressed="${x.id === on}"`} class="tp tp${i}" style="--a:${TILT[i]}deg"><span>${t(x.name)}</span></${link ? 'a' : 'button'}>`).join('')}</div>`
export const hub = () => `<section class="cream"><div class="wrap sec hub" data-hub><h2>${t('Content hub')}</h2><p class="txt">${t('Elevate your knowledge of digital channels and sales through our expert digital marketing guides. Each of these guides has articles covering various topics in each marketing discipline.')}</p><div class="hub-p">${pills('link-building')}${btn('Read More', '/learn', 'line', '')}</div><div class="hub-c">${topicCard(TOPICS[1])}</div></div></section>`

export const search = (svc, label) => `<section class="orange"><div class="wrap sec hunt"><small>${t('Unlocking the Potential')}</small>${words(svc === 'ppc' ? "Your search {o_pin} for PPC management ends here. Unlock your potential {o_run} with Tactica's {o_globe} award-winning {o_dots} team." : svc === 'social' ? "Your search {o_pin} for social media services ends here. Unlock your potential {o_run} with Tactica's {o_globe} award-winning {o_dots} team." : svc === 'seo' ? "Your search {o_pin} for SEO services ends here. Unlock your SEO potential {o_run} with Tactica's {o_globe} award-winning {o_dots} SEO team." : "Your search {o_pin} for a marketing team ends here. Unlock your potential {o_run} with Tactica's {o_globe} award-winning {o_dots} experts.")}${btn('Get a proposal', '/contact', 'white', 'down')}</div></section>`

export const process = key => { const p = PROCESS[key]; return `<section class="wrap sec proc"><h2>${t(p.h)}</h2><p class="txt">${t(p.p)}</p><ol data-acc>${p.steps.map(([h, x], i) => `<li class="${i === 1 ? 'on' : ''}" data-rise="${i % 4}"><button type="button" aria-expanded="${i === 1}"><i>${i + 1}</i><span>${t(h)}</span>${I.up}</button><div class="fold"><p>${t(x)}</p></div></li>`).join('')}</ol></section>` }
export const faq = list => `<section class="cream"><div class="wrap sec faq"><h2>${t('Frequently asked questions')}</h2><p class="txt">${t('Short answers to what people ask us most. Something missing? Write to us.')}</p><ul data-acc>${list.map(([q, a], i) => `<li class="${i ? '' : 'on'}"><button type="button" aria-expanded="${!i}"><span>${t(q)}</span><em><i>${t('View answer')}</i><i>${t('Close')}</i>${I.down}</em></button><div class="fold"><p>${t(a)}</p></div></li>`).join('')}</ul></div></section>`
export const postCard = (p, i = 0) => `<a class="post" href="#${p.img === 'b1' ? '/article' : '/learn/' + p.topic}"><div class="pic" data-wipe="${i % 4}">${lazy(p.img)}</div><h3>${t(p.title)}</h3><p>${t(p.text)}</p><span class="more">${t('Read More')}${I.right}</span></a>`
export const posts = (h, cls = '') => `<section class="${cls}"><div class="wrap sec posts"><div class="head"><div><h2>${t(h)}</h2></div>${btn('Visit our Content Hub', '/learn', 'line small')}</div><div class="grid4">${POSTS.map(postCard).join('')}</div></div></section>`
export const crumbs = list => `<nav class="crumbs" aria-label="${t('You are here')}">${list.map(([h, l], i) => i < list.length - 1 ? `<a href="#${h}">${t(l)}</a> / ` : `<span aria-current="page">${t(l)}</span>`).join('')}</nav>`
export const bigHead = (a, b, lead, extra, cls = '') => `<section class="big ${cls}"><div class="wrap"><h1>${letters(t(a), 'span', 'l1')}${letters(t(b), 'span', 'l2')}</h1><div class="big-b"><p data-rise="5">${t(lead)}</p><div data-rise="6">${extra}</div></div></div></section>`
