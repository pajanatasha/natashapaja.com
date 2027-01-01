// One block per page: html, then what it does.
import { word, flower, icon } from './icons.js'
import { P, LIST, COLORS, TEAM, ORDERS, LAND, INFO } from './data.js'
import { S, t, $, $$, pic, prod, money, count, total, field, select, check, save, say, add, wish, need, D, esc, open, close, go } from './ui.js'

const cname = c => t(COLORS[c][0]), dot = (c, on) => `<i class="dot${on ? ' on' : ''}" style="--c:${COLORS[c][1]}"></i>`
const kept = (id, c) => S.wish.includes(id + '/' + c)
const heart = (id, c) => `<button class="keep" data-wish="${id}/${c}" aria-pressed="${kept(id, c)}" aria-label="${t('Keep in wishlist¦Ruaj te lista')}: ${prod(id).name}">${icon.heart}</button>`
const card = ({ p, color, wide, at }, cls = '', big = false) => {
  const im = p.colors[color], a = big ? wide || im[0] : im[0], b = big ? null : im.find(x => x !== a && !['three', 'pair'].includes(x)), href = `#/product/${p.id}/${color}`
  return `<article class="card ${cls}"><div class="ph" data-in><a href="${href}" tabindex="-1" aria-hidden="true" data-shot>${pic(a, '', { at: big ? at || '50% 30%' : '' })}${b ? pic(b).replace('<img', '<img class="alt"') : ''}</a>${heart(p.id, color)}<button class="quick" data-quick="${p.id}/${color}">${t('Quick look¦Shikim i shpejtë')}</button></div><div class="cap"><a href="${href}">${p.name}</a><b>${money(p.price)}</b></div><div class="dots">${Object.keys(p.colors).map(c => `<a href="#/product/${p.id}/${c}" aria-label="${p.name}, ${cname(c)}">${dot(c, c === color)}</a>`).join('')}</div></article>`
}
function cards(root) {
  $$('[data-wish]', root).forEach(b => b.onclick = () => { const [i, c] = b.dataset.wish.split('/'); b.setAttribute('aria-pressed', String(wish(i, c))) })
  $$('[data-quick]', root).forEach(b => b.onclick = () => { const [i, c] = b.dataset.quick.split('/'); D.quick(prod(i), c) })
}
const head = (s, sub) => `<div class="head"><h1 data-title>${t(s)}</h1>${sub ? `<p>${t(sub)}</p>` : ''}</div>`
const empty = (m) => `<div class="none"><p>${t(m)}</p><a class="btn" href="#/collection">${t('Continue shopping¦Vazhdo blerjet')}</a></div>`

/* home */
const home = () => ({
  cls: 'home', html: `<section class="hero"><div class="sky"><h1 class="vh">Vajzë</h1>${pic('hero', t('Three women in Vajzë shirts and trousers below a mountain in Brod, Kosovë¦Tri gra me këmisha dhe pantallona Vajzë nën një mal në Brod, Kosovë'), { eager: 1, at: '50% 22%' })}</div>${word}<p class="line">${t('Diasporic threads that remember home.¦Fije të diasporës që e mbajnë mend shtëpinë.')}</p><a class="u all" href="#/collection">${t('View full collection¦Shiko gjithë koleksionin')}</a></section>
<section class="quad">${[['contour-blouse', 'black'], ['tall-neck', 'black'], ['field-shirt', 'sky'], ['painted-foulard', 'crimson']].map(([i, c]) => { const p = prod(i); return `<a href="#/product/${i}/${c}" class="q" data-in data-shot>${pic(i === 'painted-foulard' ? 'foulard-2' : p.colors[c][0], p.name)}<span><b>${p.name}</b><em>${money(p.price)}</em></span></a>` }).join('')}</section>
<p class="more"><a class="u" href="#/collection">${t('View full collection¦Shiko gjithë koleksionin')}</a></p>
<section class="band" data-in><canvas aria-hidden="true"></canvas>${pic('band', t('Two women holding hands in a meadow¦Dy gra kapur për dore në një livadh'), { at: '50% 38%' })}<div><p>${t('Stories, thoughts, and inspirations from the world of Vajzë.¦Histori, mendime dhe frymëzime nga bota e Vajzë.')}</p><a class="u" href="#/about">${t('Explore inside¦Hyr brenda')}</a></div></section>`,
  run: r => import('./cloth.js').then(m => m.cloth($('.band', r))).catch(() => {})
})

