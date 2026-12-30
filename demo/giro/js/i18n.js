import { S } from './store.js'
import { IT } from './it.js'
export const missing = new Set()
export const t = s => { if (S.lang !== 'it' || !s) return s; if (IT[s]) return IT[s]; missing.add(s); return s }
globalThis.giroMissing = missing
