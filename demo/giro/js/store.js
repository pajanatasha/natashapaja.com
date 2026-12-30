// The visitor's own copy of the demo, kept only in this browser.
import { LORENZO } from './data.js'
const KEY = 'giro60'
const fresh = () => ({ lang: 'en', me: structuredClone(LORENZO), in: false, draft: {}, trip: 0, invited: false })
let mem
try { mem = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { mem = fresh() }
export const S = mem
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {} }
export const reset = () => { const lang = S.lang; for (const k in S) delete S[k]; Object.assign(S, fresh(), { lang }); save() }
export const note = n => { S.me.notes.unshift({ id: 'n' + Date.now(), read: false, day: 'Today', ...n }); save() }
export const unread = () => S.me.notes.filter(n => !n.read).length