/* collection */
const F = { color: new Set(), size: new Set(), mat: new Set(), sort: 0 }
const SORT = ['Our order¦Renditja jonë', 'Price, low to high¦Çmimi, nga më i ulëti', 'Price, high to low¦Çmimi, nga më i larti']
const pass = x => (!F.color.size || F.color.has(x.color)) && (!F.size.size || x.p.sizes.some(s => F.size.has(s))) && (!F.mat.size || F.mat.has(x.p.mat))
const collection = () => ({
  cls: 'coll', html: `${head('Collection¦Koleksioni', 'Made between Switzerland and Kosovë.¦Punuar mes Zvicrës dhe Kosovës.')}<div class="bar"><p class="n" role="status"></p><details class="sort"><summary>${t('Sort¦Rendit')}</summary><div>${SORT.map((s, i) => `<button data-s="${i}">${t(s)}</button>`).join('')}</div></details><button class="u" data-f>${t('Filter¦Filtro')}</button></div><div class="rows"></div>`,
  run(r) {
    const draw = () => {
      let l = LIST.filter(pass); if (F.sort) l = [...l].sort((a, b) => (F.sort === 1 ? 1 : -1) * (a.p.price - b.p.price))
      const o = []; let i = 0, k = 0; while (i < l.length) { const m = k % 4; if (m === 1 || m === 3) { o.push(`<div class="row">${card(l[i])}${l[i + 1] ? card(l[i + 1]) : ''}</div>`); i += 2 } else { o.push(card(l[i], m === 2 ? 'wide ins' : 'wide', true)); i++ } k++ }
      const on = F.color.size + F.size.size + F.mat.size
      $('.rows', r).innerHTML = l.length ? o.join('') : `<div class="none"><p>${t('Nothing matches these filters yet.¦Asgjë nuk përputhet me këto filtra.')}</p><button class="btn" data-clear>${t('Reset¦Pastro')}</button></div>`
      $('.n', r).textContent = `${l.length} ${t(l.length === 1 ? 'piece¦copë' : 'pieces¦copë')}`; $('[data-f]', r).textContent = t('Filter¦Filtro') + (on ? ` (${on})` : ''); $$('[data-s]', r).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.s === F.sort)))
      cards(r); document.dispatchEvent(new Event('drawn')); const c = $('[data-clear]', r); if (c) c.onclick = () => { clear(); draw() }
    }
    const clear = () => { F.color.clear(); F.size.clear(); F.mat.clear() }
    $$('[data-s]', r).forEach(b => b.onclick = () => { F.sort = +b.dataset.s; $('.sort', r).open = false; draw() })
    $('[data-f]', r).onclick = () => {
      const box = (g, v, l) => `<label class="opt"><input type="checkbox" name="${g}" value="${esc(v)}"${F[g].has(v) ? ' checked' : ''}><span>${l}</span></label>`
      const sizes = [...new Set(P.flatMap(p => p.sizes))].sort((a, b) => { const k = ['S', 'M', 'L', 'XS/S', 'M/L', 'XL', '34', '36', '38', '40', '42', '70x70']; return k.indexOf(a) - k.indexOf(b) }), mats = [...new Set(P.map(p => p.mat))]
      const d = open(`<h2>${t('Filter¦Filtro')}</h2><form><fieldset><legend>${t('Color¦Ngjyra')}</legend>${Object.keys(COLORS).map(c => box('color', c, dot(c) + cname(c))).join('')}</fieldset><fieldset class="tight"><legend>${t('Size¦Masa')}</legend>${sizes.map(s => box('size', s, s)).join('')}</fieldset><fieldset><legend>${t('Material¦Materiali')}</legend>${mats.map(m => box('mat', m, t(m))).join('')}</fieldset><div class="end pair"><button class="btn">${t('Apply¦Apliko')}</button><button type="button" class="btn line" data-r>${t('Reset¦Pastro')}</button></div></form>`, 'Filter¦Filtro')
      $('form', d).onsubmit = e => { e.preventDefault(); clear(); $$('input:checked', d).forEach(i => F[i.name].add(i.value)); close(); draw() }
      $('[data-r]', d).onclick = () => { clear(); close(); draw() }
    }
    clear(); draw()
  }
})

