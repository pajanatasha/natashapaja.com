import { I } from './icons.js'
import { S, save, note, reset } from './store.js'
import { DAYS, PHOTOS, MODELS, DEALERS, COUNTRIES, ROOMS, PACKS, FOOD, LORENZO } from './data.js'
import { t } from './i18n.js'
import { title, streaks, calm, wait } from './motion.js'
import { giroMap, ROUTE_TONE } from './map.js'
import { esc, day, date, img, fullName, cover, frame, field, picks, btn } from './parts.js'
import { form, toast, modal, go, redraw, lightbox } from './ui.js'

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
const strong = p => p.length >= 8 && /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p)
const RULE = 'At least 8 characters, with a capital letter and a number'

/* ---------- before signing in ---------- */
const signIn = {
  dark: true, full: true, html: () => `<section class="hero sign">
    <div class="scene s1 on">${cover('hero-red', 1.5, { x: 40, y: 62 })}<div class="tint teal"></div></div>
    <div class="scene s2">${cover('hero-night', 1.778, { x: 40 })}<canvas class="streaks"></canvas><div class="tint night"></div></div>
    <div class="words">${title(t('Welcome').toUpperCase())}
      <h2 data-r="4">${t('To the 60th anniversary of Automobili Lamborghini.')}</h2>
      <p data-r="5">${t('An Italian story, a world myth, a universal symbol of vision, design and power.')}</p>
      <a class="more" data-r="6" href="#/rides">${t('View more')}${I.arrow}</a></div>
    <form class="panel" data-r="3" novalidate><h2>${t('Sign in')}</h2>
      ${field('user', 'Username', { value: S.me.user, auto: 'username' })}
      ${field('pass', 'Password', { type: 'password', value: S.me.pass, auto: 'current-password', note: 'Your password was sent to your e-mail' })}
      ${btn('Sign in', '', 'gold wide')}
      <a class="quiet" href="#/recover">${t('Forgot password?')}</a><a class="quiet" href="#/register">${t('First time here? Register')}</a></form>
    <div class="flip" role="group" aria-label="${t('Background')}"><button data-s="0" aria-pressed="true" aria-label="1"></button><button data-s="1" aria-pressed="false" aria-label="2"></button></div>
  </section>`,
  mount(r) {
    const hero = $('.hero', r), scenes = $$('.scene', r), dots = $$('.flip button', r); let n = 0, stop = () => {}
    const show = i => { n = i; scenes.forEach((s, k) => s.classList.toggle('on', k === i)); dots.forEach((d, k) => d.setAttribute('aria-pressed', k === i)); hero.classList.toggle('pale', i === 1); stop(); stop = i === 1 ? streaks($('.streaks', r)) : () => {} }
    let id = calm ? 0 : setInterval(() => { if (!document.hidden && !r.contains(document.activeElement?.closest('form'))) show(1 - n) }, 7500)
    dots.forEach((d, i) => d.onclick = () => { clearInterval(id); show(i) })
    form($('form', r), v => {
      if (v.user.trim().toLowerCase() !== S.me.user.toLowerCase()) return { user: 'We do not know this username' }
      if (v.pass !== S.me.pass) return { pass: 'This password is not right' }
      if (S.me.temp) return go('/new-password')
      S.in = true; save(); go(S.me.status === 'selected' && !S.invited ? '/selected' : S.me.status === 'applied' ? '/thank-you' : '/home')
    })
    return () => { clearInterval(id); stop() }
  },
}

const small = (head, body, back = '/sign-in') => `<section class="slab"><a class="close" href="#${back}" aria-label="${t('Close')}">${I.x}</a><div class="slab-in"><h1 data-r="0">${t(head)}</h1>${body}</div></section>`
const recover = {
  bare: true, html: () => small('Recover your password', `<form novalidate data-r="1">${field('email', 'E-mail', { type: 'email', auto: 'email', value: S.me.email })}${btn('Next', '', 'grey wide')}<a class="quiet" href="#/sign-in">${t('Back to sign in')}</a></form>`),
  mount: r => form($('form', r), v => {
    if (v.email.trim().toLowerCase() !== S.me.email.toLowerCase()) return { email: 'We do not know this e-mail' }
    S.me.temp = true; save()
    $('.slab-in', r).innerHTML = `<h1>${t('Check your e-mail')}</h1><p class="lead">${t('We sent a temporary password to')} <b>${esc(v.email)}</b>.</p>${btn('Open the e-mail', '/temporary', 'grey wide')}<p class="fine">${t('In this demo no e-mail is sent. The button takes you to the next step.')}</p>`
    $('.slab-in a', r).focus()
  }),
}
const temporary = { bare: true, html: () => small('Change password', `<p class="lead" data-r="1">${t('Your password was temporary. Choose a new one.')}</p><div data-r="2">${btn('Next', '/new-password', 'grey wide')}</div>`) }
const newPassword = {
  bare: true, html: () => small('Change password', `<form novalidate data-r="1"><div class="two">${field('a', 'New password', { type: 'password', auto: 'new-password' })}${field('b', 'Repeat password', { type: 'password', auto: 'new-password' })}</div><p class="fine left">${t(RULE)}</p><div class="meter" aria-hidden="true"><i></i></div>${btn('Change password', '', 'grey wide')}</form>`),
  mount(r) {
    $('#f-a', r).oninput = e => { const p = e.target.value; $('.meter i', r).style.scale = `${[p.length >= 8, /[a-z]/.test(p) && /[A-Z]/.test(p), /\d/.test(p)].filter(Boolean).length / 3} 1` }
    form($('form', r), v => {
      if (!strong(v.a)) return { a: RULE }
      if (v.a !== v.b) return { b: 'The two passwords are different' }
      S.me.pass = v.a; S.me.temp = false; save(); toast(t('Your password is changed')); go('/sign-in')
    })
  },
}

