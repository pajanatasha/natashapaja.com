// What the visitor did in the demo. Kept only in this browser.
const KEY = 'rewyld-demo'
const fresh = () => ({ lang: 'en', name: '', saved: [], booked: [], follow: [] })
let mem
try { mem = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { mem = fresh() }
export const S = mem
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {} }
export const reset = () => { const { lang } = S; Object.assign(S, fresh(), { lang }); save() }
export const flip = (list, id) => { const a = S[list], i = a.indexOf(id); i < 0 ? a.push(id) : a.splice(i, 1); save(); return i < 0 }
// Every text is written as "English¦Shqip". Other languages are lists in js/lang, found by the English half.
export const LANGS = [['en', 'English'], ['de', 'Deutsch'], ['es', 'Español'], ['hi', 'हिन्दी'], ['sq', 'Shqip']]
let words = {}
export async function speak(lang) { if (!LANGS.some(l => l[0] === lang)) lang = 'en'; if (!['en', 'sq'].includes(lang)) try { words = (await import(`./lang/${lang}.js`)).default } catch { lang = 'en' } S.lang = lang; save() }
export const t = s => { if (typeof s !== 'string') return s ?? ''; const i = s.indexOf('¦'); return i < 0 ? s : S.lang === 'sq' ? s.slice(i + 1) : S.lang === 'en' ? s.slice(0, i) : words[s.slice(0, i)] ?? s.slice(0, i) }
