// What the visitor did in the demo. Kept only in this browser.
const KEY = 'kungul-demo'
const HOME = { id: 1, name: 'Rolanda Roin', line: 'Rr. Kristaq Mone, Astir', zip: '1001', city: 'Tirana', land: 'AL', phone: '+355 60 000 0000' }
const fresh = () => ({ lang: 'en', user: null, wish: [], bag: [], orders: [], homes: [{ ...HOME }], reviews: {}, code: '' })
let mem
try { mem = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { mem = fresh() }
export const S = mem
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {} }
export const reset = () => { const { lang } = S; Object.assign(S, fresh(), { lang }); save() }
export const flip = (list, id) => { const a = S[list], i = a.indexOf(id); i < 0 ? a.push(id) : a.splice(i, 1); save(); return i < 0 }
export const speak = lang => { S.lang = lang === 'sq' ? 'sq' : 'en'; save() }
// Every text is written as "English¦Shqip".
export const t = s => { if (typeof s !== 'string') return s ?? ''; const i = s.indexOf('¦'); return i < 0 ? s : S.lang === 'sq' ? s.slice(i + 1) : s.slice(0, i) }
export const put = (id, n = 1) => { const x = S.bag.find(b => b.id === id); x ? x.n = Math.min(9, x.n + n) : S.bag.push({ id, n }); save() }
export const count = () => S.bag.reduce((a, b) => a + b.n, 0)
