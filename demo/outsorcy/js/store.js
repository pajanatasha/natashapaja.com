// What the visitor did in the demo. Kept only in this browser; nothing is sent.
const KEY = 'outsorcy-demo'
const fresh = () => ({ lang: 'en', user: null, saved: [], asked: [], reviews: {}, listing: null, match: null })
let mem
try { mem = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { mem = fresh() }
export const S = mem
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {} }
export const reset = () => { const { lang } = S; Object.assign(S, fresh(), { lang }); save() }
export const flip = id => { const a = S.saved, i = a.indexOf(id); i < 0 ? a.push(id) : a.splice(i, 1); save(); return i < 0 }
export const speak = l => { S.lang = l === 'sq' ? 'sq' : 'en'; save() }
// Every text is written as "English¦Shqip".
export const t = s => { if (typeof s !== 'string') return s ?? ''; const i = s.indexOf('¦'); return i < 0 ? s : S.lang === 'sq' ? s.slice(i + 1) : s.slice(0, i) }
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