const SECTIONS = ['Personal information', 'Companion', 'Vehicle', 'Event information', 'Terms and conditions']
const register = {
  bare: true, html: () => {
    const d = S.draft, g = (k, l, o = {}) => field(k, l, { value: d[k], ...o })
    const person = (p, need) => `<div class="two">${g(p + 'title', 'Title', { list: ['Mr', 'Ms', 'Mx'], req: need })}${g(p + 'first', 'First name', { auto: p ? '' : 'given-name', req: need })}${g(p + 'last', 'Last name', { auto: p ? '' : 'family-name', req: need })}${picks(p + 'gender', ['Male', 'Female', 'Other'], d[p + 'gender'], { legend: 'Gender' })}${g(p + 'phone', 'Mobile phone', { type: 'tel', auto: p ? '' : 'tel', req: need })}${g(p + 'email', 'E-mail', { type: 'email', auto: p ? '' : 'email', req: need })}`
    const agree = (k, x) => `<label class="pick agree"><input type="checkbox" name="${k}" value="yes" required ${d[k] ? 'checked' : ''}><i></i><span>${x}</span><em class="err" role="alert"></em></label>`
    return `<section class="slab long"><a class="close" href="#/sign-in" aria-label="${t('Close')}">${I.x}</a>
    <ol class="steps" aria-hidden="true">${SECTIONS.map((s, i) => `<li data-i="${i}"><i></i><span>${t(s)}</span></li>`).join('')}</ol>
    <form class="slab-in" novalidate><h1 data-r="0">${t('Register')}</h1><p class="lead" data-r="1">${t('Your answers are kept on this device until you send them.')} <button type="button" class="link" data-fill>${t('Fill with sample answers')}</button></p>
    <section data-sec="0" data-r="2"><h2>${t(SECTIONS[0])}</h2>${person('', true)}${g('city', 'City', { auto: 'address-level2' })}${g('country', 'Country', { list: COUNTRIES })}</div>${picks('alone', ['Yes', 'No'], d.alone, { legend: 'Will you travel alone?', show: true, cls: 'row' })}</section>
    <section data-sec="1" class="fold"><div><h2>${t(SECTIONS[1])}</h2>${person('c_', true)}</div></div></section>
    <section data-sec="2"><h2>${t(SECTIONS[2])}</h2>${g('model', 'Lamborghini model', { list: MODELS })}${g('vin', 'VIN')}${g('plate', 'Plate')}<div class="two">${g('dealer', 'Your Lamborghini dealer', { list: DEALERS })}</div><p class="fine left">${t('All participating cars must first be inspected by an authorised Lamborghini service point.')}</p></section>
    <section data-sec="3"><h2>${t(SECTIONS[3])}</h2><h3>${t('Hotels')} <small>/ ${t('Room preference')}</small></h3>${picks('room', ROOMS, d.room, { legend: 'Room preference', cls: 'col' })}
      <h3>${t('Food allergies and intolerances')}</h3>${picks('food', FOOD, d.food, { type: 'checkbox', legend: 'Driver', show: true, cls: 'row' })}<div class="fold comp"><div>${picks('c_food', FOOD, d.c_food, { type: 'checkbox', legend: 'Companion', show: true, cls: 'row' })}</div></div>
      <h3>${t('Available packages')}</h3>${picks('pack', PACKS, d.pack, { legend: 'Available packages', cls: 'col' })}<p class="fine left">${t('The price of the package is confirmed with the selection, plus VAT.')}</p></section>
    <section data-sec="4"><h2>${t(SECTIONS[4])}</h2>${agree('ok1', t('The application is subject to approval by Automobili Lamborghini and the organisation. The registration is confirmed only when the deposit is paid and the proof of payment is sent.'))}
      <h3>${t('Cancellation policy')}</h3>${agree('ok2', t('All changes and cancellations must be communicated in writing.'))}
      <h3>${t('Covid-19 policy')}</h3>${agree('ok3', t('Guests follow the health rules in force in Italy on the days of the event.'))}
      <h3>${t('Payment fees')}</h3><p class="fine left">${t('The fee is paid by bank transfer. You will find the bank details in your profile once you are selected.')}</p></section>
    ${btn('Register', '', 'grey wide')}</form></section>`
  },
  mount(r) {
    const f = $('form', r), steps = $$('.steps li', r)
    const read = () => { const o = {}; for (const [k, v] of new FormData(f)) ['food', 'c_food'].includes(k) ? (o[k] ??= []).push(v) : o[k] = v; return o }
    const fold = () => { const solo = f.alone.value === 'Yes'; $$('.fold', r).forEach(x => { x.classList.toggle('shut', solo); $$('input,select', x).forEach(i => i.disabled = solo) }) }
    const mark = () => $$('[data-sec]', r).forEach((s, i) => {
      const need = $$('[required]', s).filter(x => !x.disabled), off = i === 1 && f.alone.value === 'Yes'
      steps[i].classList.toggle('done', off || (need.length > 0 && need.every(x => x.type === 'checkbox' ? x.checked : x.value)) && (i !== 3) || (i === 3 && !!f.room.value && !!f.pack.value)); steps[i].classList.toggle('off', off)
    })
    f.addEventListener('input', () => { S.draft = read(); save(); fold(); mark() })
    $('[data-fill]', r).onclick = () => {
      const s = { ...LORENZO, ok1: 'yes', ok2: 'yes', ok3: 'yes' }
      for (const e of f.elements) { if (!e.name || s[e.name] == null) continue; if (e.type === 'radio' || e.type === 'checkbox') e.checked = [].concat(s[e.name]).includes(e.value); else e.value = s[e.name] }
      f.dispatchEvent(new Event('input')); toast(t('Sample answers are in'))
    }
    fold(); mark()
    const eye = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) steps.forEach((s, i) => s.classList.toggle('here', i === +e.target.dataset.sec)) }), { rootMargin: '-40% 0px -50% 0px' })
    $$('[data-sec]', r).forEach(s => eye.observe(s))
    form(f, (_, missing) => {
      const v = read(), bad = {}
      if (!v.gender) bad.gender = 'Choose one'
      if (!v.alone) bad.alone = 'Choose one'
      if (v.alone === 'No' && !v.c_gender) bad.c_gender = 'Choose one'
      if (!v.room) bad.room = 'Choose one'
      if (!v.pack) bad.pack = 'Choose one'
      if (missing || Object.keys(bad).length) return bad
      const user = (v.first + '.' + v.last).toLowerCase().normalize('NFD').replace(/[^a-z.]/g, '') || 'guest'
      S.me = { ...LORENZO, ...v, food: v.food || [], c_food: v.c_food || [], user, pass: LORENZO.pass, status: 'applied', inspected: false, notes: [] }
      note({ t: 'Application received', b: 'Thank you. You will be notified if you are selected.', go: '/profile/profile' })
      S.draft = {}; S.in = true; S.invited = false; save(); go('/thank-you')
    })
    return () => eye.disconnect()
  },
}

