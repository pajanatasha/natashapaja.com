import { I } from './icons.js'
import { S, unread } from './store.js'
import { DAYS } from './data.js'
import { t } from './i18n.js'

export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
export const day = n => DAYS.find(d => d.n === +n)
export const date = (iso, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Intl.DateTimeFormat(S.lang === 'it' ? 'it-IT' : 'en-GB', { ...o, timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z'))
export const img = (f, alt = '', x = '') => `<img src="img/${f}.webp" alt="${esc(alt)}" ${x}>`
export const fullName = d => t(d.name) + (d.tail ? ' – ' + t(d.tail) : '')

// Background photo that always covers; `r` is the photo's own proportion, `x`/`y` which part stays.
export const cover = (f, r, { x = 50, y = 50, inner = '', cls = '' } = {}) => `<div class="bg ${cls}" data-bg><div class="cover" data-depth="-9" style="--r:${r};--x:${x / 100};--y:${y / 100}">${img(f)}${inner}</div></div>`
export const frame = (f, cls = '', style = '') => `<div class="frame ${cls}" data-frame data-depth="14" style="${style}"><div class="f-band">${img(f)}</div><div class="f-pic">${img(f)}</div></div>`

export const field = (name, label, { type = 'text', value = '', req = true, auto = '', list, cls = '', note = '' } = {}) => {
  const a = `id="f-${name}" name="${name}" ${req ? 'required' : ''} ${auto ? `autocomplete="${auto}"` : ''}`
  return `<div class="field ${cls}"><div class="box">${list
    ? `<select ${a}><option value="" ${value ? '' : 'selected'} disabled hidden></option>${list.map(o => `<option value="${esc(o)}" ${o === value ? 'selected' : ''}>${esc(t(o))}</option>`).join('')}</select>${I.down}`
    : `<input ${a} type="${type}" value="${esc(value)}" placeholder=" ">`}<label for="f-${name}">${t(label)}${req ? '*' : ''}</label></div>${note ? `<small>${t(note)}</small>` : ''}<em class="err" role="alert"></em></div>`
}
export const picks = (name, opts, value, { type = 'radio', legend, show = false, cls = '' } = {}) => `<fieldset class="picks ${cls}" data-name="${name}"><legend class="${show ? '' : 'sr'}">${t(legend)}</legend>${opts.map(o => `<label class="pick"><input type="${type}" name="${name}" value="${esc(o)}" ${[].concat(value || []).includes(o) ? 'checked' : ''}><i></i><span>${t(o)}</span></label>`).join('')}<em class="err" role="alert"></em></fieldset>`
export const btn = (label, href, cls = '', x = '') => href ? `<a class="btn ${cls}" href="#${href}" ${x}><span>${t(label)}</span></a>` : `<button class="btn ${cls}" ${x}><span>${t(label)}</span></button>`

export function header(path) {
  const on = p => path.startsWith(p) ? 'aria-current="page"' : '', inn = S.in
  const links = inn
    ? [['/destinations', 'Destinations', 'pin'], ['/trip', 'Trip status', 'route'], ['/gallery', 'Gallery', 'photo'], ['/profile/profile', 'Profile', 'person']]
    : [['/sign-in', 'Sign in', 'login'], ['/rides', 'Rides and themes', 'pin'], ['/register', 'Register', 'pen']]
  return `<a class="logo" href="#${inn ? '/home' : '/sign-in'}" aria-label="${t('Automobili Lamborghini, start')}">${img('badge')}</a><span class="sixty" aria-hidden="true">${img('sixty')}</span>
  <nav class="bar" aria-label="${t('Main')}">${inn ? links.map(([h, l, i]) => `<a href="#${h}" ${on(h.split('/').slice(0, 2).join('/'))} title="${t(l)}" aria-label="${t(l)}">${I[i]}${i === 'person' && unread() ? `<u>${unread()}</u>` : ''}<span class="tip">${t(l)}</span></a>`).join('') : ''}
  <div class="lang"><button aria-haspopup="true" aria-expanded="false" data-do="lang" aria-label="${t('Language')}">${S.lang.toUpperCase()}${I.down}</button><ul hidden><li><button data-do="setlang" data-v="en" lang="en">English</button></li><li><button data-do="setlang" data-v="it" lang="it">Italiano</button></li></ul></div></nav>
  <button class="burger" data-do="menu" aria-expanded="false" aria-controls="menu" aria-label="${t('Menu')}"><i></i><i></i><i></i></button>
  <div id="menu" hidden><nav>${links.map(([h, l], i) => `<a href="#${h}" style="--i:${i}">${t(l)}</a>`).join('')}${inn ? `<button data-do="out" style="--i:4">${t('Sign out')}</button>` : ''}</nav><div class="m-lang">${['en', 'it'].map(l => `<button data-do="setlang" data-v="${l}" ${S.lang === l ? 'aria-current="true"' : ''}>${l === 'en' ? 'English' : 'Italiano'}</button>`).join('')}</div></div>`
}
export const footer = () => `<p><span>${t('Design demo by Natasha Paja. Not an official Lamborghini service.')}</span><i>|</i><a href="#/privacy">${t('Privacy Policy')}</a><i>|</i><a href="#/cookies">${t('Cookie Policy')}</a><i>|</i><button data-do="walk">${t('Play the walkthrough')}</button></p>`