/* product */
const product = (id, c) => {
  const p = prod(id); if (!p) return lost(); const color = p.colors[c] ? c : Object.keys(p.colors)[0], im = p.colors[color]; let size = p.sizes.length === 1 ? p.sizes[0] : null
  const like = LIST.filter(x => x.p !== p && !(x.p.kind === p.kind)).sort((a, b) => im.some(i => b.p.colors[b.color].includes(i)) - im.some(i => a.p.colors[a.color].includes(i))).filter((x, i, l) => l.findIndex(y => y.p === x.p) === i).slice(0, 2)
  return {
    cls: 'prod', title: p.name, html: `<a class="back" href="#/collection" aria-label="${t('Back to the collection¦Kthehu te koleksioni')}">${icon.back}</a><div class="pd"><div class="th">${im.map((n, i) => `<button aria-label="${t('Photo¦Foto')} ${i + 1}" aria-pressed="${!i}">${pic(n, '', { eager: 1 })}</button>`).join('')}</div><div class="main" data-big>${im.map((n, i) => pic(n, i ? '' : `${p.name}, ${cname(color)}`, { eager: 1 }).replace('<img', `<img${i ? '' : ' class="on"'}`)).join('')}<i class="at" style="--n:${im.length}"></i></div>
<div class="buy"><h1>${p.name}</h1><p class="price">${money(p.price)}</p><h2>${t('Color¦Ngjyra')}</h2><div class="cols">${Object.keys(p.colors).map(k => `<a href="#/product/${id}/${k}" data-swap${k === color ? ' aria-current="true"' : ''}><small>${cname(k)}</small>${dot(k, k === color)}</a>`).join('')}</div>
<div class="szh"><h2>${t('Size¦Masa')}</h2>${p.table ? `<button class="u" data-size>${t('Size chart¦Tabela e masave')}</button>` : ''}</div><div class="sizes">${p.sizes.map(s => `<button aria-pressed="${s === size}">${s}</button>`).join('')}</div><p class="made">${t(p.made)}</p><button class="btn" data-add>${t('Add to bag¦Shto në shportë')}</button><button class="u wl" data-w aria-pressed="${kept(id, color)}">${t(kept(id, color) ? 'In your wishlist¦Te lista jote' : 'Add to wishlist¦Shto te lista')}</button>
<details open><summary>${t('Details¦Hollësi')}</summary><ul><li>${t(p.fabric)}</li><li>${t(p.care)}</li><li>${t(p.model)}</li></ul><p>${t(p.story)}</p></details><details><summary>${t('Shipping and returns¦Dërgesa dhe kthimet')}</summary><p>${t(INFO.shipping[1][0][1])}</p><p>${t(INFO.shipping[1][1][1])}</p></details><button class="u" data-share>${t('Share¦Ndaj')}</button></div></div>
<section class="like"><h2>${t('You may also like¦Mund të të pëlqejnë')}</h2>${like.map(x => card(x)).join('')}</section>`,
    run(r) {
      const b = $$('.th button', r), g = $$('.main img', r), at = $('.at', r); let k = 0
      const show = i => { k = (i + g.length) % g.length; b.forEach((x, j) => x.setAttribute('aria-pressed', String(j === k))); g.forEach((x, j) => x.classList.toggle('on', j === k)); at.style.setProperty('--k', k) }
      b.forEach((x, i) => x.onclick = () => show(i)); let sx = 0; const m = $('.main', r); m.onclick = () => { if (!m.swiped) show(k + 1); m.swiped = false }
      m.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true }); m.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 40) { m.swiped = true; setTimeout(() => m.swiped = false, 400); show(k + (d < 0 ? 1 : -1)) } })
      $$('.buy .sizes button', r).forEach(x => x.onclick = () => { size = x.textContent; $$('.buy .sizes button', r).forEach(y => y.setAttribute('aria-pressed', String(x === y))) })
      const s = $('[data-size]', r); if (s) s.onclick = () => D.size(p)
      $('[data-add]', r).onclick = e => size ? add(id, color, size, e.target) : need($('.buy .sizes', r))
      $('[data-w]', r).onclick = e => { const on = wish(id, color); e.target.setAttribute('aria-pressed', String(on)); e.target.textContent = t(on ? 'In your wishlist¦Te lista jote' : 'Add to wishlist¦Shto te lista') }
      $('[data-share]', r).onclick = async () => { try { await navigator.clipboard.writeText(location.href); say('Link copied¦Lidhja u kopjua') } catch { say('Copy the link from the address bar¦Kopjo lidhjen nga shiriti i adresës') } }
      cards(r)
    }
  }
}

