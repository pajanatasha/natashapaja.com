import { I } from './icons.js'
import { S, save } from './store.js'
import { t } from './i18n.js'
import { letters, play, refresh, calm, wait } from './motion.js'
import * as D from './data.js'
import * as X from './parts.js'
import { form, field, go, toast } from './ui.js'

const { btn, img, lazy, words, esc } = X
const pressed = (box, b) => box.querySelectorAll('[aria-pressed]').forEach(x => x.setAttribute('aria-pressed', x === b))
const swap = (el, html, from = '0,18px') => { el.innerHTML = html; if (!calm) play(el, [{ opacity: 0, transform: `translate(${from})` }, { opacity: 1, transform: 'none' }], { duration: 480 }); refresh(el) }

// ---- behaviour of the shared blocks, wired on every page
function shared(v) {
  const off = []
  v.querySelectorAll('[data-acc]').forEach(a => a.addEventListener('click', e => { const b = e.target.closest('li > button'), li = b?.parentElement; if (!li) return; const on = !li.classList.contains('on'); a.querySelectorAll('li').forEach(x => { x.classList.toggle('on', x === li && on); x.querySelector('button').setAttribute('aria-expanded', x === li && on) }) }))
  v.querySelectorAll('.works .chips').forEach(c => c.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; pressed(c, b); filter(v.querySelector('[data-grid]'), b.dataset.v, 6) }))
  const vo = v.querySelector('[data-voices]')
  if (vo) {
    let i = 0, hold = false
    const show = n => { i = n; vo.querySelectorAll('.vo-l button').forEach((b, j) => b.setAttribute('aria-pressed', j === n)); vo.querySelectorAll('.dots button').forEach((b, j) => j === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); swap(vo.querySelector('.vo-c'), X.voiceCard(n), '24px,0') }
    vo.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { hold = true; show(+b.dataset.i) } })
    const id = setInterval(() => { const b = vo.getBoundingClientRect(); if (!calm && !hold && !vo.matches(':hover,:focus-within') && b.top < innerHeight * .7 && b.bottom > 200) show((i + 1) % D.VOICES.length) }, 6500)
    off.push(() => clearInterval(id))
  }
  const hub = v.querySelector('[data-hub]')
  hub?.addEventListener('click', e => { const b = e.target.closest('.tp'); if (!b) return; pressed(hub, b); hub.querySelector('.hub-p > .btn').href = '#/learn/' + b.dataset.v; const c = hub.querySelector('.hub-c'); swap(c, X.topicCard(D.TOPICS.find(x => x.id === b.dataset.v))) })
  return () => off.forEach(f => f())
}
function filter(grid, cat, max = 99) {
  const list = D.WORK.filter(w => cat === 'All' || w.cat === cat).slice(0, max)
  const put = () => { grid.innerHTML = (list.length ? list : D.WORK.slice(0, 3)).map(X.card).join(''); if (!calm) [...grid.children].forEach((c, i) => play(c, [{ opacity: 0, transform: 'translateY(26px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: i * 55 })) }
  if (calm) return put()
  grid.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150 }); setTimeout(put, 140)
}

// ---- home
const PROOF = {
  '50+ Experts': () => words(X.STAGE, 'mid') + btn('Meet our People', '/about?at=people', 'small'),
  'Worldwide Presence': () => `<p class="places"><span>${t('We are present in')}</span> ${['United States', 'Kosovo', 'Switzerland'].map(x => `<b>${t(x)}</b>`).join('')} <span>${t('and other international hotspots.')}</span></p>`,
  'Over 200 Clients': () => `<ul class="fields">${['Finance / Fintech', 'Energy & Telecommunications', 'Home & Renovation', 'Retail / Consumer', 'Services / Consulting', 'Healthcare'].map((x, i) => `<li data-rise="${i}">${t(x)}</li>`).join('')}</ul>`,
}
const tiles = () => `<section class="wrap sec tiles"><div class="tl-h"><h2>${t('Make your Business More Powerful With Our Services')} ${btn('View more', '/services', 'small')}</h2><p class="txt">${t('We design your unique growth strategy based on your unique needs. We utilize a combination of various tools and techniques of digital growth marketing in order to achieve the desired results.')}</p></div>${D.SERVICES.map((s, i) => `<a class="tile ${s.color} tl${i}" href="#/services/${s.id}" data-rise="${i % 3}"><i>${I[s.icon]}</i><h3>${t(s.name)}</h3><p>${t(s.short)}</p></a>`).join('')}</section>`
const home = {
  html: () => `<section class="hero wrap"><h1>${letters(t('Grow visibly'), 'span', 'l1')}<i class="scrib" data-scribble>${I.scribble}</i>${letters(t('with Tactica'), 'span', 'l2')}</h1><div class="hero-b"><p data-rise="5">${t('We are an innovative marketing powerhouse that specializes in growing your business and brand')}</p><div data-rise="6">${btn("Let's talk growth", '/contact', 'huge', '')}</div></div></section>
  ${X.reel()}${X.workRow('Our Work', true)}
  <section class="cream"><div class="wrap sec grow"><h2>${t('Your growth starts here.')}</h2><p class="txt">${t("Tactica helps large corporations, unicorn startups, and ambitious entrepreneurs successfully build a strong brand presence in search, social media, and web, ultimately focusing on lead generation and growth. We don't use cookie-cutter strategies. Each solution is tailored to the client's specific goals, challenges, and target audience.")}</p>${X.chips(Object.keys(PROOF), '50+ Experts', 'lg')}<div class="proof">${PROOF['50+ Experts']()}</div></div></section>
  <div class="gap"></div>${X.unlock()}${tiles()}${X.stories()}${X.clients()}${X.voices()}${X.hub()}`,
  mount(v) {
    // the brush line sits under the first word, in any language and at any width
    const h = v.querySelector('h1'), w = h.querySelector('.w'), line = h.querySelector('.scrib'), fit = () => { const a = w.getBoundingClientRect(), b = h.getBoundingClientRect(); line.style.cssText = `left:${a.left - b.left}px;width:${a.width * 1.02}px;top:${a.bottom - b.top - a.height * .16}px` }
    const ro = new ResizeObserver(fit); ro.observe(w); ro.observe(h)
    const c = v.querySelector('.grow .chips'), p = v.querySelector('.proof'); c.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; pressed(c, b); swap(p, PROOF[b.dataset.v]()) })
    return () => ro.disconnect()
  },
}

// ---- services
const svcSide = s => `<h2 class="light">${t(s.head)} ${t(s.tail)}</h2><p class="txt">${t(s.lead)}</p><div class="tags">${s.tags.map((x, i) => `<a class="pill" data-rise="${i}" href="#/services/${s.id}">${t(x)}</a>`).join('')}</div><i class="sv-ic ${s.color}">${I[s.icon]}</i>${btn('View more', '/services/' + s.id, 'small')}`
const services = {
  html: () => `<section class="wrap sv-h"><h1 class="mix" aria-label="${t('Unlock your growth potential with Tactica')}">${[[['Unlock', 'Social Media', 'social-media'], ['your', 'SEO', 'seo']], [['growth', 'Web Design', 'web-design'], ['potential', 'Content Writing', 'content-writing']], [['with', 'Graphic Design', 'design-branding'], ['Tactica', 'Link Building', 'link-building']]].map((l, i) => `<span class="ln" data-rise="${i * 2}">${l.map(([w, p, h]) => `<span>${t(w)}</span><a class="pill" href="#/services/${h}">${t(p)}</a>`).join('')}</span>`).join('')}</h1></section>
  <section class="orange"><div class="wrap band"><p data-rise>${t('Your search for a digital marketing partner ends here.')} <b>${t("You're our partner")}</b> ${btn("Let's talk", '/contact', 'white')}</p></div></section>
  <section class="grey"><div class="wrap sec picker"><div class="pk-l" role="group" aria-label="${t('Services')}">${D.SERVICES.map((s, i) => `<button type="button" data-v="${s.id}" aria-pressed="${s.id === 'seo'}" data-rise="${i}">${I.right}<span>${t(s.name)}</span></button>`).join('')}</div><div class="pk-r" aria-live="polite">${svcSide(D.SERVICES[0])}</div></div></section>
  <section class="wrap sec why"><div class="why-l"><h2>${t('Why Choose Tactica as Your Digital Marketing Partner')}</h2><p class="txt">${t('Let your business harness the power of digital marketing. Tactica ensures your website appears high up in the search results and connects you with your target audience.')}</p></div><ol>${[['We work hard and smart', "We don't choose whether to work hard or smart, we put in work that is hard AND smart. That's the Tactica way."], ['We put customers first', 'Our team at Tactica knows exactly how it feels to be a business owner who handles multiple responsibilities at the same time.'], ['We are transparent', 'You see what we do, what it costs and what it brings. No hidden steps and no surprises.'], ['We have a team of experts', "You might feel overwhelmed with a dozen marketing strategies and campaigns to juggle. You don't need to handle them all on your own: our agency puts its most experienced team to your service."]].map(([h, p], i) => `<li data-rise="${i}"><i>${i + 1}</i><h3>${t(h)}</h3><p>${t(p)}</p></li>`).join('')}</ol></section>
  ${X.workRow()}${X.voices()}`,
  mount(v) { const l = v.querySelector('.pk-l'), r = v.querySelector('.pk-r'); l.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; pressed(l, b); swap(r, svcSide(D.SERVICES.find(s => s.id === b.dataset.v)), '26px,0'); if (innerWidth < 900) r.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }) }) },
}

