// What the visitor did in the demo. Kept only in this browser.
const KEY = 'tactica-demo'
const fresh = () => ({ lang: 'en', site: '', sent: [] })
let mem
try { mem = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { mem = fresh() }
export const S = mem
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {} }
export const reset = () => { const { lang } = S; Object.assign(S, fresh(), { lang }); save() }