/* about */
const about = () => ({
  cls: 'about', html: `<aside><h1 data-title>${t('About¦Rreth')}</h1><nav aria-label="${t('On this page¦Në këtë faqe')}">${[['us', 'Us¦Ne'], ['path', 'Our path¦Rruga jonë'], ['with', 'Collaborations¦Bashkëpunime']].map(([i, n]) => `<button data-go="${i}">${t(n)}</button>`).join('')}</nav><div class="tie" aria-hidden="true"><span>Zürich</span><svg viewBox="0 0 120 260" preserveAspectRatio="none"><path pathLength="1" d="M6 2C70 30 110 60 62 92S-14 140 40 162s86 34 40 66-60 20-74 30"/></svg><span>Prishtinë</span></div></aside><div class="tell">
<section id="us"><h2 data-title>${t('Us¦Ne')}</h2><p>${t('Vajzë is a contemporary womenswear label between Zürich and Prishtinë. As friends and founders, we share a vision rooted in connection. Vajzë began as a conversation about craft, collaboration, and the value of things made with care.¦Vajzë është një markë bashkëkohore veshjesh për gra, mes Zürich-ut dhe Prishtinës. Si shoqe dhe themeluese, na bashkon një vizion që niset nga lidhja. Vajzë filloi si një bisedë për zejen, bashkëpunimin dhe vlerën e gjërave të bëra me kujdes.')}</p><p>${t('Every piece is made in small, women-led ateliers in Kosovë, using natural fabrics sourced from across Europe. Our knitwear is crafted in one of the last family-run knitting manufacturers in Switzerland. Vajzë speaks to women who move with intention: between places, between moments, between what is and what’s next.¦Çdo copë punohet në atelie të vogla të drejtuara nga gra në Kosovë, me pëlhura natyrale nga e gjithë Evropa. Trikotazhi punohet në një nga prodhuesit e fundit familjarë në Zvicër. Vajzë u flet grave që lëvizin me qëllim: mes vendeve, mes çasteve, mes asaj që është dhe asaj që vjen.')}</p><figure data-in>${pic('pair', t('Two women on a rock with silk foulards¦Dy gra mbi një shkëmb me shami mëndafshi'))}</figure></section>
<section id="path"><h2 data-title>${t('Our path¦Rruga jonë')}</h2><div class="pw"><div><p>${t('Our work grows through exchange. Along the way, we’ve met tailors, pattern makers, and artisans whose skills and sensibilities now live within our garments.¦Puna jonë rritet nga shkëmbimi. Gjatë rrugës kemi takuar rrobaqepëse, modeliste dhe zejtare, dija dhe ndjeshmëria e të cilave jetojnë sot në veshjet tona.')}</p><p>${t('These encounters have shaped our approach: collaborative, patient, and grounded in respect for material and handcraft. Thoughtful in creation, deliberate in pace, and connected in process.¦Këto takime i dhanë formë mënyrës sonë: bashkë, me durim dhe me respekt për materialin e punën e dorës.')}</p><figure data-in>${pic('dusk', t('Two women in a field at dusk¦Dy gra në fushë në muzg'))}</figure></div><figure data-in>${pic('three', t('Three women in black standing on a carpet in a meadow¦Tri gra në të zeza mbi një qilim në livadh'), { at: '50% 50%' })}</figure></div></section>
<section id="with"><h2 data-title>${t('Collaborations¦Bashkëpunime')}</h2><p>${t('Collaboration is at the core of Vajzë. It lives through the people who bring their craft, eye, and sound into our world.¦Bashkëpunimi është në zemër të Vajzë. Ai jeton te njerëzit që sjellin zejen, syrin dhe tingullin e tyre në botën tonë.')}</p><div class="team">${TEAM.map(([n, r, i, x]) => `<article><figure data-in>${pic(i, n)}</figure><div class="cap"><b>${n}</b><span>${t(r)}</span></div><p>${t(x)}</p></article>`).join('')}</div></section></div>`,
  run(r) {
    const b = $$('[data-go]', r), s = b.map(x => $('#' + x.dataset.go, r)), line = $('.tie path', r)
    b.forEach((x, i) => x.onclick = () => scrollTo({ top: s[i].offsetTop - 110, behavior: 'smooth' }))
    const f = () => { if (!r.isConnected || !$('.tie')) return removeEventListener('scroll', f); const y = scrollY + innerHeight * .45; let k = 0; s.forEach((e, i) => { if (e.offsetTop <= y) k = i }); b.forEach((x, i) => x.setAttribute('aria-current', String(i === k))); line.style.strokeDashoffset = 1 - Math.min(1, scrollY / Math.max(1, r.offsetHeight - innerHeight)) }
    addEventListener('scroll', f, { passive: true }); f()
  }
})

