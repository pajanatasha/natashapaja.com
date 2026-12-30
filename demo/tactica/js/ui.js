import { I } from './icons.js'
import { S, save } from './store.js'
import { t } from './i18n.js'
import { calm } from './motion.js'
import { esc, img, btn } from './parts.js'
import { SERVICES, WORK, TOPICS, POSTS, JOBS, CITIES } from './data.js'

export const go = p => { location.hash = p }
const layer = document.getElementById('layer'), tst = document.getElementById('toast')
let tid
export function toast(msg) { tst.innerHTML = `<span>${esc(msg)}</span>`; tst.classList.add('on'); clearTimeout(tid); tid = setTimeout(() => tst.classList.remove('on'), 3200) }

const shut = new Set()
export const closeAll = () => [...shut].forEach(f => f())
export function open(html, cls, label, ready) {
  const back = document.activeElement, d = document.createElement('div')
  d.className = 'modal ' + cls; d.innerHTML = html; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', label)
  layer.append(d); document.documentElement.classList.add('locked')
  let undo
  const close = () => { if (!shut.delete(close)) return; undo?.(); removeEventListener('keydown', key, true); if (!shut.size) document.documentElement.classList.remove('locked'); d.classList.add('bye'); setTimeout(() => d.remove(), calm ? 0 : 280); if (back?.isConnected) back.focus({ preventScroll: true }) }
  const key = e => {
    if (e.key === 'Escape') { e.stopPropagation(); close() }
    if (e.key === 'Tab') { const f = [...d.querySelectorAll('a[href],button,input,select,textarea')].filter(x => !x.disabled && x.offsetParent); if (!f.length) return; const a = f[0], z = f.at(-1); if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() } }
  }
  shut.add(close); addEventListener('keydown', key, true)
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) close() })
  undo = ready?.(d, close); (d.querySelector('input') || d.querySelector('button'))?.focus({ preventScroll: true })
}
const shutBtn = () => `<button type="button" class="x" data-close aria-label="${t('Close')}">${I.x}</button>`

export function peek(id) {
  const w = WORK.find(x => x.id === id)
  open(`<div class="peek">${shutBtn()}<div class="pic slow">${img(w.img)}</div><div class="peek-t"><span class="pill">${t(w.cat)}</span><h2>${t(w.title)}</h2><p>${t('A sample from the design. The full story is not written yet.')}</p>${btn('Start a project like this', '/contact', 'small')}</div></div>`, 'mid', t(w.title))
}

// The showreel: scenes made from the agency's own work, cut together live.
const SCENES = [['type', 'Grow'], ['pic', 'poster1', 'poster2'], ['type', 'visibly'], ['full', 'ship'], ['pic', 'w-house', 'w-yyyy'], ['full', 'para'], ['type', 'with'], ['pic', 'w-growth', 'w-super'], ['full', 'tower'], ['full', 'team'], ['type', 'Tactica']]
export function showreel() {
  const LEN = 1700
  open(`${shutBtn()}<div class="film" aria-live="off"></div><div class="film-b"><button type="button" class="pp" aria-label="${t('Pause')}"></button><div class="track">${SCENES.map(() => '<i><b></b></i>').join('')}</div></div>`, 'reel-m', t('Showreel'), d => {
    const film = d.querySelector('.film'), bars = [...d.querySelectorAll('.track b')], pp = d.querySelector('.pp')
    let i = -1, at = 0, last = performance.now(), on = true, id
    const show = n => {
      i = n; at = 0; const [k, a, b] = SCENES[i], s = document.createElement('div'); s.className = 'sc ' + k + (i % 2 ? ' odd' : '')
      s.innerHTML = k === 'type' ? `<strong>${[...a].map((c, j) => `<b style="--j:${j}">${c}</b>`).join('')}</strong>` : img(a) + (b ? img(b) : '')
      film.append(s); if (film.children.length > 2) film.firstChild.remove()
      bars.forEach((x, j) => x.style.transform = `scaleX(${j < i ? 1 : 0})`)
    }
    const tick = () => { const now = performance.now(); if (on) { at += Math.min(120, now - last); if (at >= LEN) show((i + 1) % SCENES.length); bars[i].style.transform = `scaleX(${at / LEN})` } last = now; id = setTimeout(tick, 33) }
    const flip = () => { on = !on; d.classList.toggle('paused', !on); pp.setAttribute('aria-label', t(on ? 'Pause' : 'Play')) }
    pp.onclick = flip; film.onclick = flip; show(0); tick()
    return () => clearTimeout(id)
  })
}

