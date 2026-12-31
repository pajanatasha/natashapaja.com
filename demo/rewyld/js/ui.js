// Windows and forms: sign in, booking, forms that check themselves.
import { I } from './icons.js'
import { S, save, t } from './store.js'
import { calm } from './motion.js'
import { esc, img, btn } from './parts.js'
import { trip, guide, money, FAQ } from './data.js'
import { gustOver } from './leaves.js'
export const go = p => { location.hash = p }
const layer = document.getElementById('layer'), tst = document.getElementById('toast'); let tid
export function toast(m) { tst.innerHTML = `${I.sprout}<span>${esc(t(m))}</span>`; tst.classList.add('on'); clearTimeout(tid); tid = setTimeout(() => tst.classList.remove('on'), 3400) }
const shut = new Set(); export const closeAll = () => [...shut].forEach(f => f())
export function open(html, label, ready) {
  const back = document.activeElement, d = document.createElement('div'); d.className = 'modal'; d.innerHTML = `<div class="sheet"><button type="button" class="x" data-close aria-label="${t('Close¦Mbyll')}">${I.x}</button><div class="in">${html}</div></div>`
  d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', t(label)); layer.append(d); document.documentElement.classList.add('locked')
  const close = () => { if (!shut.delete(close)) return; removeEventListener('keydown', key, true); if (!shut.size) document.documentElement.classList.remove('locked'); d.classList.add('bye'); setTimeout(() => d.remove(), calm ? 0 : 320); if (back?.isConnected) back.focus({ preventScroll: true }) }
  const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close() } if (e.key === 'Tab') { const f = [...d.querySelectorAll('a[href],button,input,select,textarea')].filter(x => !x.disabled && x.offsetParent), a = f[0], z = f.at(-1); if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() } } }
  shut.add(close); addEventListener('keydown', key, true); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) close() })
  ready?.(d.querySelector('.in'), close); (d.querySelector('.in input:not([type=radio])') || d.querySelector('.in button') || d.querySelector('.x')).focus({ preventScroll: true })
}
export const field = (name, label, { type = 'text', req = false, area = false, auto = 'off', value = '', hint = '' } = {}) => `<div class="field"><label for="f-${name}">${t(label)}</label>${area ? `<textarea id="f-${name}" name="${name}" rows="3" aria-describedby="e-${name}" ${req ? 'required' : ''}></textarea>` : `<input id="f-${name}" name="${name}" type="${type}" value="${esc(value)}" ${hint ? `placeholder="${esc(t(hint))}"` : ''} autocomplete="${auto}" aria-describedby="e-${name}" ${req ? 'required' : ''}>`}<em id="e-${name}" role="alert"></em></div>`
export const badMail = v => !/^\S+@\S+\.\S{2,}$/.test(v)
export function form(f, done) {
  f.noValidate = true; const say = (x, m) => { const s = x.closest('.field'); if (!s) return; s.classList.toggle('bad', !!m); s.querySelector('em').textContent = m ? t(m) : ''; x.setAttribute('aria-invalid', !!m) }
  f.addEventListener('input', e => say(e.target, ''))
  f.addEventListener('submit', e => { e.preventDefault(); let first; for (const x of f.elements) { if (!x.name) continue; const m = x.required && !x.value.trim() ? 'This one is needed¦Kjo duhet' : x.type === 'email' && x.value && badMail(x.value) ? 'This email is not complete¦Emaili nuk është i plotë' : ''; if (m) { say(x, m); first ??= x } } first ? first.focus() : done(Object.fromEntries(new FormData(f))) })
}
const RING = ['orion', 'curls', 'sarah', 'marco', '', 'kael', 'sofia', 'selene', 'dress', 'alina']
// Signing in is taking the one empty place in the circle: the letter you type sits down in it.
export const enterBox = then => open(`<div class="in-l paper"><div class="seats" aria-hidden="true">${RING.map((p, i) => `<span style="--a:${i * 36}deg"><i ${p ? '' : 'class="free"'}>${p ? img(p, { at: '50% 25%' }) : '<b></b>'}</i></span>`).join('')}</div>${I.mark}</div><div class="in-r"><h2>${t('We kept this|place for you¦Këtë vend|e ruajtëm për ty').replace('|', '<br>')}</h2><p>${t('Tell us your name and come sit by the fire.¦Na thuaj si të quajnë dhe eja pranë zjarrit.')}</p><form>${field('name', 'Your first name¦Emri yt', { req: true, auto: 'given-name', value: S.name, hint: 'What is your name?¦Si të quajnë?' })}<button class="btn red wide"><span>${t('Sit down with us¦Ulu me ne')}</span></button></form><small>${t('No password. This is a demo: nothing leaves your browser.¦Pa fjalëkalim. Kjo është demo: asgjë nuk del nga shfletuesi yt.')}</small></div>`, 'Sign in¦Hyr', (d, close) => {
  const b = d.querySelector('.free'), l = b.firstElementChild, x = d.querySelector('input'); d.parentElement.classList.add('split-in')
  const sit = () => { const c = [...x.value.trim()][0]?.toUpperCase() || ''; if (c !== l.textContent) { l.textContent = c; b.classList.toggle('taken', !!c) } }; sit(); x.addEventListener('input', sit)
  form(d.querySelector('form'), async v => { S.name = v.name.trim().slice(0, 24); save(); b.classList.add('home'); if (!calm) await new Promise(r => setTimeout(r, 750)); close(); dispatchEvent(new Event('redraw')); then ? then() : go('/path') })
})

