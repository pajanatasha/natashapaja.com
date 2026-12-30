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
  const tap = async s => { const e = await find(s); let b = e.getBoundingClientRect(); if (b.top < 80 || b.bottom > innerHeight - 30) { await slide(b.top + scrollY - innerHeight * .4, 900); b = e.getBoundingClientRect() } hand.classList.add('on'); hand.style.transform = `translate(${b.left + b.width / 2}px,${b.top + b.height / 2}px)`; await nap(900); hand.classList.add('tap'); await nap(200); hand.classList.remove('tap'); e.click(); await nap(400) }
  const type = async (s, text) => { const e = await find(s); e.value = ''; for (const c of text) { e.value += c; await wait(65); ok() } e.dispatchEvent(new Event('input', { bubbles: true })) }
  try {
    go('/home'); await nap(3200); await to('.reel'); await nap(1500); await to('.works'); await nap(700)
    await tap('.works .chips button:nth-child(3)'); await nap(1200); await tap('.works .chips button:nth-child(1)'); await nap(700)
    await to('.grow', 1800); await slide(scrollY + innerHeight * .5, 2600); await nap(900); await tap('.grow .chips button:nth-child(3)'); await nap(1500)
    await to('.tiles', 1900); await nap(900); await tap('.tl0'); await nap(3000)
    await to('.grow', 2200); await slide(scrollY + innerHeight * .35, 1200); await nap(2600); await to('.inside'); await tap('.in-l button:nth-child(2)'); await nap(1500); await tap('.in-l button:nth-child(3)'); await nap(1600)
    await to('.proc'); await tap('.proc li:nth-child(4) button'); await nap(1300)
    go('/work/paracelsus'); await nap(3000); await to('.cs-t', 2000); await nap(1200); await to('.wide', 2000); await nap(1600)
    go('/learn'); await nap(2800); await to('.lr-l', 1600); await nap(1200)
    go('/about'); await nap(6000); await to('.team', 1500); await nap(1200); await to('.vals', 2600); await tap('.va-p button:nth-child(4)'); await nap(1500); await to('.fan', 2600); await nap(1800)
    go('/contact'); await nap(2400); await type('#f-name', 'Ana Kola'); await type('#f-email', 'ana@example.com'); await tap('.pick:nth-of-type(2)'); await type('#f-about', 'We want more people to find our shop.'); await nap(900)
    go('/thanks'); await nap(4000); go('/home')
  } catch {}
  EV.forEach(n => removeEventListener(n, stop, { capture: true })); hand.remove(); running = false
}