export function searchBox() {
  const all = [...SERVICES.map(s => ['/services/' + s.id, t(s.name), t('Service'), t(s.short)]), ...WORK.filter(w => w.page).map(w => ['/work/' + w.id, t(w.title), t('Our Work'), t(w.cat)]), ...TOPICS.map(x => ['/learn/' + x.id, t(x.name), t('Learn'), x.list.map(t).join(' ')]), ...POSTS.slice(0, 1).map(p => ['/article', t(p.title), t('Article'), t(p.text)]), ...JOBS.map(j => ['/careers/' + j.id, t(j.name), t('Careers'), t(j.text)]), ...Object.entries(CITIES).map(([k, c]) => ['/city/' + k, `${t(c.head).slice(1)} ${t(c.tail)}`, t('Cities'), c.name]), ['/about', t('About Us'), t('Company'), ''], ['/contact', t('Contact Us'), t('Company'), '']]
  const flat = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  open(`<div class="find"><form role="search"><label class="sr" for="find-i">${t('Search')}</label>${I.find}<input id="find-i" type="search" placeholder="${t('What are you looking for?')}" autocomplete="off">${shutBtn()}</form><div class="find-r" aria-live="polite"></div></div>`, 'top', t('Search'), (d, close) => {
    const f = d.querySelector('input'), r = d.querySelector('.find-r')
    const show = () => { const q = flat(f.value.trim()), hit = (q ? all.filter(a => flat(a[1] + ' ' + a[3]).includes(q)).sort((a, b) => flat(b[1]).includes(q) - flat(a[1]).includes(q)) : all.slice(0, 5)).slice(0, 7); r.innerHTML = hit.length ? hit.map(([h, l, k]) => `<a href="#${h}"><span>${esc(l)}</span><small>${esc(k)}</small>${I.right}</a>`).join('') : `<p>${t('Nothing found. Try "SEO" or "design".')}</p>` }
    f.oninput = show; show()
    d.querySelector('form').onsubmit = e => { e.preventDefault(); r.querySelector('a')?.click() }
    r.onclick = e => { if (e.target.closest('a')) close() }
  })
}

// Checks the fields, shows what is wrong next to each one, then calls done(values).
export function form(f, done) {
  const spot = n => f.querySelector(`[name="${n}"]`)?.closest('.field')
  const say = (n, m) => { const s = spot(n); if (!s) return; s.classList.toggle('bad', !!m); const e = s.querySelector('.err'); if (e) e.textContent = m ? t(m) : ''; s.querySelector('input,textarea')?.setAttribute('aria-invalid', !!m) }
  f.noValidate = true
  f.addEventListener('input', e => e.target.name && say(e.target.name, ''))
  f.addEventListener('submit', e => {
    e.preventDefault(); let first
    for (const x of f.elements) {
      if (!x.name) continue
      const m = x.type === 'checkbox' ? (x.required && !x.checked ? 'Please accept to go on' : '') : x.required && !x.value.trim() ? 'Please fill this in' : x.type === 'email' && x.value && !/^\S+@\S+\.\S{2,}$/.test(x.value) ? 'This e-mail is not complete' : ''
      if (m) { say(x.name, m); first ??= x; if (!calm) spot(x.name)?.animate([{ translate: 0 }, { translate: '7px' }, { translate: '-6px' }, { translate: '3px' }, { translate: 0 }], { duration: 340 }) }
    }
    if (first) { first.focus({ preventScroll: true }); first.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }) } else done(Object.fromEntries(new FormData(f)))
  })
}
export const field = (name, label, { type = 'text', value = '', req = false, auto = 'off', area = false } = {}) => `<div class="field"><label for="f-${name}">${t(label)}${req ? ' *' : ''}</label>${area ? `<textarea id="f-${name}" name="${name}" rows="4" aria-describedby="e-${name}" ${req ? 'required' : ''}>${esc(value)}</textarea>` : `<input id="f-${name}" name="${name}" type="${type}" value="${esc(value)}" autocomplete="${auto}" aria-describedby="e-${name}" ${req ? 'required' : ''}>`}<em class="err" id="e-${name}" role="alert"></em></div>`

export function apply(job) {
  open(`<div class="sheet">${shutBtn()}<small>${t('Apply for job')}</small><h2>${t(job.name)}</h2><form>${field('name', 'Your name', { req: true, auto: 'name' })}${field('email', 'Your e-mail', { type: 'email', req: true, auto: 'email' })}${field('link', 'Link to your CV or portfolio')}${field('note', 'Why this job?', { area: true })}<button class="btn dark"><span>${t('Send application')}</span>${I.down}</button><p class="fine">${t('This is a demo. Nothing is sent, the text stays in your browser.')}</p></form></div>`, 'mid', t(job.name), (d, close) => {
    form(d.querySelector('form'), v => { S.sent.push({ job: job.id, at: Date.now() }); save(); d.querySelector('.sheet').innerHTML = `${shutBtn()}<div class="done">${I.smile}<h2>${t('Thank you')}, ${esc(v.name.split(' ')[0])}!</h2><p>${t('In the real site, the team would now read your application.')}</p>${btn('Back to the jobs', '', 'dark small', '', 'data-close')}</div>`; d.querySelector('.x').focus() })
  })
}
