// The quiet walkthrough: the shop plays itself. Any click, key or touch hands it back.
import { go } from './ui.js'
const wait = ms => new Promise(r => setTimeout(r, ms))
let running = false
export async function walk() {
  if (running) return; running = true
  let alive = true
  const hand = document.createElement('div'); hand.id = 'hand'; document.body.append(hand)
  const stop = e => { if (e.isTrusted) alive = false }, EV = ['pointerdown', 'keydown', 'wheel', 'touchstart']
  EV.forEach(n => addEventListener(n, stop, { capture: true, passive: true }))
  const ok = () => { if (!alive) throw 0 }
  const nap = async ms => { for (let i = 0; i < ms; i += 100) { await wait(100); ok() } }
  const find = async s => { for (let i = 0; i < 40; i++) { const e = document.querySelector(s); if (e) return e; await nap(100) } throw 0 }
  const slide = async (y, ms = 1600) => { y = Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight)); const a = scrollY, t0 = performance.now(); for (;;) { const k = Math.min(1, (performance.now() - t0) / ms), q = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; scrollTo({ top: a + (y - a) * q, behavior: 'instant' }); if (k === 1) break; await wait(16); ok() } }
  const to = async (s, ms) => { const e = await find(s); await slide(e.getBoundingClientRect().top + scrollY - innerHeight * .14, ms) }
  const tap = async s => { const e = await find(s); let b = e.getBoundingClientRect(); if (b.top < 60 || b.bottom > innerHeight - 20) { await slide(b.top + scrollY - innerHeight * .4, 900); b = e.getBoundingClientRect() } hand.classList.add('on'); hand.style.transform = `translate(${b.left + b.width / 2}px,${b.top + b.height / 2}px)`; await nap(900); hand.classList.add('tap'); await nap(200); hand.classList.remove('tap'); e.click(); await nap(400); hand.classList.remove('on') }
  try {
    go('/home'); await nap(3600); await to('.quad', 2200); await nap(900); await slide(scrollY + innerHeight * 1.1, 2600); await nap(700); await to('.band', 2200); await nap(3000)
    go('/collection'); await nap(2200); await to('.rows', 1500); await nap(900); await slide(scrollY + innerHeight * 1.5, 3600); await tap('[data-f]'); await nap(900); await tap('.opt input[value="Silk¦Mëndafsh"]'); await tap('.sheet form .btn'); await nap(900); await to('.rows', 900); await nap(800); await tap('.card .cap a'); await nap(2200)
    await tap('.th button:nth-child(2)'); await nap(1400); await tap('[data-add]'); await nap(2200)
    go('/product/field-shirt/white'); await nap(1800); await tap('.cols a:nth-child(2)'); await nap(1300); await tap('[data-size]'); await nap(2400); await tap('.x'); await tap('.sizes button'); await tap('[data-add]'); await nap(2200)
    await tap('#top [data-bag]'); await nap(2200); await tap('.sum .btn'); await nap(2200); await slide(700, 1800); await nap(900)
    go('/about'); await nap(2200); await to('#path', 3000); await nap(1300); await to('#with', 2800); await nap(2200); go('/home')
  } catch {}
  EV.forEach(n => removeEventListener(n, stop, { capture: true })); hand.remove(); running = false
}