/* ---------- one-photo screens ---------- */
const thanks = {
  auth: true, full: true, dark: true, html: () => `<section class="hero thanks">${cover('thanks', .8, { x: 50, y: 36, inner: '<span class="lamp a"></span><span class="lamp b"></span>' })}<div class="tint deep"></div>
    <div class="mid">${title(t('Thank you!').toUpperCase(), { look: 'line' })}<h2 data-r="6">${t("You'll be notified if you're selected")}</h2><div data-r="8" class="soon">${S.me.status === 'applied' ? `<span class="pulse"></span>${t('The selection is under way')}` : ''}</div></div></section>`,
  mount(r) {
    if (S.me.status !== 'applied') return
    const id = setTimeout(() => {
      S.me.status = 'selected'; note({ t: 'You have been selected', b: 'Your Lamborghini is one of the 150. The next step is the payment of the deposit.', go: '/profile/payment' })
      $('.soon', r).innerHTML = btn('You have news', '/selected', 'gold'); toast(t('You have been selected'), '/selected')
    }, 5200)
    return () => clearTimeout(id)
  },
}
const selected = {
  auth: true, full: true, dark: true, html: () => `<section class="hero selected">${cover('selected-bg', 1.614, { x: 0, inner: frame('selected-place', 'dim', 'left:6.900%;top:39.500%;width:36.500%;height:56%;--ix:6%;--iy:7.800%') })}
    <div class="side">${title(t('Congrats, selected').toUpperCase(), { look: 'line' })}<h2 data-r="6">${t('Please proceed to the payment')}</h2><a class="round" data-r="8" href="#/profile/payment" aria-label="${t('Go to the payment')}">${I.play}</a></div></section>`,
  mount() { S.invited = true; save() },
}
const home = {
  auth: true, dark: true, html: () => `<section class="hero home">${cover('home-bg', .749, { x: 50, y: 40 })}<div class="tint home-t"></div>
    <div class="words">${title(t('60 Anniversary Giro').toUpperCase())}<h2 data-r="4"><a href="#/destinations">${t('Rides and themes')}</a></h2>
    <p data-r="5">${t('All this has come into reality thanks to Lamborghini owners and drivers, and that is the reason we want you to celebrate. You are celebrating with us in the best way we all know: roaring and enjoying life. You will spend 5 days together, through the authentic heart of Italian heritage, exploring astonishing routes, historical sites and the unpredictable sparks of culture and beauty. All on board of the 150 Lambos selected to be here.')}</p>
    <div data-r="6">${btn('See the five days', '/destinations', 'pale')}</div></div>
    ${frame('home-place', 'home-f')}</section>
  <section class="strip" data-seen><header><h2 class="big" data-r="0">${t('Five days, five characters')}</h2><p data-r="1">${t('Drag to look ahead')}${I.arrow}</p></header>
    <div class="reel" tabindex="0" aria-label="${t('The five days')}">${DAYS.map((d, i) => `<a class="card" href="#/day/${d.n}" data-r="${i}" draggable="false">${img(d.bg, '', `loading="lazy" draggable="false" style="object-position:${['15% 20%', '78% 50%', '40% 50%', '55% 50%', '65% 50%'][i]}"`)}<span class="n">${t('Day')} ${d.n}</span><b>${t(d.name)}</b><small>${t(d.route)}</small></a>`).join('')}</div></section>
  <section class="band" data-seen><div class="mapbox"></div><div class="b-t"><h2 class="big" data-r="0">${t('Where are we now?')}</h2><p data-r="1">${t('Follow the group live, from the Colosseum to Piazza Maggiore.')}</p><div data-r="2">${btn('Trip status', '/trip', 'dark')}</div></div></section>`,
  mount(r) {
    const reel = $('.reel', r); let x = null, moved = 0
    reel.onpointerdown = e => { if (e.pointerType === 'mouse') { x = e.clientX; moved = 0 } }
    const mv = e => { if (x == null) return; const d = e.clientX - x; moved += Math.abs(d); if (moved > 6) reel.classList.add('drag'); reel.scrollLeft -= d; x = e.clientX }
    const up = () => { x = null; setTimeout(() => reel.classList.remove('drag'), 30) }
    addEventListener('pointermove', mv); addEventListener('pointerup', up)
    reel.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); moved = 0 } }, true)
    const m = giroMap($('.band .mapbox', r)); m.all(true); m.tour()
    return () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); m.end() }
  },
}