/* contact */
const contact = () => ({
  cls: 'contact', html: `${head('Contact¦Kontakt')}<div class="nar"><h2>${t('Find us here.¦Na gjej këtu.')}</h2><p>${t('You can reach us by email¦Na shkruaj me email')}: <b>info@vajze.ch</b></p><h2>${t('Let’s connect.¦Të lidhemi.')}</h2><p>${t('We’d love to hear from you. As Vajzë is growing, every thought, comment, and idea helps us improve and shape a brand that truly connects. Whether it’s feedback, collaboration, or just a hello, your voice matters.¦Na pëlqen të të dëgjojmë. Ndërsa Vajzë rritet, çdo mendim, koment dhe ide na ndihmon të ndërtojmë një markë që lidh vërtet. Një mendim, një bashkëpunim ose thjesht një përshëndetje: zëri yt ka vlerë.')}</p><form novalidate class="two">${field('a', 'First name¦Emri', { half: 1 })}${field('b', 'Last name¦Mbiemri', { half: 1 })}${field('c', 'Email', { type: 'email' })}<label class="f area"><span>${t('Comment¦Komenti')}</span><textarea name="d" rows="5" required></textarea></label><label class="chk"><input type="checkbox"><span>${t('Sign up to see our new arrivals and restock.¦Regjistrohu për të rejat dhe rikthimet.')}</span></label><button class="btn half">${t('Send¦Dërgo')}</button></form></div>`,
  run(r) { $('form', r).onsubmit = e => { e.preventDefault(); if (check(e.target)) e.target.outerHTML = `<div class="ok">${flower}<h2>${t('Thank you!¦Faleminderit!')}</h2><p>${t('This is a demo, so nothing was sent.¦Kjo është demo, ndaj nuk u dërgua asgjë.')}</p></div>` } }
})

