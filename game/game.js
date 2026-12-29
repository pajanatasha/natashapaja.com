// Save the lagoon: joins the rules, the drawings and the sound to the page.
// Saved on the visitor's own device: the chosen level, and a best score for each level
const memory = {
  get(key) { try { return localStorage.getItem('lagoon-' + key); } catch (e) { return null; } },
  set(key, v) { try { localStorage.setItem('lagoon-' + key, v); } catch (e) { /* private window: keep it for this visit only */ } }
};

export function mount(root, { createWorld, LEVELS }, { createArt }, { createSound }) {
  const $ = s => root.querySelector(s);
  const canvas = $('canvas'), scoreEl = $('[data-score]'), over = $('[data-screen="over"]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(pointer: coarse)').matches, phone = touch && Math.min(screen.width, screen.height) <= 600;
  const art = createArt(canvas, calm), sound = createSound();
  const stop = new AbortController(), on = (el, type, fn, opt) => el.addEventListener(type, fn, { signal: stop.signal, ...opt });
  let world = null, state = 'ready', level = LEVELS[memory.get('level')] ? memory.get('level') : 'easy', best = 0, visible = false, frame = 0, last = 0, clock = 0, since = 0;

  // ready → flying ⇄ paused → crashed → over → flying
  const go = next => { state = next; since = 0; root.dataset.state = next; run(); };
  const showBest = () => root.querySelectorAll('[data-best]').forEach(e => { e.textContent = best; });
  const choose = next => {
    level = next; best = Math.max(0, parseInt(memory.get('best-' + level), 10) || 0);
    root.querySelectorAll('[data-level]').forEach(b => b.setAttribute('aria-pressed', b.dataset.level === level));
    if (state === 'ready') showBest();
    if (world) world.setLevel(level);
  };
  const showScore = () => { scoreEl.textContent = world.score; scoreEl.classList.remove('is-up'); if (!calm) { void scoreEl.offsetWidth; scoreEl.classList.add('is-up'); } };

  // On a phone the game takes the whole screen, so every tap counts and the page cannot slip away
  let full = false;
  const fill = yes => {
    if (full === yes || !phone) return;
    const section = root.parentElement;
    section.style.height = yes ? section.offsetHeight + 'px' : '';   // keeps the page the same length underneath
    full = yes; root.classList.toggle('is-full', yes); document.documentElement.classList.toggle('lagoon-open', yes); size();
  };
  const leave = () => { art.forget(); delete root.dataset.wait; world.reset(); go('ready'); showBest(); fill(false); root.scrollIntoView({ block: 'start', behavior: 'instant' }); art.draw(world, clock, 0); };

  const start = () => {
    fill(true); art.forget(); showBest(); world.start(touch); root.toggleAttribute('data-wait', touch); scoreEl.textContent = '0'; last = 0;
    document.fonts && document.fonts.load('30px Schoolbell').catch(() => {});
    go('flying'); root.focus({ preventScroll: true });
    const r = root.getBoundingClientRect();
    if (!full && (r.top < 72 || r.bottom > innerHeight)) root.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
  };
  const finish = () => {
    // The very first score is only a record once it took some flying
    const record = world.score > best && (best > 0 || world.score >= 5);
    if (world.score > best) { best = world.score; memory.set('best-' + level, best); }
    showBest(); $('[data-final]').textContent = world.score;
    over.dataset.record = record; root.dataset.played = ''; root.parentElement.dataset.played = '';
    if (record) { art.celebrate(3.5); sound.play('record'); }
    go('over'); $('[data-retry]').focus({ preventScroll: true });
  };
  const pause = () => { if (state === 'flying') go('paused'); };

  // One action for tap, click, space and arrow up
  const act = () => {
    if (state === 'flying') world.flap();
    else if (state === 'paused') { go('flying'); last = 0; world.flap(); }
    else if (state === 'ready' || (state === 'over' && since > 0.45)) start();
  };

  const tick = now => {
    frame = 0;
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0; last = now; clock += dt; since += dt;
    if (state !== 'paused') world.update(dt);
    for (const e of world.events) {
      art.react(e); if (e.type === 'flap') delete root.dataset.wait;
      if (e.type === 'pick' || e.type === 'pass') showScore();
      if (e.type === 'hit') go('crashed');
      sound.play({ skim: 'splash' }[e.type] || e.type);
    }
    world.events.length = 0;
    if (state === 'crashed' && since > 1.25) finish();
    art.draw(world, clock, dt);
    run();
  };
  // Only runs while someone can see it; with reduced motion the start screen is a still picture
  const run = () => { if (!frame && visible && state !== 'paused' && !(calm && state === 'ready' && last)) frame = requestAnimationFrame(tick); };

  const size = () => {
    const w = root.clientWidth, h = root.clientHeight; if (!w || !h) return;
    const tall = w / h < 0.95, busy = state === 'flying' || state === 'paused' || state === 'crashed';
    let H = !tall ? 640 : full ? Math.round(Math.min(1040, Math.max(760, 470 * h / w))) : 760;
    if (busy && world && (world.h > 700) === tall) H = world.h;   // the browser bar sliding away must not restart a flight
    const W = Math.round(w / h * H), dpr = Math.min(devicePixelRatio || 1, 2), scale = h * dpr / H;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    if (!world) world = createWorld(W, H, Math.random, level, touch);
    else if (H !== world.h && busy) { delete root.dataset.wait; world.resize(W, H); fill(false); go('ready'); return size(); }   // the phone was turned
    else world.resize(W, H);
    art.resize(W, H, scale); art.draw(world, clock, 0);
  };

  on(root, 'pointerdown', e => {
    if (e.button || e.target.closest('button')) return;
    if (state === 'flying' || state === 'paused') { e.preventDefault(); act(); }
  });
  on(root, 'click', e => { if (state === 'ready' && !e.target.closest('button, .lagoon__levels')) act(); });   // a click, not a touch, so the page can still be scrolled from here
  on(root, 'touchmove', e => { if (full) e.preventDefault(); }, { passive: false });
  on($('[data-leave]'), 'click', leave);
  on(root, 'contextmenu', e => { if (state === 'flying') e.preventDefault(); });
  on(root, 'animationend', e => { if (e.target === scoreEl) scoreEl.classList.remove('is-up'); });
  on(window, 'keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape') return pause();
    const space = e.code === 'Space', up = e.key === 'ArrowUp';
    if (!space && !up) return;
    if (state !== 'flying' && !onStage) return;   // scrolled away: the keys belong to the page again
    const el = document.activeElement, busy = el && el !== document.body && el !== root && (root.contains(el) || el.closest('a, button, input, textarea, select, summary'));
    if (state === 'flying' || state === 'paused' || state === 'crashed') { if (busy && space) return; e.preventDefault(); if (!e.repeat) act(); }
    else if (space && !busy && onStage) { e.preventDefault(); if (!e.repeat) act(); }   // before the game, only when it fills the screen
  });
  root.querySelectorAll('[data-level]').forEach(b => on(b, 'click', () => { memory.set('level', b.dataset.level); choose(b.dataset.level); if (state === 'ready') art.draw(world, clock, 0); }));
  on($('[data-start]'), 'click', start);
  on($('[data-retry]'), 'click', () => { if (state === 'over' && since > 0.25) start(); });
  on($('[data-sound]'), 'click', e => { const s = sound.toggle(); root.dataset.sound = s ? 'on' : 'off'; e.currentTarget.setAttribute('aria-pressed', s); if (state === 'flying') root.focus({ preventScroll: true }); });
  on(window, 'blur', pause);
  on(document, 'visibilitychange', () => { if (document.hidden) pause(); });

  let onStage = false;
  const eye = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting; onStage = e.intersectionRatio > 0.6;
    if (e.intersectionRatio < 0.35) pause();
    if (visible) { last = 0; run(); } else { cancelAnimationFrame(frame); frame = 0; }
  }, { threshold: [0, 0.35, 0.6, 1] });
  const ruler = new ResizeObserver(size);
  choose(level); size(); showBest(); eye.observe(root); ruler.observe(root);
  root.dataset.state = 'ready'; root.toggleAttribute('data-touch', touch);

  return { get world() { return world; }, get state() { return state; }, act, destroy() { fill(false); stop.abort(); eye.disconnect(); ruler.disconnect(); cancelAnimationFrame(frame); visible = false; sound.close(); } };
}