// Booking: how many, who, and a quiet check. No payment in the demo.
export function book(id, slot) {
  const x = trip(id), g = guide(x?.host || slot.host); let n = 1, step = 0
  const price = x?.price || 0, title = x ? x.title : slot.title, date = x ? x.date : slot.date, max = x ? Math.min(4, x.left) : 1
  open('', 'Reserve your place¦Rezervo vendin', (d, close) => {
    const top = () => `<div class="bk-t">${img(x ? x.img : g.img, { at: x?.at || g.at })}<div><small>${t(date)}</small><h2>${t(title)}</h2><p>${t('with¦me')} ${g.name}</p></div></div><ol class="dots3">${[0, 1, 2].map(i => `<li class="${i <= step ? 'on' : ''}"></li>`).join('')}</ol>`
    const draw = v => {
      if (step === 0) {
        d.innerHTML = top() + `<div class="count"><span>${t('How many of you are coming?¦Sa veta do të vini?')}</span><div><button type="button" data-n="-1" aria-label="−">−</button><b aria-live="polite">${n}</b><button type="button" data-n="1" aria-label="+">+</button></div></div><div class="people" aria-hidden="true">${Array.from({ length: x ? x.seats : 1 }, (_, i) => `<i class="${x && i < x.seats - x.left ? 'full' : i < (x ? x.seats - x.left : 0) + n ? 'you' : ''}"></i>`).join('')}</div><p class="fine">${x ? `${x.left} ${t('places left in a circle of¦vende të lira në një rreth prej')} ${x.seats}.` : t('One to one, 30 minutes, by video.¦Vetëm për vetëm, 30 minuta, me video.')}</p>${btn('Continue the path¦Vazhdo rrugën', '', 'red wide', 'data-next')}`
        d.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { n = Math.min(max, Math.max(1, n + +b.dataset.n)); draw() }); d.querySelector('[data-next]').onclick = () => { step = 1; draw(); d.querySelector('input').focus() }
      } else if (step === 1) {
        d.innerHTML = top() + `<form>${field('name', 'Your name¦Emri yt', { req: true, auto: 'name', value: S.name })}${field('email', 'Your email¦Emaili yt', { req: true, type: 'email', auto: 'email' })}${field('note', 'Anything your guide should know?¦Diçka që duhet ta dijë udhërrëfyesi?', { area: true })}<button class="btn red wide"><span>${t('Continue the path¦Vazhdo rrugën')}</span></button></form>`
        form(d.querySelector('form'), v => { step = 2; draw(v) })
      } else {
        const sum = price * n; d.innerHTML = top() + `<dl class="sum"><div><dt>${t('Who¦Kush')}</dt><dd>${esc(v.name)}${n > 1 ? ' + ' + (n - 1) : ''}</dd></div><div><dt>${t('Total¦Gjithsej')}</dt><dd>${t(money(sum))}</dd></div>${sum ? `<div><dt>${t('10% deposit¦Parapagim 10%')}</dt><dd>$${Math.round(sum * .1)}</dd></div>` : ''}</dl><p class="fine">${t('This is a demo: nothing is paid or sent.¦Kjo është demo: asgjë nuk paguhet dhe nuk dërgohet.')}</p>${btn('Step into the circle¦Hyr në rreth', '', 'red wide', 'data-next')}`
        d.querySelector('[data-next]').onclick = () => {
          S.name ||= v.name.trim().split(' ')[0].slice(0, 24); S.booked = S.booked.filter(b => b.id !== (id || slot.host)); S.booked.push({ id: id || slot.host, n, title, date, one: !x }); save()
          d.innerHTML = `<div class="mid done">${I.spiral}<h2>${t('You are expected,¦Të presim,')} ${esc(S.name)}.</h2><p>${t('In the real site your guide would write to you within two days. Until then: go outside for ten minutes.¦Në faqen e vërtetë, udhërrëfyesi do të të shkruante brenda dy ditësh. Deri atëherë: dil jashtë për dhjetë minuta.')}</p>${btn('See your path¦Shiko rrugën tënde', '/path', 'dark')}</div>`
          if (!calm) { gustOver(layer, 40, 1700) } dispatchEvent(new Event('redraw-top')); d.querySelector('a').focus()
        }
      }
    }
    draw()
  })
}
export const ask = g => open(`<div class="mid"><h2>${t('Ask¦Pyet')} ${g.name.split(' ')[0]}</h2></div>${FAQ.slice(0, 2).map(([q, a]) => `<details class="fold"><summary>${t(q)}${I.arrow}</summary><p>${t(a)}</p></details>`).join('')}<form>${field('q', 'Your question¦Pyetja jote', { req: true, area: true })}<button class="btn red wide"><span>${t('Send it with the wind¦Nise me erën')}</span></button></form>`, 'Ask a question¦Bëj një pyetje', (d, close) => form(d.querySelector('form'), () => { close(); if (!calm) gustOver(layer, 14, 1300); toast('Gone with the wind. In the demo, nothing is sent.¦Iku me erën. Në demo nuk dërgohet asgjë.') }))