/* search */
const search = () => ({
  cls: 'search', html: `<h1 class="vh">${t('Search¦Kërko')}</h1><div class="nar"><label class="f line"><span>${t('Search¦Kërko')}</span><input type="search" autocomplete="off"></label><p class="hint">${['Foulard', 'Tall Neck', t('Merino wool¦Lesh merino'), t('Sky blue¦Blu qielli')].map(x => `<button class="u">${x}</button>`).join('')}</p><p class="n" role="status"></p></div><div class="grid"></div>`,
  run(r) {
    const i = $('input', r), low = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    const f = () => { const q = low(i.value.trim()), l = q ? LIST.filter(x => q.split(/\s+/).every(w => low([x.p.name, x.p.kind, x.p.mat, COLORS[x.color][0], x.p.made].join(' ')).includes(w))) : []; $('.n', r).textContent = !q ? '' : l.length ? `${l.length} ${t(l.length === 1 ? 'piece¦copë' : 'pieces¦copë')}` : t('No results could be found. Please try again with a different query.¦Nuk u gjet asgjë. Provo me një fjalë tjetër.'); $('.grid', r).innerHTML = l.map(x => card(x)).join(''); cards(r); document.dispatchEvent(new Event('drawn')) }
    i.oninput = f; $$('.hint button', r).forEach(b => b.onclick = () => { i.value = b.textContent; f(); i.focus() }); i.focus({ preventScroll: true })
  }
})

/* wishlist, bag */
const wishlist = () => ({
  cls: 'wish', html: head('Wishlist¦Lista ime', S.wish.length ? '' : 'Want to save the pieces you love? Click on the heart on the photo and it will be added here.¦Do t’i ruash copat që të pëlqejnë? Kliko zemrën mbi foto dhe do të shfaqen këtu.') + (S.wish.length ? `<div class="grid">${S.wish.map(k => { const [i, c] = k.split('/'); return card({ p: prod(i), color: c }) }).join('')}</div>` : empty('')),
  run(r) { cards(r); $$('[data-wish]', r).forEach(b => b.addEventListener('click', () => document.dispatchEvent(new Event('lang')))) }
})
const line = (b, i, ed) => { const p = prod(b.id); return `<li><a href="#/product/${b.id}/${b.color}" class="lp">${pic(p.colors[b.color][0], '')}${ed ? '' : `<i>${b.n}</i>`}</a><div><b>${p.name}</b><small>${t('Size¦Masa')}: ${b.size}</small><small>${t('Color¦Ngjyra')}: ${dot(b.color)} ${cname(b.color)}</small>${ed ? `<span class="qty"><button data-n="${i}:-1" aria-label="${t('One less¦Një më pak')}">−</button><output>${b.n}</output><button data-n="${i}:1" aria-label="${t('One more¦Një më shumë')}">+</button><button class="u" data-n="${i}:x">${t('Remove¦Hiq')}</button></span>` : ''}</div><em>${money(p.price * b.n)}</em></li>` }
const bag = () => ({
  cls: 'bag', html: head('Your bag¦Shporta', S.bag.length ? '' : 'Your bag is empty¦Shporta është bosh') + (S.bag.length ? `<div class="bg"><ul class="lines">${S.bag.map((b, i) => line(b, i, 1)).join('')}</ul><div class="sum"><p><span>${t('Subtotal¦Nëntotali')}</span><b>${money(total())}</b></p><small>${t('Shipping is calculated at checkout.¦Dërgesa llogaritet te pagesa.')}</small><p class="tot"><span>${t('Total¦Totali')}</span><b>${money(total())}</b></p><a class="btn" href="#/checkout">${t('Checkout¦Te pagesa')}</a><a class="u" href="#/collection">${t('Continue shopping¦Vazhdo blerjet')}</a></div></div>` : empty('')),
  run(r) { $$('[data-n]', r).forEach(b => b.onclick = () => { const [i, d] = b.dataset.n.split(':'), x = S.bag[i]; d === 'x' ? S.bag.splice(i, 1) : (x.n += +d) < 1 && S.bag.splice(i, 1); save(); document.dispatchEvent(new Event('bag')); document.dispatchEvent(new Event('lang')) }) }
})

