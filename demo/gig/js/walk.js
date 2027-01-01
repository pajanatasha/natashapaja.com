// The quiet walkthrough: the site plays itself. Any click, key or touch hands it back.
const go = h => { location.hash = h }
import { S } from './store.js'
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
    go('/home'); await slide(0, 500); await nap(3600); await tap('.dots [data-i="1"]'); await nap(2300); await to('.why', 2200); await nap(900); await to('.dark .three', 2000); await nap(1200); await to('.tiles', 2200); await nap(900); await to('.nums', 2600); await nap(1600)
    go('/courses'); await nap(2200); await tap('.side [value="design"]'); await nap(1300); await tap('.rowc h2 a'); await nap(2600); await to('.tick', 1700); await nap(1600)
    go('/learn/design'); await nap(1500); await tap('.pp'); await nap(5200); const n = document.querySelector('.mark-n'); if (n) { await tap('.mark-n'); await type('[data-note] input', S.lang === 'sq' ? 'Ngjyra e ngrohtë para, e ftohta prapa.' : 'Warm colour in front, cold behind.'); await tap('[data-note] .main'); await nap(1600) }
    go('/test/design'); await nap(1700); if (document.querySelector('.skip-d')) await tap('.skip-d'); await nap(700); await tap('.start'); await nap(900); await tap('[data-m="0"]'); await tap('[data-m="2"]'); await tap('.next-q'); await nap(700); await tap('[data-b="0"]'); await tap('.next-q'); await nap(700)
    for (const i of [0, 1, 2]) { await tap(`[data-l="${i}"]`); await tap(`[data-r="${i}"]`) } await tap('.next-q'); await nap(3200); go('/certificate/design'); await nap(3600)
    go('/studio'); await nap(3000); await to('.chart', 1200); await nap(2000); go('/instructors'); await nap(2600); go('/home')
  } catch {}
  EV.forEach(n => removeEventListener(n, stop, { capture: true })); hand.remove(); running = false
}