/* ---------- the days ---------- */
const list = pub => ({
  auth: !pub, html: () => `<section class="top-pic ${pub ? 'teal' : ''}">${pub ? cover('hero-red', 1.5, { y: 96 }) : cover('dest-bg', .656, { y: 74 })}<div class="words">${pub ? '' : title(t('Destinations').toUpperCase(), { look: 'line', tag: 'p', cls: 'half' })}${title(`${t('60 Anniversary Giro')} – ${t('Rides and themes')}`.toUpperCase(), { cls: 'half' })}</div></section>
  <section class="rows">${DAYS.map((d, i) => `<article class="row" data-r="${i + 2}" style="--tone:${d.tone}"><a class="row-a" href="#/day/${d.n}" aria-expanded="false"><span class="n">${t('Day')} ${d.n}</span><h2>${t(d.name)}${d.tail ? ` <span>– <i>${t(d.tail)}</i></span>` : ''}</h2><span class="btn"><span>${t('View more')}</span></span>${I.arrow}<div class="peek">${img(d.place, '', 'loading="lazy"')}</div></a>
    <div class="fold shut"><div>${img(d.place, fullName(d), 'loading="lazy"')}<h3>${t(d.head)}</h3><p>${t(d.line)}</p><ul>${d.stops.map(s => `<li>${t(s.what)}</li>`).join('')}</ul>${btn('View more', '/day/' + d.n, 'dark')}</div></div></article>`).join('')}</section>${pub ? `<div class="rows-end">${btn('Sign in', '/sign-in', 'dark')}</div>` : ''}`,
  mount(r) {
    $$('.row-a', r).forEach(a => {
      a.onclick = e => { if (!matchMedia('(max-width:860px)').matches) return; e.preventDefault(); const f = a.nextElementSibling, open = f.classList.contains('shut'); $$('.fold', r).forEach(x => x.classList.add('shut')); $$('.row-a', r).forEach(x => x.setAttribute('aria-expanded', false)); f.classList.toggle('shut', !open); a.setAttribute('aria-expanded', open) }
      a.onpointermove = e => { const p = $('.peek', a), b = a.getBoundingClientRect(); p.style.setProperty('--mx', e.clientX - b.left + 'px'); p.style.setProperty('--my', e.clientY - b.top + 'px') }
    })
  },
})

const PLACE = {
  1: cover('day1-bg', 1.612, { x: 100, y: 40, inner: frame('day1-place', '', 'left:54.050%;top:50.900%;width:41.900%;height:43.400%;--ix:5.400%;--iy:6.900%') }) + frame('day1-place', 'm-frame'),
  2: cover('day2-bg', 1.614, { x: 0, y: 70, inner: frame('day2-place', 'sun', 'left:5.850%;top:49.900%;width:33%;height:48.900%;--ix:5.900%;--iy:6.500%') }) + frame('day2-place', 'm-frame sun'),
  3: cover('day3-bg', 1.6, { y: 60 }) + '<div class="tint dusk"></div>' + frame('day3-place', 'd3'),
  4: cover('day4-bg', 1.778, { x: 78, y: 55 }) + '<div class="tint sea"></div>' + frame('day4-place', 'd4'),
  5: '<div class="mirror">' + cover('hero-red-m', 1.5, { x: 72, y: 60 }) + '</div><div class="tint green"></div>' + frame('day5-place', 'd5'),
}
const dayPage = {
  dark: true, full: true, ok: p => !!day(p), html: p => {
    const d = day(p), n = d.n
    return `<section class="hero day d${n}" style="--tone:${d.tone}">${PLACE[n]}<span class="day-n" data-r="1">${t('Day')} ${n}</span>
    <div class="words">${title((t(d.name) + (d.tail ? ' ' + t(d.tail) : '')).toUpperCase(), { look: d.look })}<h2 data-r="4">${t(d.head)}</h2><p data-r="5">${t(d.line)}</p><ul>${d.stops.map((s, i) => `<li data-r="${6 + i}">${t(s.what)}</li>`).join('')}</ul></div>
    <div class="map-b" data-r="9">${btn('View map', `/day/${n}/map`, 'line')}</div>
    <nav class="turn" aria-label="${t('The five days')}" data-r="8"><a ${n > 1 ? `href="#/day/${n - 1}"` : 'aria-disabled="true"'} aria-label="${t('Previous day')}">${I.left}</a>${DAYS.map(x => `<a class="dot" href="#/day/${x.n}" ${x.n === n ? 'aria-current="page"' : ''} aria-label="${t('Day')} ${x.n}"></a>`).join('')}<a ${n < 5 ? `href="#/day/${n + 1}"` : 'aria-disabled="true"'} aria-label="${t('Next day')}">${I.right}</a></nav></section>`
  },
  mount(r, p) {
    const n = +p, key = e => { if (e.target.closest?.('input,select,.modal')) return; if (e.key === 'ArrowRight' && n < 5) go('/day/' + (n + 1)); if (e.key === 'ArrowLeft' && n > 1) go('/day/' + (n - 1)) }
    let x = 0, y = 0; const s = e => { x = e.touches[0].clientX; y = e.touches[0].clientY }, f = e => { const d = e.changedTouches[0].clientX - x; if (Math.abs(d) > 70 && Math.abs(d) > 2 * Math.abs(e.changedTouches[0].clientY - y)) { const m = n + (d < 0 ? 1 : -1); if (m > 0 && m < 6) go('/day/' + m) } }
    addEventListener('keydown', key); r.addEventListener('touchstart', s, { passive: true }); r.addEventListener('touchend', f)
    return () => { removeEventListener('keydown', key); r.removeEventListener('touchstart', s); r.removeEventListener('touchend', f) }
  },
}

