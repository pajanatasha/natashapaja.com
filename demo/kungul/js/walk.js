// The quiet walkthrough: the site plays itself. Any click, key or touch hands it back.
import { go } from './ui.js'
import { wait } from './motion.js'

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
  const to = async (s, ms) => { const e = await find(s); await slide(e.getBoundingClientRect().top + scrollY - innerHeight * .16, ms) }
  const tap = async s => { const e = await find(s); let b = e.getBoundingClientRect(); if (b.top < 80 || b.bottom > innerHeight - 30) { await slide(b.top + scrollY - innerHeight * .4, 900); b = e.getBoundingClientRect() } hand.classList.add('on'); hand.style.transform = `translate(${b.left + b.width / 2}px,${b.top + b.height / 2}px)`; await nap(900); hand.classList.add('tap'); await nap(200); hand.classList.remove('tap'); e.click(); await nap(400); hand.classList.remove('on') }
  const type = async (s, text) => { const e = await find(s); e.value = ''; for (const c of text) { e.value += c; await wait(65); ok() } e.dispatchEvent(new Event('input', { bubbles: true })) }
  try {
    go('/home'); await nap(5200); await to('.cats', 1700); await nap(1000); await to('#skins', 1700); await tap('#skins button:nth-child(5)'); await nap(1500); await to('.appy', 2600); await nap(4200)
    await to('.scarf', 2000); await nap(1900)
    go('/about'); await nap(3000); await tap('.stage .buddy:nth-child(2)'); await nap(1300); await to('#values', 1700); await nap(2200); await to('.lab', 2600); await nap(700); await tap('.pots button:nth-child(4)'); await nap(900); await tap('.pots button:nth-child(6)'); await nap(1100); await tap('.pots button:nth-child(8)'); await nap(1900); await tap('.pots button:nth-child(8)'); await tap('.pots button:nth-child(6)'); await nap(1500)
    go('/shop'); await nap(2600); await tap('[data-k=skin] button:nth-child(2)'); await nap(1200); await tap('[data-k=skin] button:nth-child(2)'); await nap(700)
    go('/product/renew-serum'); await nap(2600); await tap('#scan'); await nap(3400); await tap('#ptabs button:nth-child(3)'); await nap(1500); await tap('#add'); await nap(1900)
    go('/scarf'); await nap(2800); await to('.sc-story', 3000); await nap(1800)
    go('/app'); await nap(3200); await to('.demo', 1800); await tap('.shelf button:nth-child(3)'); await nap(4200)
    go('/bag'); await nap(2600); go('/soon'); await nap(3200); go('/home')
  } catch {}
  EV.forEach(n => removeEventListener(n, stop, { capture: true })); hand.remove(); running = false
}
