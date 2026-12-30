import { I } from './icons.js'
import { t } from './i18n.js'
import { calm } from './motion.js'
import { esc, img } from './parts.js'

export const hooks = { redraw() {} }
export const redraw = () => hooks.redraw()
export const go = p => { location.hash = p }
const layer = document.getElementById('layer'), tst = document.getElementById('toast')

let tid
export function toast(msg, href) {
  tst.innerHTML = href ? `<a href="#${href}">${esc(msg)}${I.arrow}</a>` : `<span>${esc(msg)}</span>`
  tst.classList.add('on'); clearTimeout(tid); tid = setTimeout(() => tst.classList.remove('on'), href ? 6000 : 2800)
}

const shut = new Set()
export const closeAll = () => [...shut].forEach(f => f())
function open(html, cls, label, ready, from) {
  const back = from || document.activeElement, d = document.createElement('div')
  d.className = 'modal ' + cls; d.innerHTML = html; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', label)
  layer.append(d); document.documentElement.classList.add('locked')
  const close = () => {
    if (!shut.delete(close)) return
    removeEventListener('keydown', key, true); document.documentElement.classList.remove('locked'); d.classList.add('bye'); setTimeout(() => d.remove(), calm ? 0 : 260); if (back?.isConnected) back.focus({ preventScroll: true })
  }
  const key = e => {
    if (e.key === 'Escape') { e.stopPropagation(); close() }
    if (e.key === 'Tab') { const f = [...d.querySelectorAll('a[href],button,input,select')].filter(x => !x.disabled && x.offsetParent); if (!f.length) return; const a = f[0], z = f.at(-1); if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() } }
  }
  shut.add(close); addEventListener('keydown', key, true)
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) close() })
  ready(d, close); (d.querySelector('input,select') || d.querySelector('button')).focus({ preventScroll: true })
}
export const modal = (h, body, ready) => open(`<div class="sheet-m"><header><h2>${h}</h2><button data-close aria-label="${t('Close')}">${I.x}</button></header>${body}</div>`, 'form-m', h, ready)

export function lightbox(list, i, from) {
  open(`<div class="lb-bar"><span></span><a download aria-label="${t('Download')}">${I.save}</a><button data-close aria-label="${t('Close')}">${I.x}</button></div><button class="lb-p" aria-label="${t('Previous photo')}">${I.left}</button><figure></figure><button class="lb-n" aria-label="${t('Next photo')}">${I.right}</button>`, 'lb', t('Photo'), d => {
    const fig = d.querySelector('figure')
    const show = dir => {
      const p = list[i]; fig.innerHTML = img(p.f, t(p.t)) + `<figcaption>${t(p.t)}</figcaption>`; d.querySelector('.lb-bar span').textContent = `${i + 1} / ${list.length}`
      const a = d.querySelector('a'); a.href = `img/${p.f}.webp`; a.download = `giro-60-${p.f}.webp`
      if (!calm) fig.firstChild.animate([{ opacity: 0, transform: dir ? `translateX(${dir * 60}px)` : 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' })
    }
    const step = k => { i = (i + k + list.length) % list.length; show(k) }
    d.querySelector('.lb-p').onclick = () => step(-1); d.querySelector('.lb-n').onclick = () => step(1)
    d.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1) })
    let x = 0; d.addEventListener('touchstart', e => x = e.touches[0].clientX, { passive: true }); d.addEventListener('touchend', e => { const k = e.changedTouches[0].clientX - x; if (Math.abs(k) > 50) step(k < 0 ? 1 : -1) })
    show(0)
  }, from)
}

// Checks the fields, shows what is wrong next to each one, then calls done(values).
export function form(f, done) {
  const spot = n => f.querySelector(`.picks[data-name="${n}"]`) || f.querySelector(`[name="${n}"]`)?.closest('.field,.agree')
  const say = (n, m) => { const s = spot(n); if (!s) return; s.classList.toggle('bad', !!m); const e = s.querySelector('.err'); if (e) e.textContent = m ? t(m) : '' }
  f.addEventListener('input', e => e.target.name && say(e.target.name, ''))
  f.addEventListener('submit', e => {
    e.preventDefault(); const v = Object.fromEntries(new FormData(f)), bad = {}
    for (const x of f.elements) { if (!x.name || x.disabled || !x.willValidate) continue; if (x.type === 'checkbox' ? x.required && !x.checked : x.required && !x.value.trim()) bad[x.name] = x.type === 'checkbox' ? 'Please accept to go on' : 'Please fill this in'; else if (x.type === 'email' && x.validity.typeMismatch) bad[x.name] = 'This e-mail is not complete' }
    const more = done.length > 1 ? done(v, Object.keys(bad).length > 0) : Object.keys(bad).length ? null : done(v)
    Object.assign(bad, more && typeof more === 'object' ? more : {})
    const k = Object.keys(bad); k.forEach(n => say(n, bad[n]))
    if (k.length) { const first = [...f.querySelectorAll('.bad')][0]; first?.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); first?.querySelector('input,select')?.focus({ preventScroll: true }); if (!calm) k.forEach(n => spot(n)?.animate([{ translate: 0 }, { translate: '7px' }, { translate: '-6px' }, { translate: '3px' }, { translate: 0 }], { duration: 340 })) }
  })
}