const dayMap = {
  ok: p => !!day(p), html: p => {
    const d = day(p)
    return `<section class="top-pic">${cover('dest-bg', .656, { y: 74 })}<div class="words plain"><p class="day-o" data-r="0">${t('Day')} ${d.n}</p><h1 data-r="1">${fullName(d).toUpperCase()}</h1><a class="back" data-r="2" href="#/day/${d.n}">${I.left}${t('Back to the day')}</a></div></section>
    <section class="plan"><div><h2 data-r="2">${t(d.head)}</h2><p data-r="3">${t(d.line)}</p></div><ol class="stops">${d.stops.map((s, i) => `<li data-r="${3 + i}"><button data-at="${s.at}"><time>${s.time}</time><span>${t(s.what)}</span></button></li>`).join('')}</ol></section>
    <section class="mapwrap"><div class="mapbox ${d.n === 1 ? 'paper' : ''}">${d.n === 1 ? `<div class="sheet"><div class="s-in">${img('rome-map', t('Map of Rome'), 'draggable="false"')}<span class="flag" style="left:73.400%;top:97.200%"><i></i><b>${t('Colosseum')}, 19:30</b></span></div></div>` : ''}</div>
    <div class="zoom"><button data-z="in" aria-label="${t('Zoom in')}">${I.plus}</button><button data-z="out" aria-label="${t('Zoom out')}">${I.minus}</button></div></section>`
  },
  mount(r, p) {
    const n = +p, box = $('.mapbox', r)
    if (n === 1) {
      const s = $('.s-in', r); let k = 1, x = 0, y = 0, px = null
      const put = () => { k = Math.min(4, Math.max(1, k)); const w = box.clientWidth * (k - 1), h = Math.max(0, s.offsetHeight * k - box.clientHeight); x = Math.min(0, Math.max(-w, x)); y = Math.min(0, Math.max(-h, y)); s.style.transform = `translate(${x}px,${y}px) scale(${k})`; s.style.setProperty('--k', 1 / k) }
      const z = (f, cx = .734, cy = .972) => { s.classList.add('ease'); const o = k; k *= f; k = Math.min(4, Math.max(1, k)); x = box.clientWidth / 2 - cx * box.clientWidth * k; y = box.clientHeight / 2 - cy * s.offsetHeight * k; if (k === 1) { x = 0; y = -1e4 } put(); setTimeout(() => s.classList.remove('ease'), 700) }
      box.onpointerdown = e => { px = [e.clientX, e.clientY]; box.setPointerCapture(e.pointerId) }; box.onpointermove = e => { if (!px) return; x += e.clientX - px[0]; y += e.clientY - px[1]; px = [e.clientX, e.clientY]; put() }; box.onpointerup = box.onpointercancel = () => px = null
      y = -1e4; const im = $('img', s); im.complete ? put() : im.onload = () => { y = -1e4; put() }
      $$('[data-z]', r).forEach(b => b.onclick = () => z(b.dataset.z === 'in' ? 1.6 : 1 / 1.6)); $$('.stops button', r).forEach(b => b.onclick = () => z(2.4 / k))
      return
    }
    const pick = at => { $$('.stops li', r).forEach(l => l.classList.toggle('on', l.firstElementChild.dataset.at === at)); m.to(at) }
    const m = giroMap(box, { days: [n], onStop: s => pick(s.at) }); m.car(false); m.day(n, true); m.trace()
    $$('.stops button', r).forEach(b => b.onclick = () => { pick(b.dataset.at); box.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }) })
    $$('[data-z]', r).forEach(b => b.onclick = () => m.zoom(b.dataset.z === 'in' ? .65 : 1.5))
    return () => m.end()
  },
}

