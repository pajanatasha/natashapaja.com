// HooP case study: numbers count up, tablet films play while visible, big diagrams zoom and move in place, the chart draws itself.
(() => {
  const words = {
    en: ['Play', 'Pause', 'Zoom in', 'Zoom out', 'Show everything'],
    sq: ['Luaj', 'Pauzë', 'Zmadho', 'Zvogëlo', 'Shfaq të gjithën'],
    it: ['Riproduci', 'Pausa', 'Ingrandisci', 'Riduci', 'Mostra tutto'],
    de: ['Abspielen', 'Pause', 'Vergrößern', 'Verkleinern', 'Alles anzeigen'],
    fr: ['Lire', 'Pause', 'Agrandir', 'Réduire', 'Tout afficher'],
    es: ['Reproducir', 'Pausar', 'Ampliar', 'Reducir', 'Mostrar todo'],
    pt: ['Reproduzir', 'Pausar', 'Ampliar', 'Reduzir', 'Mostrar tudo'],
    ar: ['تشغيل', 'إيقاف مؤقت', 'تكبير', 'تصغير', 'عرض الكل']
  };
  const [PLAY, PAUSE, IN, OUT, ALL] = words[document.documentElement.lang] || words.en;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const still = calm || (navigator.connection || {}).saveData;
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const button = (cls, label, d) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.setAttribute('aria-label', label); b.title = label; b.innerHTML = svg(d); return b; };
  const once = (els, threshold, run) => { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); run(e.target); } }), { threshold }); els.forEach(el => io.observe(el)); };

  // 0 → 100+
  if (!calm) {
    const nums = [...document.querySelectorAll('.kpi__num')];
    nums.forEach(el => { el.dataset.end = el.textContent.trim(); el.setAttribute('aria-label', el.dataset.end); el.setAttribute('role', 'img'); el.textContent = '0'; });
    once(nums, .6, el => {
      const end = parseInt(el.dataset.end, 10), tail = el.dataset.end.replace(/^\d+/, ''), t0 = performance.now(), ms = 1300 + Math.min(end, 100) * 7;
      const step = t => {
        const p = Math.max(0, Math.min(1, (t - t0) / ms));
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + (p === 1 ? tail : '');
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  // Tablets: loaded near the screen, playing only while visible; the button lets the visitor stop or start them.
  document.querySelectorAll('.pad video').forEach(v => {
    const b = button('pad__btn', PLAY, 'M8 5v14l11-7z'); let held = still, seen = false;
    v.muted = true; v.after(b);
    const load = () => { if (!v.src) v.src = v.dataset.film; };
    const go = () => { if (seen && !held && !v.closest('.is-live')) { load(); v.play().catch(() => {}); } else v.pause(); };
    const paint = () => { const on = !v.paused; b.innerHTML = svg(on ? 'M7 5h3.500v14H7zM13.500 5H17v14h-3.500z' : 'M8 5v14l11-7z'); b.title = on ? PAUSE : PLAY; b.setAttribute('aria-label', b.title); };
    v.addEventListener('live:film', go);
    v.addEventListener('play', paint); v.addEventListener('pause', paint);
    const flip = () => { held = !v.paused; seen = true; go(); };
    b.addEventListener('click', flip); v.addEventListener('click', flip);
    if (!still) { const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); load(); } }, { rootMargin: '400px 0px' }); near.observe(v); }
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }, { threshold: .35 }).observe(v);
  });

  // The match chart draws itself.
  if (!calm) { const charts = [...document.querySelectorAll('.cs__chart')]; charts.forEach(c => c.classList.add('waits')); once(charts, .5, c => c.classList.add('draws')); }

  // Diagrams: zoom and move inside their own frame. Page scrolling stays free until the picture is enlarged.
  document.querySelectorAll('.shot--zoom').forEach(box => {
    const img = box.querySelector('img'), bar = document.createElement('div'), pts = new Map();
    let k = 1, x = 0, y = 0, last = null, moved = 0;
    const full = () => box.clientWidth * img.getAttribute('height') / img.getAttribute('width');
    const min = () => { const m = box.clientHeight / full(); return m > .97 ? 1 : m; };
    const max = () => Math.max(4, img.naturalWidth / box.clientWidth || 4);
    const plus = button('', IN, 'M12 5v14M5 12h14'), minus = button('', OUT, 'M5 12h14'), all = button('', ALL, 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5');
    bar.className = 'zoombar'; bar.append(minus, plus, all); box.append(bar); box.tabIndex = 0;
    const draw = smooth => {
      const w = box.clientWidth, h = box.clientHeight, W = w * k, H = Math.max(full(), h) * k, low = min();
      x = W < w ? (w - W) / 2 : Math.min(0, Math.max(w - W, x)); y = H <= h + 1 ? 0 : Math.min(0, Math.max(h - H, y));
      img.style.transition = smooth && !calm ? 'transform .35s cubic-bezier(.2,.8,.2,1)' : 'none';
      img.style.transform = k === 1 && !y ? '' : `translate(${x}px,${y}px) scale(${k})`;
      box.classList.toggle('is-zoomed', k > 1); box.classList.toggle('can-move', k === 1 && low < 1); minus.disabled = all.disabled = k <= low + .001; plus.disabled = k >= max() - .01;
    };
    const zoom = (to, cx = box.clientWidth / 2, cy = box.clientHeight / 2, smooth = true) => { to = Math.max(min(), Math.min(max(), to)); x = cx - (cx - x) * to / k; y = cy - (cy - y) * to / k; k = to; draw(smooth); };
    const at = e => { const r = box.getBoundingClientRect(); return [e.clientX - r.left - box.clientLeft, e.clientY - r.top - box.clientTop]; };
    plus.addEventListener('click', () => zoom(k * 1.7)); minus.addEventListener('click', () => zoom(k / 1.7)); all.addEventListener('click', () => zoom(min()));
    box.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoom(k * Math.exp(-e.deltaY * .01), ...at(e), false); }, { passive: false });
    box.addEventListener('pointerdown', e => { if (e.target.closest('.zoombar') || e.button) return; pts.set(e.pointerId, at(e)); last = null; if (pts.size === 1) moved = 0; if (k > 1 || pts.size > 1 || e.pointerType === 'mouse') box.setPointerCapture(e.pointerId); });
    box.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      const [px, py] = pts.get(e.pointerId), p = at(e); pts.set(e.pointerId, p);
      if (pts.size === 2) {
        const [a, b] = [...pts.values()], gap = Math.hypot(a[0] - b[0], a[1] - b[1]), mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        if (last) { x += mid[0] - last.mid[0]; y += mid[1] - last.mid[1]; zoom(k * gap / last.gap, ...mid, false); }
        last = { gap, mid }; moved = 99; return;
      }
      moved += Math.abs(p[0] - px) + Math.abs(p[1] - py);
      if (k > 1 || (min() < 1 && e.pointerType === 'mouse')) { x += p[0] - px; y += p[1] - py; box.classList.add('is-moving'); draw(false); }
    });
    const up = e => { if (!pts.delete(e.pointerId)) return; last = null; box.classList.remove('is-moving'); if (e.type === 'pointerup' && moved < 6 && k <= 1 && e.pointerType === 'mouse') zoom(2.4, ...at(e)); };
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    img.addEventListener('dragstart', e => e.preventDefault());
    box.addEventListener('dblclick', e => { if (!e.target.closest('.zoombar') && k > 1) zoom(k * 1.7, ...at(e)); });
    box.addEventListener('keydown', e => {
      const s = 60, m = { ArrowLeft: [s, 0], ArrowRight: [-s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }[e.key];
      if (e.key === '+' || e.key === '=') zoom(k * 1.7); else if (e.key === '-') zoom(k / 1.7); else if (e.key === '0' || (e.key === 'Escape' && k > 1)) zoom(e.key === '0' ? min() : 1);
      else if (m && (k > 1 || (min() < 1 && m[1]))) { x += m[0]; y += m[1]; draw(true); } else return;
      e.preventDefault();
    });
    new ResizeObserver(() => draw(false)).observe(box);
  });
})();