// ---- one service
const tabBody = x => `<h3>${t(x.name)}</h3><p class="txt">${t(x.text)}</p>${x.img ? `<div class="pic" data-wipe style="--r:var(--rad)"><div class="slow">${img(x.img)}</div></div>` : ''}${x.list ? `<dl class="facts">${x.list.map(([h, p], i) => `<div data-rise="${i}"><dt>${t(h)}</dt><dd>${t(p)}</dd></div>`).join('')}</dl>` : ''}${x.tags ? `<div class="hash" data-pills>${x.tags.map((h, i) => `<span style="--a:${[-6, 4, -3, 7, -8, 3][i]}deg">${h}</span>`).join('')}</div>` : ''}`
const inside = (h, p, list) => `<section class="wrap sec inside" data-tabs><h2>${h} <i class="h-ic">${I.i_seo}</i></h2><p class="txt">${p}</p><div class="in-l" role="group">${list.map((x, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}"><span>${t(x.name)}</span>${I.right}</button>`).join('')}</div><div class="in-r" aria-live="polite">${tabBody(list[0])}</div></section>`
const tabs = (v, list) => { const b = v.querySelector('[data-tabs]'); b?.addEventListener('click', e => { const x = e.target.closest('.in-l button'); if (!x) return; pressed(b, x); swap(b.querySelector('.in-r'), tabBody(list[x.dataset.i])); if (innerWidth < 900) b.querySelector('.in-r').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }) }) }
const SUB = {
  'Social media marketing': 'Our social media marketing team plans, publishes and measures campaigns on the channels where your customers already are.', 'Video animation': 'Short films and moving graphics that stop the thumb and explain an idea in seconds.', 'Social media SEO': 'Profiles, captions and tags written so people can find you inside each app.', 'Brand management': 'We operate as a branch of your customer service, driving brand loyalty by engaging your customers.', 'Social media copywriting': 'Captions with a clear voice, written for people and checked by an editor.',
  'UI/UX Design': 'Improved user engagement through intuitive and user-friendly design.', 'Conversion Rate Optimization (CRO)': 'We test texts, buttons and forms, and keep the version that brings more customers.', 'Mobile Responsiveness': 'Every page is designed for the phone too, and checked on real devices.', 'Landing pages': 'One page, one message, one button. Made for campaigns that need an answer quickly.', 'WordPress development': 'A website your own team can edit without calling a developer.',
}
const PICS = ['menu-serv', 'desk', 'meeting', 'studio', 'article']
const tabList = s => s.id === 'seo' ? D.SEO_TABS : s.tags.map((n, i) => ({ name: n, text: SUB[n] || s.lead, img: PICS[(i + D.SERVICES.indexOf(s)) % 5] }))
const CURVE = [[90, 330], [210, 318], [450, 306], [690, 212], [935, 164], [1175, 152], [1290, 132]]
const chart = () => `<div class="chart"><p>${t("Our clients experience 5 to 10x return on investment from their SEO work with us. Don't just take our word for it, read their success stories!")}</p><div class="ch-k"><span class="pill"><i></i>${t('Organic Traffic')}</span><span class="pill"><u></u>${t('Tactica starts here')}</span></div>
  <svg viewBox="0 0 1380 370" data-draw role="img" aria-label="${t('Organic traffic rises after the work with Tactica starts')}">${[210, 690, 935, 1175].map(x => `<path d="M${x} 60V360" class="dash"/>`).join('')}<path d="M450 90V360" class="mark"/><path class="area" d="M${CURVE.map(p => p.join(' ')).join('L')}V360H90Z"/><path class="line" pathLength="1" d="M${CURVE.map(p => p.join(' ')).join('L')}"/>${CURVE.slice(1, 6).map(([x, y]) => `<circle data-pop cx="${x}" cy="${y}" r="7"/>`).join('')}<g data-pop><rect x="345" y="40" width="210" height="54" rx="27"/><text x="450" y="75" text-anchor="middle">${t('After')} ↘ Tactica</text></g></svg>
  <dl><div class="p"><dd data-count="570" data-lead="+" data-tail="%">+570%</dd><dt>${t('Return on Investment')}</dt></div><div><dd data-count="1800457">1,800,457</dd><dt>${t('Monthly Organic Traffic')}</dt></div><div><dd data-count="387000">387,000</dd><dt>${t('Ranking Keywords')}</dt></div></dl></div>`
const DIFF = [['Clear reports in plain language', 1, 0], ['Own writers in the house', 1, 0], ['Strategy made only for you', 1, 0], ['One contact person', 1, 1], ['A plan before the first invoice', 1, 0]]
const PROVE = {
  'Our Promise': chart,
  'Our Presence': () => PROOF['Worldwide Presence']() + PROOF['Over 200 Clients'](),
  'Our Difference': () => `<table class="diff"><thead><tr><td></td><th>Tactica</th><th>${t('Many other agencies')}</th></tr></thead><tbody>${DIFF.map(([l, a, b], i) => `<tr data-rise="${i}"><th>${t(l)}</th>${[a, b].map(x => `<td>${x ? `<i class="yes">${I.check}</i><span class="sr">${t('Yes')}</span>` : `<i>–</i><span class="sr">${t('Not always')}</span>`}</td>`).join('')}</tr>`).join('')}</tbody></table>`,
}
const crew = () => `<section class="wrap sec crew"><div><h2>${t('Meet Our SEO Team')}</h2><p class="txt">${t("Tactica's professional SEO team is made up of experienced team members with a passion for all things digital. Our team offers a free, 30-minute consultation to discuss your business goals. No matter how ambitious your objectives may be, we will tell you what it takes to bring your website to new heights.")}</p></div>${[D.TEAM[0], D.TEAM[6]].map(([p, n, r], i) => `<figure><div class="pic" data-wipe="${i}">${lazy(p, n)}</div><figcaption><b>${n}</b>${t(r)}</figcaption></figure>`).join('')}<div class="join" data-rise="2"><small>${t('Join the team')}</small><h3>${t('Want to be part of our team?')}</h3><p>${t('Learn more about our vacancies and opportunities.')}</p>${btn('View more', '/careers', 'small')}</div></section>`
const more = id => `<section class="wrap sec more-s"><h2>${t('Explore more Tactica Services')} ${btn('View more', '/services', 'small')}</h2><div class="bars">${D.SERVICES.filter(s => s.id !== id).map((s, i) => `<a class="${s.color}" href="#/services/${s.id}" data-rise="${i % 4}"><i>${I[s.icon]}</i>${t(s.name)}</a>`).join('')}</div></section>`
const kind = id => id === 'seo' || id === 'link-building' ? 'seo' : id === 'google-ads' ? 'ppc' : id === 'social-media' ? 'social' : 'any'
const service = {
  ok: id => D.SERVICES.some(s => s.id === id), look: () => 'dark',
  html: id => { const s = D.SERVICES.find(x => x.id === id), seo = id === 'seo'
    return X.bigHead(s.head, s.tail, s.lead, btn(s.cta, '/contact', 'huge', 'down'), 'dark') + X.reel() + X.workRow(seo ? 'Our SEO Work' : 'Our Work')
    + (seo ? `<section class="cream"><div class="wrap sec grow"><h2>${t('Finally, an SEO agency that delivers results')}</h2><p class="txt">${t('Unparalleled results backed by dozens of case studies.')}</p>${X.chips(Object.keys(PROVE), 'Our Promise', 'lg')}<div class="proof">${chart()}</div></div></section>` : '')
    + inside(seo ? t('What do our SEO Services Include?') : `${t(s.name)}: ${t('what is included?')}`, t('Discover how our services can assist you, whether you need to fill some of the gaps in your current work or get a full service.'), tabList(s))
    + X.search(kind(id)) + X.process(kind(id) === 'seo' && seo ? 'seo' : id === 'google-ads' ? 'ppc' : 'any') + X.stories() + X.voices() + X.clients() + '<div class="gap"></div>' + X.unlock() + (seo ? crew() : '') + more(id) + (seo ? X.faq(D.FAQ) + X.posts('SEO Content hub') : '') },
  mount(v, id) {
    tabs(v, tabList(D.SERVICES.find(x => x.id === id)))
    const c = v.querySelector('.grow .chips'), p = v.querySelector('.proof'); c?.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; pressed(c, b); swap(p, PROVE[b.dataset.v]()) })
  },
}
const city = {
  ok: id => id in D.CITIES, look: () => 'dark',
  html: id => { const c = D.CITIES[id], s = D.SERVICES.find(x => x.id === c.svc)
    return X.bigHead(c.head, c.tail, s.lead, btn(c.cta, '/contact', 'huge', 'down'), 'dark') + X.reel()
    + `<nav class="wrap cities" aria-label="${t('Cities')}">${Object.entries(D.CITIES).map(([k, x]) => `<a class="pill" href="#/city/${k}" ${k === id ? 'aria-current="page"' : ''}>${t(x.name)}</a>`).join('')}</nav>`
    + X.workRow('Our Work') + inside(t(c.services), t('Everything you need, from a team that knows your market.'), tabList(s)) + X.search(kind(c.svc)) + X.process(c.process || 'seo') + X.stories() + X.voices()
    + `<section class="dark"><div class="wrap sec nat"><h2>${t(c.nat)}</h2><p>${t(c.natText)}</p>${D.NATIONAL.map(([i, h, p], n) => `<div data-rise="${n}"><i>${I[i]}</i><h3>${t(h)}</h3><p>${t(p)}</p></div>`).join('')}</div></section>`
    + `<section class="wrap sec hyb"><h2>${t('Our Hybrid SEO & PPC Strategy')}</h2><div class="grid4">${D.HYBRID.map(([h, p], n) => `<div class="hy" data-rise="${n}"><i>${I.hy}</i><h3>${t(h)}</h3><p>${t(p)}</p></div>`).join('')}</div></section>` + X.unlock() + '<div class="gap"></div>' + X.faq(D.FAQ.slice(0, 5)) },
  mount(v, id) { tabs(v, tabList(D.SERVICES.find(x => x.id === D.CITIES[id].svc))) },
}

// ---- work
const work = {
  html: () => `<section class="wrap wk-h"><h1>${letters(t('Our Work'))}</h1>${X.chips(D.CATS, 'All')}</section>
  <section class="wrap lead-w"><div class="pic" data-wipe>${img('chain')}</div><div data-rise="3"><h2 class="light">${t('How Tactica built Probleme.me, the most frequented online health platform in Kosovo')}</h2>${btn('Talk about your project', '/contact', 'line small')}</div></section>
  <section class="wrap wk-g"><div class="grid3" data-grid>${D.WORK.map(X.card).join('')}</div></section>`,
  mount(v) { const c = v.querySelector('.chips'); c.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; pressed(c, b); v.querySelector('.lead-w').hidden = b.dataset.v !== 'All'; filter(v.querySelector('[data-grid]'), b.dataset.v) }) },
}
const rich = l => l.map(p => Array.isArray(p) ? `<ul>${p.map(x => `<li>${t(x)}</li>`).join('')}</ul>` : `<p>${t(p)}</p>`).join('')
const story = {
  ok: id => id in D.CASES, look: id => D.CASES[id].look,
  html: id => { const c = D.CASES[id], ids = Object.keys(D.CASES), nx = ids[(ids.indexOf(id) + 1) % ids.length]
    const row = (h, b, x = '') => `<div class="cs-r"><h2 class="pill" data-rise>${t(h)}${I.down}</h2><div data-rise="1">${rich(b)}${x}</div></div>`
    return `<section class="cs-h ${c.look}"><div class="wrap">${X.crumbs([['/home', 'Home'], ['/work', 'Our Work'], ['', c.crumb]])}<h1>${letters(t(c.title))}</h1><div class="cs-i" data-rise="4"><p>${t(c.lead)}</p><dl><div><dt>${t('Client')}</dt><dd>${c.client}</dd></div><div><dt>${t('Service')}</dt><dd>${t(c.service)}</dd></div><div><dt>${t('Time')}</dt><dd>${c.time}</dd></div></dl>${c.logo ? img(c.logo, c.client, 'class="cs-logo"') : ''}</div></div></section>
    <section class="cs-p ${c.look}"><div class="cs-n">${c.stats.map(([n, s, l]) => `<div><b data-count="${n}" data-tail="${s}">${n}${s}</b><span>${t(l)}</span></div>`).join('')}</div>${c.laptop ? `<div class="lap"><div class="lap-s">${img(c.hero)}</div><i></i></div>` : `<div class="pic"><div class="slow">${img(c.hero)}</div></div>`}</section>
    <div class="gap s"></div>${X.unlock()}<section class="wrap sec cs-t">${row('Goal', c.goal)}${row('Challenge', c.challenge)}${row('Strategy', c.strategy)}</section>${c.wide ? `<div class="wide" data-wipe><div class="slow">${lazy(c.wide)}</div></div>` : ''}${X.search(id === 'paracelsus' ? 'social' : id === 'abbn' ? 'seo' : 'any')}
    <section class="${c.shots ? 'grey' : ''}"><div class="wrap sec cs-t">${row('Results', c.results, `<div class="tags">${c.tags.map(x => `<span class="pill">${t(x)}</span>`).join('')}</div>`)}${c.shots ? `<div class="shots">${c.shots.map((s, i) => `<div class="pic" data-wipe="${i}" style="--r:18px">${lazy(s)}</div>`).join('')}</div>` : ''}</div></section>${c.end ? `<div class="wide" data-wipe><div class="slow">${lazy(c.end)}</div></div>` : ''}
    <a class="next" href="#/work/${nx}"><div class="wrap"><small>${t('Next project')}</small><span>${t(D.CASES[nx].title)}</span>${I.right}</div></a>` },
}

// ---- learn
const learn = {
  look: () => 'grey',
  html: () => `<section class="grey lr-h"><div class="wrap"><h1>${letters(t('Content hub'))}</h1><p class="txt" data-rise="4">${t('Elevate your knowledge of digital channels and sales through our expert digital marketing guides. Each of these guides has articles covering various topics in each marketing discipline.')}</p>${X.pills('', true)}</div></section>
  <section class="lr-l">${D.TOPICS.slice().sort((a, b) => ['link-building', 'content-marketing', 'on-page-seo', 'ppc', 'digital-marketing-career', 'social-media-marketing', 'career', 'graphic-design', 'ui-ux-design'].indexOf(a.id) - ['link-building', 'content-marketing', 'on-page-seo', 'ppc', 'digital-marketing-career', 'social-media-marketing', 'career', 'graphic-design', 'ui-ux-design'].indexOf(b.id)).map(x => `<article class="topic ${x.bg}" data-rise>${X.topicCard(x)}</article>`).join('')}</section>${X.posts('Latest articles', 'cream')}`,
}
const topic = {
  ok: id => D.TOPICS.some(x => x.id === id),
  html: id => { const x = D.TOPICS.find(y => y.id === id), own = D.POSTS.filter(p => p.topic === id), rest = D.POSTS.filter(p => p.topic !== id)
    return `<section class="tp-h ${x.bg}"><div class="wrap">${X.crumbs([['/home', 'Home'], ['/learn', 'Learn'], ['', x.name]])}<div><h1>${letters(t(x.name))}</h1><p data-rise="3">${t(x.text)}</p></div><div class="tp-a bob">${img(x.art)}</div></div></section>
    <section class="wrap sec tp-l"><h2>${t('Articles')}</h2><ul>${x.list.map((a, i) => { const real = a.startsWith('6 Best'); return `<li data-rise="${i}">${real ? `<a href="#/article">` : `<button type="button" data-soon>`}<i>${i + 1}</i><span>${t(a)}</span>${real ? I.right : `<small>${t('Coming soon')}</small>`}${real ? '</a>' : '</button>'}</li>` }).join('')}</ul></section>
    <section class="cream"><div class="wrap sec posts"><h2>${t('Read next')}</h2><div class="grid4">${[...own, ...rest].map(X.postCard).join('')}</div></div></section>` },
  mount(v) { v.addEventListener('click', e => { if (e.target.closest('[data-soon]')) toast(t('This article is only a title in the design. "6 Best Cold Email Software" can be read in full.')) }) },
}
const ART = [
  ['best', 'Best Cold Email Software for 2023', "<p>With the number of email users increasing each year, it's natural for businesses to use email to reach out to prospective customers.</p><p>Cold emailing is an effective link-building tool, and the right software can assist you in streamlining the process and increasing your success rate. Here are some of the best cold email software for 2023.</p>"],
  ['what', 'What Exactly Is Cold Emailing?', "<p>Cold emailing is the practice of sending an unsolicited email to a recipient with no prior contact. Companies typically use it to contact people who might be interested in their products or services.</p><p>Companies that do it correctly target specific audiences who are genuinely interested in what they have to offer. The key to cold emailing is to target the right people and provide genuine value in your email content.</p>"],
  ['choose', 'How Do You Choose the Ideal Cold Email Software?', "<p>All of the options above are more efficient than sending your cold emails manually through Gmail or Outlook. Here are some questions you can ask to decide which cold email outreach tool is best for your business.</p><ul><li>How many emails can you send per day with the software?</li><li>What kind of email tracking is provided? Is advanced analytics available?</li><li>Are follow-up emails sent automatically?</li><li>Are you able to send personalized email campaigns?</li><li>With which email service providers does the software work?</li><li>Can you make your own email templates?</li><li>What does the basic plan include? And what makes an upgraded pricing plan necessary?</li></ul>"],
  ['spam', 'What Is the Difference Between a Cold Email and Spam?', "<p>Spamming occurs when a company or individual decides to bombard an audience with irrelevant and unwanted content. A cold email is written for one person, says who you are and why you write, and lets the reader unsubscribe at any time.</p>"],
  ['measure', 'How to Measure Your Cold Email Success?', "<p>Look at three numbers: how many people open the email, how many reply, and how many of those replies become a meeting. If few people open it, change the subject line. If few people reply, change the text.</p>"],
  ['end', 'Conclusion', "<p>Good software saves time, but it does not write a good offer for you. Start with a short list of the right people, send a short and honest message, and improve it every week.</p>"],
]
const pc = (a, b) => `<div class="pc"><div><span class="pill peach">Pros</span><ul>${a.map(x => `<li>${x}</li>`).join('')}</ul></div><div><span class="pill sky">Cons</span><ul>${b.map(x => `<li>${x}</li>`).join('')}</ul></div></div>`
const article = {
  html: () => `<div class="read" aria-hidden="true"><i></i></div><section class="wrap ar-h">${X.crumbs([['/home', 'Home'], ['/learn', 'Learn'], ['/learn/on-page-seo', 'SEO'], ['', 'Article']])}<h1 lang="en">${letters('6 Best Cold Email Software for 2023')}</h1></section><div class="ar-p"><div class="wrap"><div class="pic" data-wipe><div class="slow">${img('article')}</div></div></div></div>
  <div class="wrap ar"><article lang="en"><p class="intro">With the number of email users increasing each year, it's natural for businesses to use email to reach out to prospective customers.</p><div class="by">${img('author')}<div><b>Blerina Xhigoli Kelmendi</b><small>Head of SEO Outreach &amp; Quality Assurance</small></div></div>
  <nav class="toc" aria-label="Table of content"><h2>Table of Content</h2><div>${ART.map(([k, h]) => `<button type="button" data-to="${k}">${h}${I.up}</button>`).join('')}</div></nav>
  ${ART.map(([k, h, b]) => `<section id="a-${k}"><h2>${h}</h2>${b}</section>${k === 'best' ? D.TOOLS.map(([n, p, a, c], i) => `<section class="tool"><h3><i>${i + 1}</i><span class="pill">${n}</span></h3>${p.map(x => `<p>${x}</p>`).join('')}${pc(a, c)}</section>`).join('') : ''}`).join('')}</article>
  <aside>${S.lang === 'sq' ? `<p class="note">${t('This article is only in English.')}</p>` : ''}<button type="button" class="ar-s" data-do="search"><span>${t('Search')}</span>${I.find}</button><h3>${t('More Content Hub')}</h3>${D.TOPICS.map(x => `<a class="pill" href="#/learn/${x.id}">${t(x.name)}</a>`).join('')}${btn('All guides', '/learn', '', '')}</aside></div>${X.posts('Other SEO Articles', 'cream')}`,
  mount(v) {
    v.querySelector('.toc').addEventListener('click', e => { const b = e.target.closest('[data-to]'); if (b) { const s = v.querySelector('#a-' + b.dataset.to); scrollTo({ top: s.getBoundingClientRect().top + scrollY - 110, behavior: calm ? 'auto' : 'smooth' }) } })
    const a = v.querySelector('article'), bar = v.querySelector('.read i'), f = () => { const b = a.getBoundingClientRect(); bar.style.transform = `scaleX(${Math.min(1, Math.max(0, (90 - b.top) / (b.height - innerHeight * .6)))})` }
    f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f)
  },
}

// ---- about
const about = {
  html: () => `<section class="wrap ab-h"><small data-rise>${t('About Tactica')}</small>${words('Whatever {f1} stage your {f3} business is at, the {f9} Tactica experts will {f8} meet you {f4} there, to help {f10} your business {f6} of {f7} any size. {f2}', 'mid', 'h1')}<div class="pic team" data-wipe style="--r:var(--rad)"><div class="slow">${img('team', t('The Tactica team in front of a green wall'))}</div></div></section>
  <section class="wrap sec two-t"><h2>${t('One team, two continents')}</h2><p class="txt">${t('Tactica started with one idea: good companies should be easy to find. What began as a small SEO team is now an agency with writers, designers, developers and strategists.')}</p><p class="txt">${t('We work from Prishtina and New Jersey, with clients in many countries. Every project gets people from more than one field, because search, design and content only grow together.')}</p></section>
  <section class="wrap miss"><div class="mi-a" data-rise><i>${I.grin}</i><h2>${t('Our Mission')}</h2><p>${t('Founded in the year 2018 with a keen focus on Search Engine Optimization, Tactica embarked on its journey as a pioneering force in the digital landscape. Since then it has grown into a comprehensive, all-encompassing digital marketing agency.')}</p><p>${t('Our beginning in SEO was only the first step. Today, we stand proudly as a multifaceted team, equipped with skills that span the entire spectrum of digital marketing.')}</p><p>${t('Digital marketers, developers, designers, and writers work here side by side. No project is too intricate, no challenge too big. We undertake every task with the determination to surpass expectations.')}</p></div>
  <div class="mi-b" data-rise="1"><i>${I.mega}${I.megaphone}</i><h2>${t('Work Philosophy')}</h2><p>${t('We strive to provide a tailored digital growth solution that meets the specific needs of each client.')}</p></div><div class="mi-c pic" data-wipe="2" style="--r:var(--rad)"><div class="slow">${lazy('studio', t('Three colleagues at their desks'))}</div></div>
  <div class="mi-d"><h3>${t('Get updated with everything on our team')}</h3><span class="fol"><i>${I.follow}</i><b>${t('Follow us!')}</b></span><div>${X.socialPills()}</div></div></section>
  <section class="orange"><div class="wrap sec focus"><div><h2>${t('We keep the focus on driving results.')}</h2><p>${t('Every idea has to answer one question: does it help the client grow? See what that looks like in real projects, or read what clients say.')}</p><p>${btn('Our Portfolio', '/work', 'white', '')}${btn('Client Testimonials', '/services?at=voices', 'ghost', '')}</p></div><div class="orbs" aria-hidden="true"><div data-drift="-46">${lazy('house-c')}</div><div data-drift="60">${lazy('ship-c')}</div></div></div></section>
  <section class="wrap sec prom"><div><h2>${t('Our Promise')}</h2><p class="txt">${t('Client Growth Is Always Our Priority')}</p><ul class="txt">${['Generate qualified sales leads', 'Build a strong brand presence online', 'Establish authority in their respective markets', 'Upgrade marketing and business development processes'].map(x => `<li>${t(x)}</li>`).join('')}</ul></div><ol data-acc>${D.PROMISE.map(([h, p], i) => `<li class="${i === 2 ? 'on' : ''}"><button type="button" aria-expanded="${i === 2}"><i>${i + 1}</i><span>${t(h)}</span>${I.right}</button><div class="fold"><p>${t(p)}</p></div></li>`).join('')}</ol></section>
  <section class="wrap" id="values"><div class="vals"><div><h2>${t('Our Values')}</h2><p class="txt">${t('We are driven by our values, which are an incredibly important part of how we operate. We stand by four key pillars to success.')}</p>${btn('Join us', '/careers', 'small')}</div><div class="va-r"><div class="va-p" data-pills role="group" aria-label="${t('Our Values')}">${D.VALUES.map(([n], i) => `<button type="button" class="tp" data-i="${i}" aria-pressed="${!i}" style="--a:${[12, -7, 9, 7][i]}deg"><span>${t(n)}</span></button>`).join('')}</div><div class="va-b" aria-live="polite"></div></div></div></section>
  <section class="wrap sec ppl" id="people"><h2>${t('Great work starts with a great team to work with')}</h2><p class="txt">${t("With as much care as you put in to build your team, we've brought together only the best in their field to join us in ours. We're proud to present you with experts who not only know what they are doing, but are always looking for ways to improve and advance.")}</p><div class="grid4">${D.TEAM.map(([p, n, r], i) => `<figure class="man"><div class="pic" data-wipe="${i % 4}">${lazy(p, t(n))}</div><figcaption><b>${t(n)}</b><span>${t(r)}</span></figcaption></figure>`).join('')}</div></section>
  <section class="orange"><div class="wrap sec come">${words("Come {j1} join our {j3} team {leaf1} {flower} & let's {j4} get {star} {j5} tactical! {j2}", 'xl', 'h2')}${btn('See job vacancies', '/careers', 'white', '')}</div></section>
  <section class="sec frames"><div class="wrap"><h2>${t('Tactica people frames')}</h2><p class="txt">${t("Let's explore more funny moments from our team, visit our insta page")}</p><button type="button" class="btn small" data-do="social" data-v="Instagram"><span>Tactica people</span><i class="ring">${I.s_ig}</i></button></div><div class="fan" tabindex="0" role="group" aria-label="${t('Photos of the team')}">${['m1', 'm2', 'm3', 'm4', 'm6'].map((m, i) => `<div style="--i:${i}">${lazy(m)}</div>`).join('')}</div></section>${X.hub()}`,
  mount(v) {
    const b = v.querySelector('.va-b'), show = i => { const [n, x, p] = D.VALUES[i]; swap(b, `<h3>${t(n)}</h3><p class="txt">${t(x)}</p><div class="pic" style="--r:var(--rad)"><div class="slow">${img(p)}</div></div>`) }
    show(0); v.querySelector('.va-p').addEventListener('click', e => { const x = e.target.closest('button'); if (x) { pressed(x.parentElement, x); show(+x.dataset.i) } })
  },
}

// ---- careers
const careers = {
  html: () => `<section class="wrap jb-h"><h1>${letters(t('Job Openings'))}</h1><div data-rise="4"><p class="txt">${t("Would you like to help shape the future of digital marketing? Our leading agency is always looking for new team members who share our passion and commitment. If you think you have what it takes, don't hesitate to get in touch. We would love to hear from you!")}</p><button type="button" class="btn line" data-perks><span>${t('See benefits of working at Tactica')}</span></button></div></section>
  <section class="wrap jb-l"><ul data-acc>${D.JOBS.map((j, i) => `<li class="${i ? '' : 'on'}" data-rise="${i % 5}"><button type="button" aria-expanded="${!i}"><span>${t(j.name)}</span>${I.right}</button><a class="btn line small" href="#/careers/${j.id}" aria-label="${t('Apply here')}: ${t(j.name)}"><span>${t('Apply here')}</span></a><div class="fold"><p>${t(j.text)}</p></div></li>`).join('')}</ul></section>
  <section class="dark" id="perks"><div class="wrap sec perks"><h2>${t('Perks and Benefits of Working at Tactica')}</h2><div class="grid3">${D.PERKS.map(([i, h, p], n) => `<div class="perk" data-rise="${n % 3}"><i>${I[i]}</i><h3>${t(h)}</h3><p>${t(p)}</p></div>`).join('')}</div></div></section>`,
  mount(v) { v.querySelector('[data-perks]').onclick = () => v.querySelector('#perks').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }) },
}
const DUTY = ['Plan your own work together with the team lead', 'Work with writers, designers and developers on the same project', 'Follow the results and suggest what to do better', 'Share what you learn with the rest of the team']
const FIT = ['You have done similar work before, or you can show a project of your own', 'You write and speak English well', 'You like to finish what you start', 'You ask when something is not clear']
const job = {
  ok: id => D.JOBS.some(j => j.id === id),
  html: id => { const j = D.JOBS.find(x => x.id === id), done = S.sent.some(s => s.job === id)
    return `<section class="wrap jd"><a class="back" href="#/careers">${I.right}${t('All jobs')}</a><small data-rise>${t('Open position at Tactica')}</small><h1>${letters(t(j.name))}</h1><p class="sch" data-rise="2">${t('Work schedule:')} <span class="pill">${t(j.name.includes('Intern') ? 'Internship' : 'Full time')}</span><span class="pill">${t('Remote job')}</span></p><p class="big-t" data-rise="3">${t(j.text)}</p><p>${done ? `<span class="pill ok">${I.check}${t('You applied for this job')}</span>` : `<button type="button" class="btn" data-do="apply" data-v="${id}"><span>${t('Apply for job')}</span>${I.down}</button>`}</p><div class="pic" data-wipe style="--r:var(--rad)"><div class="slow">${img('meeting', t('The team in a meeting'))}</div></div>
    <h2>${t('What will your duties be?')}</h2><ul>${DUTY.map(x => `<li>${t(x)}</li>`).join('')}</ul><h2>${t('What makes you the perfect candidate?')}</h2><ul>${FIT.map(x => `<li>${t(x)}</li>`).join('')}</ul><h2>${t('What will you get in return?')}</h2><ul>${D.PERKS.map(([, h, p]) => `<li><b>${t(h)}.</b> ${t(p)}</li>`).join('')}</ul></section>` },
}

// ---- contact
const WANT = ['Graphic Design', 'Link Building', 'On-Page SEO', 'Content Marketing', 'Social media marketing', 'PPC', 'UI/UX Design', 'Career', 'Other']
const PLACES = [['pristina', 'Prishtina, Kosovo', 'Perandori Justiniani Str, Prishtinë 10000', '+383 49 665 677', 'Perandori Justiniani, Prishtina'], ['nj', 'New Jersey, USA', '655 Amboy Ave, Woodbridge, NJ 07095', '+1 201 942 0242', '655 Amboy Ave, Woodbridge, NJ 07095'], ['zurich', 'Zurich, Switzerland']]
const contact = {
  look: () => 'cream',
  html: () => `<section class="cream"><div class="wrap ct"><div class="ct-l"><small data-rise>${t('Contact us')}</small><h1>${letters(t("Let's talk"))}<i class="smile">${I.smile}</i></h1><p class="txt" data-rise="4">${t('Tell us where you are and where you want to be. A real person reads every message and answers within one working day.')}</p></div>
  <form class="ct-f" data-rise="2">${field('name', 'Your name', { req: true, auto: 'name' })}${field('email', 'Your e-mail', { type: 'email', req: true, auto: 'email' })}${field('phone', 'Your phone number', { type: 'tel', auto: 'tel' })}${field('site', 'Your company URL', { value: S.site, auto: 'url' })}<fieldset><legend>${t("I'm interested in...")}</legend>${WANT.map(x => `<label class="pick"><input type="checkbox" name="want" value="${esc(x)}"><span>${t(x)}</span></label>`).join('')}</fieldset>${field('about', 'Tell us about your project', { area: true, req: true })}<div class="field agree"><label><input type="checkbox" name="ok" required><i>${I.check}</i><span>${t('I accept the privacy policy')}</span></label><em class="err" role="alert"></em></div><button class="go black"><span>${t('Submit')}</span><i>${I.down}</i></button><p class="fine">${t('This is a demo. Nothing is sent, the text stays in your browser.')}</p></form></div></section>
  <section class="wrap sec find-us"><span class="pill">${t('Find us here')}</span><h2>${t('Get in touch with us for more information')}</h2><p class="txt">${t('Come by for a coffee, or call us first.')}</p><div class="grid3">${PLACES.map(([p, n, a, tel, q], i) => `<div class="place"><div class="pic" data-wipe="${i}"><div class="slow">${lazy(p, t(n))}</div></div><h3>${t(n)}</h3><p>${a ? `${a}<br>info@seotactica.com / ${tel}` : t('Coming soon')}</p>${q ? `<a class="btn dark small" target="_blank" rel="noopener noreferrer" href="https://www.openstreetmap.org/search?query=${encodeURIComponent(q)}"><span>${t('View Location')}</span></a>` : ''}</div>`).join('')}</div></section>`,
  mount(v) { form(v.querySelector('form'), d => { S.site = ''; S.sent.push({ form: 'contact', at: Date.now() }); S.first = d.name.trim().split(' ')[0]; save(); go('/thanks') }) },
}
const art = async (v, f) => { const b = v.querySelector('.pg-a'); try { b.innerHTML = (await (await fetch('img/' + f)).text()).replace('<svg ', '<svg aria-hidden="true" ') } catch { b.innerHTML = img(f) } return b.querySelector('svg') }
const thanks = {
  look: () => 'orange', bare: true,
  html: () => `<section class="orange pg"><div class="pg-a"></div><h1>${t('Thank you for contacting us!')}</h1><p>${S.first ? esc(S.first) + ', ' + t('in the real site your message would now be with the team. In this demo it stays in your browser.') : t('In the real site your message would now be with the team. In this demo it stays in your browser.')}</p>${btn('Go back to homepage', '/home', 'dark huge', '')}</section>`,
  async mount(v) { const s = await art(v, 'thanks.svg'); if (!s || calm) return; const g = [...s.querySelectorAll(':scope > g > g')]
    // parts of the drawing: 0 pencil, 1 plant, 2 ground, 3 bulb rays, 4 star, 5 bulb, 6 plane, 7 path, 8 blocks, 9 star, 10 the person
    const set = (i, cls) => { if (g[i]) { g[i].removeAttribute('mask'); g[i].classList.add(cls) } }; set(6, 'fly'); set(4, 'twinkle'); set(9, 'twinkle'); set(3, 'flash'); set(5, 'glow'); set(10, 'rock'); set(0, 'rock'); set(1, 'sway') },
}
const lost = {
  look: () => 'cream', bare: true,
  html: () => `<section class="cream pg"><div class="pg-a lost"></div><h1>${t("404. That's an error")}</h1><p>${t('This page has jumped without a parachute. The rest of the site is safe.')}</p>${btn('Go back to homepage', '/home', 'dark huge', '')}</section>`,
  async mount(v) { const s = await art(v, 'error.svg'); if (!s || calm) return; const p = [...s.querySelectorAll(':scope > g > path')], N = 'http://www.w3.org/2000/svg'
    const wrap = (test, cls) => { const g = document.createElementNS(N, 'g'); g.setAttribute('class', cls); const list = p.filter(test); list[0]?.before(g); list.forEach(x => g.append(x)) }
    const at = new Map(p.map(x => [x, x.getBBox()])); wrap(x => at.get(x).y + at.get(x).height < 140 && at.get(x).x < 262, 'plane'); wrap(x => at.get(x).y > 125 && at.get(x).y + at.get(x).height < 225, 'winds'); wrap(x => at.get(x).y >= 225 || at.get(x).y + at.get(x).height >= 225, 'fall') },
}

export const ROUTES = { '/home': home, '/services': services, '/services/:p': service, '/city/:p': city, '/work': work, '/work/:p': story, '/learn': learn, '/learn/:p': topic, '/article': article, '/about': about, '/careers': careers, '/careers/:p': job, '/contact': contact, '/thanks': thanks, '/404': lost }
export { shared }