/* ---------- live trip ---------- */
const mins = h => { const [a, b] = h.split(':'); return +a * 60 + +b }, clock = m => `${String(m / 60 | 0).padStart(2, '0')}:${String(Math.round(m % 60) % 60).padStart(2, '0')}`
const trip = {
  auth: true, html: () => `<section class="trip"><div class="line-p"><div class="lp-in">${title(t('Trip status').toUpperCase(), { look: 'line', cls: 'half ink' })}<ol class="tl">${DAYS.map((d, i) => `<li data-d="${d.n}" data-r="${i + 2}" style="--tone:${ROUTE_TONE[d.n] === '#FFFFFF' ? '#C1A644' : ROUTE_TONE[d.n] || '#D8B443'}"><span class="rail" aria-hidden="true"><i></i><u></u></span><button class="num" aria-label="${t('Show day')} ${d.n}"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27.500"/><circle cx="30" cy="30" r="27.500" pathLength="1"/></svg><em>${d.n}</em>${I.check || ''}</button>
      <div class="card-t"><div class="c-h"><div class="tl-t"><small>${t('Day')} ${d.n} · ${date(d.date, { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' })} · ${d.stops[0].time}</small><b></b><span class="nm">${t(d.name)}</span><span>${t('Route')}: ${t(d.route)}</span></div><div class="th">${img(d.place, '', 'loading="lazy"')}</div></div>
      <button class="see" aria-expanded="false">${t('See all activities')}${I.down}</button>
      <div class="fold shut"><div><div class="shotp" data-live>${img(d.place)}<span>${t(d.head)}</span></div><ul class="legs">${d.stops.map(s => `<li><i></i><time>${s.time}</time><span>${t(s.what)}</span></li>`).join('')}</ul><div class="acts"></div></div></div></div></li>`).join('')}</ol></div></div>
    <div class="map-p"><button class="tuck" aria-label="${t('Hide or show the list')}">${I.left}</button><div class="mapbox"></div>
    <div class="hud" aria-live="off"><div class="h-p"></div><span class="h-d"></span><b class="h-c"></b><span class="h-n"></span><div class="h-b"><i></i>${[1, 2, 3, 4].map(i => `<s style="left:${i * 20}%"></s>`).join('')}</div></div>
    <div class="zoom"><button data-z="in" aria-label="${t('Zoom in')}">${I.plus}</button><button data-z="out" aria-label="${t('Zoom out')}">${I.minus}</button><button data-z="all" aria-label="${t('Whole route')}">${I.route}</button></div></div></section>`,
  mount(r) {
    const root = r.firstElementChild, m = giroMap($('.mapbox', r)), items = $$('.tl>li', r), list = $('.line-p', r)
    let now = S.trip || 0, on = false, id = 0, last = 0, active = 0, stop = ''
    const span = () => now < 1 ? 3200 : 9000 // day 1 stays in Rome
    const open = (li, v) => { $('.fold', li).classList.toggle('shut', !v); $('.see', li).setAttribute('aria-expanded', v) }
    const show = li => setTimeout(() => { if (list.scrollHeight > list.clientHeight + 4 && getComputedStyle(list).overflowY !== 'visible') list.scrollTo({ top: li.offsetTop - 26, behavior: calm ? 'auto' : 'smooth' }) }, 620)
    const paint = () => {
      const n = Math.min(5, (now | 0) + 1), f = now >= 5 ? 1 : now % 1, d = day(n), sh = m.share[n]
      // f is the time of the day; the road stands still at every stop
      const T = d.stops.map(s => mins(s.time)), c = T[0] + (T.at(-1) + 40 - T[0]) * f; let i = 0; while (i < T.length - 1 && c >= T[i + 1]) i++
      const a = T[i], b = T[i + 1], go0 = a + (b ? (b - a) * .22 : 0), drive = b == null ? 0 : Math.min(1, Math.max(0, (c - go0) / (b - go0)))
      m.place(n, sh ? b == null ? sh[i] : sh[i] + (sh[i + 1] - sh[i]) * drive : 0)
      $('.h-c', r).textContent = clock(c); $('.h-b i', r).style.scale = `${now / 5} 1`
      const here = !drive, next = d.stops[i + 1]; $('.h-n', r).textContent = here || !next ? `${t('Now')}: ${t(d.stops[i].what)}` : `${t('Next')}: ${t(next.what)}`
      root.classList.toggle('rest', here)
      if (n !== active) {
        const from = active; active = n
        $('.h-d', r).textContent = `${t('Day')} ${n} · ${t(d.name)}`
        const pic = document.createElement('div'); pic.innerHTML = img(d.place); const hp = $('.h-p', r); hp.append(pic); if (hp.children.length > 1) { const old = hp.firstElementChild; setTimeout(() => old.remove(), 900) }
        items.forEach((li, k) => { const q = k + 1; li.classList.toggle('now', q === n); li.classList.toggle('past', q < n); $('b', li).textContent = q < n ? t('You were here!') : q === n ? t('You are here!') : t('You will be here!'); $('.acts', li).innerHTML = q === n ? `<button class="btn dark follow"><span></span></button>` : ''; li.style.setProperty('--p', q < n ? 1 : 0); open(li, q === n); $$('.legs li', li).forEach(x => { x.classList.toggle('hit', q < n); x.style.setProperty('--q', q < n ? 1 : 0) }) })
        label(); if (from) show(items[n - 1])
      }
      const li = items[n - 1]; li.style.setProperty('--p', f)
      $$('.legs li', li).forEach((x, k) => { x.classList.toggle('hit', k <= i); x.classList.toggle('at', k === i); x.style.setProperty('--q', k < i ? 1 : k === i ? drive : 0) })
      const key = n + '-' + i; if (key !== stop) { stop = key; m.reach(d.stops[i].at) }
    }
    const label = () => { const b = $('.follow span', r); if (b) b.textContent = on ? t('Pause') : now >= 5 ? t('Start again') : now > 0 ? t('Continue the trip') : t('Follow trip') }
    const tick = ts => { if (!on) return; const dt = Math.min(64, ts - (last || ts)); last = ts; now = Math.min(5, now + dt / span()); paint(); if (!m.touched) m.follow(innerWidth < 860 ? 430 : 700); if (now >= 5) { set(false); m.all(); return } id = requestAnimationFrame(tick) }
    const set = v => { on = v; last = 0; root.classList.toggle('live', on); if (on) { if (now >= 5) { now = 0; active = 0 } m.free(); id = requestAnimationFrame(tick) } else { cancelAnimationFrame(id); S.trip = now >= 5 ? 5 : now; save() } label() }
    r.addEventListener('click', e => {
      const f = e.target.closest('.follow'), s = e.target.closest('.see'), num = e.target.closest('.num,.tl>li:not(.now) .c-h'), z = e.target.closest('[data-z]')
      if (f) { set(!on); if (on && innerWidth < 860) $('.map-p', r).scrollIntoView({ behavior: 'smooth', block: 'start' }) }
      if (s) open(s.closest('li'), s.getAttribute('aria-expanded') !== 'true')
      if (num) { set(false); now = +num.closest('[data-d]').dataset.d - 1; active = active || 1; paint(); label(); show(items[now]); m.day(now + 1); S.trip = now; save() }
      if (z) z.dataset.z === 'all' ? m.all() : m.zoom(z.dataset.z === 'in' ? .65 : 1.5)
      if (e.target.closest('.tuck')) root.classList.toggle('tucked')
    })
    // the map leans with the pointer
    const tilt = $('.tilt', r), mp = $('.map-p', r)
    if (!calm) mp.addEventListener('pointermove', e => { const b = mp.getBoundingClientRect(); tilt.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * 7 + 'deg'); tilt.style.setProperty('--rx', (.5 - (e.clientY - b.top) / b.height) * 6 + 'deg') })
    paint(); m.intro()
    return () => { on = false; cancelAnimationFrame(id); S.trip = now; save(); m.end() }
  },
}

/* ---------- gallery ---------- */
const gallery = {
  auth: true, html: () => `<section class="gal"><header>${title(t('Gallery').toUpperCase(), { look: 'line', cls: 'half ink' })}<div class="tabs" role="group" aria-label="${t('Filter by day')}" data-r="3"><button aria-pressed="true" data-d="0">${t('All')}</button>${DAYS.map(d => `<button aria-pressed="false" data-d="${d.n}">${t('Day')} ${d.n}</button>`).join('')}</div></header><div class="wall"></div></section>`,
  mount(r) {
    const wall = $('.wall', r)
    const show = (d, first) => {
      const l = PHOTOS.filter(p => !d || p.d === d)
      wall.innerHTML = l.map((p, i) => `<button class="shot ${p.wide ? 'wide' : ''} ${p.tall ? 'tall' : ''}" data-i="${i}" data-r="${first ? 3 + i % 6 : 0}">${img(p.f, t(p.t), `loading="lazy" style="object-position:${p.pos || '50% 50%'}"`)}<span>${t('Day')} ${p.d}<b>${t(p.t)}</b></span></button>`).join('')
      if (!first && !calm) [...wall.children].forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: i * 45, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }))
      wall.onclick = e => { const b = e.target.closest('.shot'); if (b) lightbox(l, +b.dataset.i, b) }
    }
    show(0, true)
    $$('.tabs button', r).forEach(b => b.onclick = () => { $$('.tabs button', r).forEach(x => x.setAttribute('aria-pressed', x === b)); show(+b.dataset.d) })
  },
}

