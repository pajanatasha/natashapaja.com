// The quiet walkthrough: the site plays itself. Any click, key or touch hands it back.
import { S, save, reset } from './store.js'
import { go, hooks } from './ui.js'
import { wait } from './motion.js'

let running = false
export async function walk() {
  if (running) return; running = true
  let alive = true
  const keep = structuredClone({ ...S })
  const hand = document.createElement('div'); hand.id = 'hand'; document.body.append(hand); document.body.dataset.walk = '1'
  const stop = e => { if (e.isTrusted) alive = false }
  for (const n of ['pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(n, stop, { capture: true, passive: true })
  const ok = () => { if (!alive) throw 0 }
  const nap = async ms => { for (let i = 0; i < ms; i += 100) { await wait(100); ok() } }
  const find = async s => { for (let i = 0; i < 40; i++) { const e = document.querySelector(s); if (e) return e; await nap(100) } throw 0 }
  const point = async (s, ms = 750) => { const e = await find(s), b = e.getBoundingClientRect(); hand.classList.add('on'); hand.style.transform = `translate(${b.left + Math.min(b.width / 2, 260)}px,${b.top + b.height / 2}px)`; await nap(ms + 250); return e }
  const tap = async s => { const e = await point(s); hand.classList.add('tap'); await nap(180); hand.classList.remove('tap'); e.click(); await nap(300) }
  const slide = async (y, ms = 1800) => { const a = scrollY, t0 = performance.now(); for (;;) { const k = Math.min(1, (performance.now() - t0) / ms), q = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; scrollTo({ top: a + (y - a) * q, behavior: 'instant' }); if (k === 1) break; await wait(16); ok() } }
  const top = s => document.querySelector(s).getBoundingClientRect().top + scrollY - document.getElementById('top').offsetHeight
  try {
    const lang = S.lang; reset(); S.lang = lang; save()
    go('/sign-in'); hooks.redraw(); await nap(3600)
    await tap('.panel .btn'); await nap(4200)
    await tap('.round'); await nap(2600)
    await tap('.logo'); await nap(3800)
    await slide(top('.strip')); await nap(900)
    document.querySelector('.reel').scrollTo({ left: 700, behavior: 'smooth' }); await nap(1800)
    await slide(top('.band')); await nap(2600)
    go('/destinations'); await nap(2600); await tap('.row:nth-child(1) .row-a')
    for (const n of [1, 2, 3, 4]) { await nap(3600); await tap('.turn a:last-child') }
    await nap(3600); await tap('.turn .dot:nth-of-type(4)'); await nap(2600); await tap('.map-b .btn'); await nap(1600)
    await slide(top('.mapwrap')); await nap(3000)
    go('/trip'); await nap(2200); await tap('.follow'); await nap(17000)
    go('/gallery'); await nap(2400); await tap('.shot:nth-child(5)'); await nap(1600); await tap('.lb-n'); await nap(1500); await tap('.lb-n'); await nap(1500); await tap('.lb [data-close]')
    go('/profile/vehicle'); await nap(2600); await tap('.rail-t'); await nap(1200); await tap('.rail-t'); await nap(600)
    go('/home'); await nap(3000)
  } catch {}
  for (const n of ['pointerdown', 'keydown', 'wheel', 'touchstart']) removeEventListener(n, stop, { capture: true })
  hand.remove(); delete document.body.dataset.walk
  for (const k in keep) if (k !== 'in' && k !== 'lang') S[k] = keep[k]
  save(); running = false
}
