// What the visitor did in the demo. Kept only in this browser.
const KEY = 'gig-demo'
const fresh = () => ({ lang: 'sq', name: 'Dea Hoxha', cart: ['ux', 'video'], saved: ['social'], teacher: '', made: [], chat: {}, own: {
  design: { done: ['0.0', '0.1', '0.2', '1.0', '1.1', '1.2'], notes: [{ at: '1.1', s: 74, text: 'RGB for screen, CMYK for print.¦RGB për ekran, CMYK për shtyp.' }], quiz: 0, tries: 0, passed: '' },
  code: { done: ['0.0', '0.1'], notes: [], quiz: 0, tries: 0, passed: '' } } })
let mem
try { mem = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { mem = fresh() }
export const S = mem
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {} }
export const reset = () => { const { lang } = S; Object.assign(S, fresh(), { lang }); save() }
export const flip = (list, id) => { const a = S[list], i = a.indexOf(id); i < 0 ? a.push(id) : a.splice(i, 1); save(); return i < 0 }
export const speak = l => { S.lang = l === 'en' ? 'en' : 'sq'; save() }
// Every text is written as "English¦Shqip".
export const t = s => { if (typeof s !== 'string') return s ?? ''; const i = s.indexOf('¦'); return i < 0 ? s : S.lang === 'sq' ? s.slice(i + 1) : s.slice(0, i) }
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