/* ---------- profile ---------- */
const TABS = [['profile', 'Profile'], ['companion', 'Companion'], ['vehicle', 'Vehicle'], ['event', 'Event info'], ['notifications', 'Notifications'], ['payment', 'Payment'], ['terms', 'Terms and conditions']]
const EDIT = {
  me: ['Edit personal information', [['title', 'Title', { list: ['Mr', 'Ms', 'Mx'] }], ['first', 'First name'], ['last', 'Last name'], ['gender', 'Gender', { list: ['Male', 'Female', 'Other'] }], ['phone', 'Mobile phone', { type: 'tel' }], ['email', 'E-mail', { type: 'email' }], ['city', 'City'], ['country', 'Country', { list: COUNTRIES }]]],
  mate: ['Edit companion information', [['c_title', 'Title', { list: ['Mr', 'Ms', 'Mx'] }], ['c_first', 'First name'], ['c_last', 'Last name'], ['c_gender', 'Gender', { list: ['Male', 'Female', 'Other'] }], ['c_phone', 'Mobile phone', { type: 'tel' }], ['c_email', 'E-mail', { type: 'email' }]]],
  car: ['Edit vehicle information', [['model', 'Lamborghini model', { list: MODELS }], ['vin', 'VIN'], ['plate', 'Plate'], ['dealer', 'Your Lamborghini dealer', { list: DEALERS }]]],
  stay: ['Edit hotel and food', [['room', 'Room preference', { list: ROOMS }], ['pack', 'Package', { list: PACKS }]]],
}
const cell = (l, v) => `<div><dt>${t(l)}</dt><dd>${v ? esc(t(v)) : '–'}</dd></div>`
const sec = (h, i, body, edit) => `<section class="info"><header><h2>${t(h)}</h2>${edit ? `<button class="edit" data-edit="${edit}">${I.pen}${t('Edit')}</button>` : ''}<i data-line></i></header><div class="i-b"><span class="ic">${I[i]}</span><div>${body}</div></div></section>`
const dl = (k, pre = '') => `<dl>${EDIT[k][1].map(([f, l]) => cell(l, S.me[f])).join('')}</dl>`
const BODY = {
  profile: () => sec('Personal information', 'person', dl('me'), 'me') + sec('Log in information', 'login', `<dl class="one">${cell('Username', S.me.user)}<div><dt>${t('Password')}</dt><dd>**********</dd></div></dl><a class="link" href="#/new-password">${t('Change password')}</a>`),
  companion: () => S.me.alone === 'Yes' ? sec('Companion information', 'companion', `<p>${t('You are travelling alone.')}</p><button class="btn dark" data-mate><span>${t('Add a companion')}</span></button>`) : sec('Companion information', 'companion', dl('mate'), 'mate'),
  vehicle: () => sec('Vehicle information', 'vehicle', dl('car'), 'car') + sec('Inspected car', 'check', `<form class="insp"><label class="pick ink"><input type="checkbox" name="ok" ${S.me.inspected ? 'checked' : ''}><i></i><span>${t('My car has been inspected')}<small>${esc(S.me.dealer)}</small></span></label><p>${t('All participating cars must first be inspected by an authorised Lamborghini service point.')}</p>${btn('Save', '', 'dark')}</form>`),
  event: () => sec('Hotels', 'bed', `<dl class="one">${cell('Room preference', S.me.room)}${cell('Package', S.me.pack)}</dl>`, 'stay') + sec('Food allergies and intolerances', 'fork', `<dl class="one"><div><dt>${t('Driver')}</dt><dd>${S.me.food?.map(x => t(x)).join(', ') || '–'}</dd></div>${S.me.alone === 'Yes' ? '' : `<div><dt>${t('Companion')}</dt><dd>${S.me.c_food?.map(x => t(x)).join(', ') || '–'}</dd></div>`}</dl><button class="link" data-food>${t('Change')}</button>`),
  notifications: () => sec('Notifications', 'notifications', S.me.notes.length ? `<ul class="notes">${S.me.notes.map(n => `<li class="${n.read ? '' : 'new'}"><a href="#${n.go}" data-note="${n.id}"><small>${t(n.day)}</small><b>${t(n.t)}</b><span>${t(n.b)}</span></a><button data-del="${n.id}" aria-label="${t('Remove')}">${I.x}</button></li>`).join('')}</ul>` : `<p>${t('Your notification list is empty')}</p>`),
  payment: () => { const k = { applied: 1, selected: 2, sent: 3, paid: 4 }[S.me.status]; return `<ol class="track">${['Application', 'Selection', 'Transfer', 'Confirmed'].map((s, i) => `<li class="${i < k ? 'done' : i === k ? 'here' : ''}" style="--i:${i}"><i>${i < k ? I.check : i + 1}</i>${t(s)}</li>`).join('')}</ol>` + sec('Payment fees', 'payment', k < 2 ? `<p>${t('You will find the bank details here once you are selected.')}</p>` : `<p>${t('The registration fee is paid by bank transfer to the account below.')}</p><ul class="bank">${[['Account holder', 'GIRO 60 DEMO'], ['Bank', 'SAMPLE BANK'], ['IBAN', 'IT00 X000 0000 0000 0000 0000 000'], ['BIC / SWIFT', 'SAMPLEXX'], ['Reference', 'GIRO60 ' + S.me.last.toUpperCase()]].map(([a, b]) => `<li><span>${t(a)}</span><b>${esc(b)}</b><button data-copy="${esc(b)}" aria-label="${t('Copy')} ${t(a)}">${I.copy}</button></li>`).join('')}</ul><p class="fine left">${t('Sample details. Do not send money.')}</p>`) + sec('Billing information', 'terms', k < 3 ? `<p>${t('The registration is confirmed only when the deposit has been received.')}</p>${k === 2 ? `<button class="btn dark" data-sent><span>${t('I have sent the transfer')}</span></button>` : ''}` : k === 3 ? `<p><span class="pulse ink"></span>${t('Thank you. We are checking the transfer.')}</p>` : `<p>${t('The deposit has been received. Your place in the Giro is confirmed.')}</p>${btn('See the five days', '/destinations', 'dark')}`) },
  terms: () => sec('Cancellation policy', 'event', `<p>${t('The application is subject to approval by Automobili Lamborghini and the organisation. The registration is confirmed only when the deposit is paid and the proof of payment is sent.')}</p><p>${t('All changes and cancellations must be communicated in writing.')}</p>`) + sec('Covid-19 policy', 'plus', `<p>${t('Guests follow the health rules in force in Italy on the days of the event.')}</p>`),
}
const profile = {
  auth: true, ok: p => !!BODY[p], html: p => `<section class="prof"><aside class="${sessionStorage.rail === '1' ? 'open' : ''}"><button class="rail-t" aria-label="${t('Open or close the menu')}">${I.right}</button><nav aria-label="${t('Profile')}">${TABS.map(([k, l]) => `<a href="#/profile/${k}" ${k === p ? 'aria-current="page"' : ''} aria-label="${t(l)}">${I[k]}<span>${t(l)}</span>${k === 'notifications' && S.me.notes.some(n => !n.read) ? '<u></u>' : ''}</a>`).join('')}</nav><button class="rail-o" data-do="out" aria-label="${t('Sign out')}">${I.logout}<span>${t('Sign out')}</span></button></aside>
    <div class="p-in"><h1 data-r="0">${t('Welcome,').replace(',', '')} ${esc(S.me.first)}</h1><div class="infos ${p}" data-r="1">${BODY[p]()}</div></div></section>`,
  mount(r, p) {
    $('nav [aria-current]', r)?.scrollIntoView({ block: 'nearest', inline: 'center' })
    $('.rail-t', r).onclick = () => { sessionStorage.rail = $('aside', r).classList.toggle('open') ? '1' : '0' }
    let id
    const check = () => { if (S.me.status === 'sent') id = setTimeout(() => { S.me.status = 'paid'; note({ t: 'Your place is confirmed', b: 'The deposit has been received. See you in Rome.', go: '/destinations' }); toast(t('Your place is confirmed')); redraw() }, 5000) }
    if (p === 'payment') check()
    const click = e => {
      const q = s => e.target.closest(s), ed = q('[data-edit]'), del = q('[data-del]'), nt = q('[data-note]'), cp = q('[data-copy]')
      if (ed || q('[data-mate]')) { const k = ed?.dataset.edit || 'mate', [h, fs] = EDIT[k]; modal(t(h), `<form novalidate><div class="two">${fs.map(([f, l, o]) => field(f, l, { ...o, value: ed || S.me.alone !== 'Yes' ? S.me[f] : '' })).join('')}</div>${btn('Save', '', 'dark')}</form>`, (m, close) => form($('form', m), v => { Object.assign(S.me, v); if (k === 'mate') S.me.alone = 'No'; save(); close(); redraw(); toast(t('Saved')) })) }
      if (q('[data-food]')) modal(t('Food allergies and intolerances'), `<form>${picks('food', FOOD, S.me.food, { type: 'checkbox', legend: 'Driver', show: true, cls: 'row ink' })}${S.me.alone === 'Yes' ? '' : picks('c_food', FOOD, S.me.c_food, { type: 'checkbox', legend: 'Companion', show: true, cls: 'row ink' })}${btn('Save', '', 'dark')}</form>`, (m, close) => { $('form', m).onsubmit = x => { x.preventDefault(); const f = new FormData(x.target); S.me.food = f.getAll('food'); S.me.c_food = f.getAll('c_food'); save(); close(); redraw(); toast(t('Saved')) } })
      if (del) { S.me.notes = S.me.notes.filter(n => n.id !== del.dataset.del); save(); const li = del.closest('li'); li.classList.add('gone'); setTimeout(redraw, calm ? 0 : 320) }
      if (nt) { const n = S.me.notes.find(n => n.id === nt.dataset.note); if (n) { n.read = true; save() } }
      if (cp) { navigator.clipboard?.writeText(cp.dataset.copy).then(() => toast(t('Copied')), () => toast(t('Copying is not allowed here'))) }
      if (q('[data-sent]')) { S.me.status = 'sent'; save(); redraw() }
    }
    r.addEventListener('click', click)
    const f = $('.insp', r); if (f) f.onsubmit = e => { e.preventDefault(); S.me.inspected = f.ok.checked; save(); toast(t('Saved')) }
    return () => { clearTimeout(id); r.removeEventListener('click', click) }
  },
}

const text = (h, ...p) => ({ html: () => `<section class="text"><h1 data-r="0">${t(h)}</h1>${p.map((x, i) => `<p data-r="${i + 1}">${t(x)}</p>`).join('')}</section>` })
export const ROUTES = {
  '/sign-in': signIn, '/recover': recover, '/temporary': temporary, '/new-password': newPassword, '/register': register,
  '/thank-you': thanks, '/selected': selected, '/home': home, '/rides': list(true), '/destinations': list(false),
  '/day/:p': dayPage, '/day/:p/map': dayMap, '/trip': trip, '/gallery': gallery, '/profile/:p': profile,
  '/privacy': text('Privacy Policy', 'This is a design demo. What you type stays in this browser and is not sent anywhere.', 'Sign out and the sample data stays on this device. Clear the browser data to remove it.'),
  '/cookies': text('Cookie Policy', 'This demo sets no cookies. It uses the storage of your browser to remember your language and your answers.', 'The fonts are loaded from Google Fonts.'),
}