/* checkout: the card is a drawing, it takes no numbers */
const checkout = () => !S.bag.length ? bag() : ({
  cls: 'check', html: `<h1 class="vh">${t('Checkout¦Pagesa')}</h1><div class="ck"><form novalidate class="two"><p class="mid">${t('Express checkout¦Pagesë e shpejtë')}</p><div class="xp">${['apple', 'google', 'paypal'].map((x, i) => `<button type="button" data-x aria-label="${['Apple Pay', 'Google Pay', 'PayPal'][i]}">${pic('p-' + x, '', { eager: 1 })}</button>`).join('')}</div><p class="or"><span>${t('or¦ose')}</span></p>
<h2>${t('Contact¦Kontakti')}</h2>${field('e', 'Email', { type: 'email', value: 'ana@example.com' })}<h2>${t('Delivery¦Dërgesa')}</h2>${select('l', 'Country¦Shteti', LAND, S.land)}${field('a', 'First name¦Emri', { half: 1, value: 'Ana' })}${field('b', 'Last name¦Mbiemri', { half: 1, value: 'Kola' })}${field('s', 'Address¦Adresa', { value: 'Rruga e Fijeve 7' })}${field('z', 'Postal code¦Kodi postar', { half: 1, value: '8001' })}${field('c', 'City¦Qyteti', { half: 1, value: 'Zürich' })}
<h2>${t('Payment¦Pagesa')}</h2><div class="pay"><p class="ph2"><i></i>${t('Credit card¦Kartë krediti')}<span>${pic('p-visa', 'Visa')}${pic('p-cards', 'Mastercard, American Express')}</span></p><p class="ghost">•••• •••• •••• ••••</p><div><p class="ghost">MM / YY</p><p class="ghost">•••</p></div><small>${t('Demo: no card is asked for and nothing is paid.¦Demo: nuk kërkohet kartë dhe nuk paguhet asgjë.')}</small></div><button class="btn">${t('Place the order¦Bëj porosinë')}</button></form>
<aside><h2>${t('Your pieces¦Copat e tua')}</h2><ul class="lines sm">${S.bag.map((b, i) => line(b, i)).join('')}</ul><p><span>${t('Subtotal¦Nëntotali')}</span><b>${money(total())}</b></p><p class="tot"><span>${t('Total¦Totali')}</span><b>${money(total())}</b></p></aside></div>`,
  run(r) {
    $$('[data-x]', r).forEach(b => b.onclick = () => say('In the demo, use the form below¦Në demo përdor formularin më poshtë'))
    $('form', r).onsubmit = e => { e.preventDefault(); if (!check(e.target)) return; S.orders.unshift({ nr: String(65338 + S.orders.length), date: new Date().toLocaleDateString('de-CH'), items: S.bag.flatMap(b => Array(b.n).fill([b.id, b.color, b.size])) }); S.bag = []; save(); document.dispatchEvent(new Event('bag')); go('/thanks') }
  }
})
const thanks = () => ({ cls: 'thanks', html: `<div class="ok">${flower}<h1>${t('Thank you!¦Faleminderit!')}</h1><p>${S.orders[0] ? `${t('Order¦Porosia')} ${S.orders[0].nr}. ` : ''}${t('Each piece is packed with care by our small team in Zürich. This is a demo, nothing was paid.¦Çdo copë paketohet me kujdes nga ekipi ynë i vogël në Zürich. Kjo është demo, nuk u pagua asgjë.')}</p><a class="btn" href="#/account">${t('See the order¦Shiko porosinë')}</a></div>` })

