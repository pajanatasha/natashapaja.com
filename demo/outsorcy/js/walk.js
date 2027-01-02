// The quiet walkthrough: the site plays itself. Any click, key or touch hands it back.
import { go } from './app.js'
import { wait } from './motion.js'
let running = false
export async function walk() {
  if (running) return; running = true; let alive = true
  const hand = document.createElement('div'); hand.id = 'hand'; document.body.append(hand)
  const stop = e => { if (e.isTrusted) alive = false }, EV = ['pointerdown', 'keydown', 'wheel', 'touchstart']; EV.forEach(n => addEventListener(n, stop, { capture: true, passive: true }))
  const ok = () => { if (!alive) throw 0 }, nap = async ms => { for (let i = 0; i < ms; i += 100) { await wait(100); ok() } }
  const find = async s => { for (let i = 0; i < 40; i++) { const e = document.querySelector(s); if (e) return e; await nap(100) } throw 0 }
  const slide = async (y, ms = 1600) => { y = Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight)); const a = scrollY, t0 = performance.now(); for (;;) { const k = Math.min(1, (performance.now() - t0) / ms), q = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; scrollTo({ top: a + (y - a) * q, behavior: 'instant' }); if (k === 1) break; await wait(16); ok() } }
  const to = async (s, ms, k = .16) => { const e = await find(s); await slide(e.getBoundingClientRect().top + scrollY - innerHeight * k, ms) }
  const over = async s => { const e = await find(s); let b = e.getBoundingClientRect(); if (b.top < 90 || b.bottom > innerHeight - 30) { await slide(b.top + scrollY - innerHeight * .4, 900); b = e.getBoundingClientRect() } hand.classList.add('on'); hand.style.transform = `translate(${b.left + b.width / 2}px,${b.top + b.height / 2}px)`; await nap(900); return e }
  const tap = async s => { const e = await over(s); hand.classList.add('tap'); await nap(200); hand.classList.remove('tap'); e.click(); await nap(400); hand.classList.remove('on') }
  const set = async (s, v) => { const e = await over(s); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); await nap(900) }
  try {
    go('/home'); await nap(3800); await set('.finder [name=c]', 'sweden'); await set('.finder [name=s]', 'seo'); await tap('.finder .btn'); await nap(3800); await to('.list', 1800); await nap(1600); await tap('.rows .heart'); await nap(900)
    go('/company/tactica'); await nap(2600); await to('.gal', 2400); await nap(1500); await to('#reviews', 2400); await nap(1500)
    go('/match'); await nap(2400); await tap('[name=services][value=seo]'); await nap(900); await tap('[name=services][value=web]'); await nap(900); await tap('[name=place][value=sweden]'); await nap(1100); await tap('[name=budget][value="1"]'); await nap(1300); const f = await find('[data-form=match]'); f.elements.name.value ||= 'Elira Doda'; f.elements.mail.value ||= 'elira@example.com'; await tap('[data-form=match] .btn'); await nap(5600)
    go('/team'); await nap(2200); await to('.calc', 2400, .06); for (const i of [0, 3, 4, 2]) await tap(`.qty [data-q="1"][data-i="${i}"]`); await nap(1900)
    go('/about'); await nap(2600); await to('#people', 2200); await nap(2200); go('/home')
  } catch {}
  EV.forEach(n => removeEventListener(n, stop, { capture: true })); hand.remove(); running = false
}
