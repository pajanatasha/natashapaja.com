// Social Atlas case study: the numbers count up, the films play while visible, and each device can open the real website.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const still = calm || (navigator.connection || {}).saveData;
  if (!('IntersectionObserver' in window)) return;

  // 0 → x
  if (!calm) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const el = e.target, end = +el.dataset.end, t0 = performance.now(), ms = 1100 + end * 60;
      const step = t => {
        const p = Math.min(1, (t - t0) / ms);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }), { threshold: .6 });
    document.querySelectorAll('.kpi__num').forEach(el => {
      el.dataset.end = el.textContent.trim();
      el.textContent = '0';
      io.observe(el);
    });
  }

  // films: loaded near the screen, played only while visible
  if (!still) {
    const near = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      near.unobserve(e.target);
      const v = e.target; v.src = v.dataset.film;
      new IntersectionObserver(([x]) => {
        v.dataset.seen = x.isIntersecting ? '1' : '';
        if (x.isIntersecting && !v.closest('.is-open')) v.play().catch(() => {}); else v.pause();
      }, { threshold: .3 }).observe(v);
    }), { rootMargin: '400px 0px' });
    document.querySelectorAll('video[data-film]').forEach(v => { v.muted = true; near.observe(v); });
  }

  // devices: the link opens the real website inside the frame (small screens: in a new tab)
  const small = () => innerWidth < 760, own = e => small() || e.metaKey || e.ctrlKey || e.shiftKey;
  const device = (dev, changed = () => {}) => {
    const link = dev.querySelector('.dev__try'), screen = dev.querySelector('.dev__screen'), video = dev.querySelector('video');
    const w = +dev.dataset.w; let frame;
    const fit = () => {
      if (!frame) return;
      const k = screen.clientWidth / w;
      frame.style.width = w + 'px'; frame.style.height = Math.ceil(screen.clientHeight / k) + 'px'; frame.style.transform = `scale(${k})`;
    };
    const close = () => { if (!frame) return; frame.remove(); frame = null; dev.classList.remove('is-open', 'is-ready'); if (video.dataset.seen) video.play().catch(() => {}); changed(); };
    const open = () => {
      if (frame) return;
      frame = document.createElement('iframe');
      frame.title = 'Social Atlas of Tirana'; frame.lang = 'en';
      frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads');
      frame.allow = 'autoplay';
      frame.addEventListener('load', () => { dev.classList.add('is-ready'); video.pause(); }, { once: true });
      frame.src = link ? link.href : dev.dataset.url; dev.classList.add('is-open'); screen.append(frame); fit(); changed();
    };
    if (link) link.addEventListener('click', e => { if (own(e)) return; e.preventDefault(); frame ? close() : open(); });
    screen.addEventListener('click', () => { if (!small()) open(); });
    new ResizeObserver(fit).observe(screen);
    return { open, close, get isOpen() { return !!frame; } };
  };
  document.querySelectorAll('.dev[data-live]').forEach(d => { if (!d.closest('.phones')) device(d); });

  // the phones share one button
  const bar = document.querySelector('[data-live-all]');
  if (bar) {
    const phones = [...document.querySelectorAll('.phones .dev')].map(d => device(d, () => bar.classList.toggle('is-open', phones.some(p => p.isOpen))));
    bar.querySelector('a').addEventListener('click', e => { if (own(e)) return; e.preventDefault(); const back = phones.some(p => p.isOpen); phones.forEach(p => back ? p.close() : p.open()); });
  }
})();