/* account */
let tab = 0
const account = () => ({
  cls: 'acc', html: `<h1 class="wel">${t('Welcome to Vajzë,¦Mirë se erdhe te Vajzë,')} <b>Ana</b></h1><div class="tabs" role="tablist"><button role="tab" aria-selected="${!tab}">${t('Order history¦Porositë')}</button><button role="tab" aria-selected="${!!tab}">${t('Account details¦Llogaria')}</button></div>` + (tab ? `<div class="det"><section><h2>${t('Personal info¦Të dhënat')}</h2><dl><dt>${t('Name¦Emri')}</dt><dd>Ana Kola</dd><dt>Email</dt><dd>ana@example.com</dd><dt>${t('Country¦Shteti')}</dt><dd>${t(LAND[S.land])}</dd></dl><button class="btn line" data-out>${t('Log out¦Dil')}</button></section><section><h2>${t('Default address¦Adresa kryesore')}</h2><p>Ana Kola<br>Rruga e Fijeve 7<br>8001 Zürich<br>${t(LAND[0])}</p>${S.addr ? `<h2>${t('Address 2¦Adresa 2')}</h2><p>${S.addr.map(x => esc(t(x))).join('<br>')}</p>` : ''}<button class="btn" data-ad>${t('Add a new address¦Shto një adresë')}</button></section></div>` : `<div class="ords">${[...S.orders, ...ORDERS].map(o => `<section><dl><dt>${t('Order¦Porosia')}</dt><dd>${o.nr}</dd><dt>${t('Date¦Data')}</dt><dd>${o.date}</dd><dt>${t('Total¦Totali')}</dt><dd>${money(o.items.reduce((a, [i]) => a + prod(i).price, 0))}</dd></dl><ul>${o.items.map(([i, c, s]) => `<li><a href="#/product/${i}/${c}">${pic(prod(i).colors[c][0], '')}<b>${prod(i).name}</b></a><small>${t('Size¦Masa')}: ${s}</small></li>`).join('')}</ul></section>`).join('')}</div>`),
  run(r) { $$('[role=tab]', r).forEach((b, i) => b.onclick = () => { tab = i; document.dispatchEvent(new Event('lang')) }); const o = $('[data-out]', r); if (o) { o.onclick = () => { S.user = false; tab = 0; save(); go('/home') }; $('[data-ad]', r).onclick = D.address } }
})

/* the first page the brand opened with */
const soon = () => ({
  cls: 'soon', html: `${pic('soon', '', { eager: 1 })}${word}<div class="sl"><p>${t('Diasporic threads that remember home.¦Fije të diasporës që e mbajnë mend shtëpinë.')}</p><h1>${t('Coming soon¦Së shpejti')}</h1></div><form novalidate><label class="f"><span>${t('Email address¦Adresa e email-it')}</span><input type="email" required autocomplete="off"></label><button class="btn">${t('Get notified¦Më njofto')}</button></form><a href="#/home" class="fl" aria-label="Vajzë">${flower}</a>`,
  run(r) { $('form', r).onsubmit = e => { e.preventDefault(); if (check(e.target)) e.target.outerHTML = `<div class="sr"><b>${t('Thank you!¦Faleminderit!')}</b><p>${t('The new collection will whisper to you first.¦Koleksioni i ri do të të pëshpëritë ty i pari.')}</p></div>` } }
})
const info = k => { const x = INFO[k] || INFO.demo; return { cls: 'info', html: head(x[0]) + `<div class="nar">${x[1].map(([h, p]) => `<h2>${t(h)}</h2><p>${t(p)}</p>`).join('')}</div>` } }
const lost = () => ({ cls: 'info', html: head('Lost thread¦Fije e humbur') + empty('This page does not exist.¦Kjo faqe nuk ekziston.') })

export const ROUTES = { home, collection, product, about, contact, search, wishlist, bag, checkout, thanks, account, soon, info, lost }
