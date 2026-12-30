import { S } from './store.js'
import { SQ } from './sq.js'
export const missing = new Set()
export const t = s => { if (S.lang !== 'sq' || !s) return s; if (SQ[s] !== undefined) return SQ[s]; missing.add(s); return s }
globalThis.tacticaMissing = missing // texts that have no Albanian yet
