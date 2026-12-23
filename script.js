// Word-by-word reveal for the statement, driven by scroll position
const statement = document.querySelector('[data-reveal]');
if (statement) {
  const words = statement.textContent.trim().split(/\s+/);
  statement.innerHTML = words.map(w => `<span class="w">${w}</span>`).join(' ');
  const spans = statement.querySelectorAll('.w');

  const update = () => {
    const r = statement.getBoundingClientRect();
    const vh = window.innerHeight;
    // 0 when the text enters the bottom of the screen, 1 when it reaches about a third from the top
    const progress = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75)));
    const lit = Math.round(progress * spans.length);
    spans.forEach((s, i) => s.classList.toggle('on', i < lit));
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

// Gentle fade-in for sections
const targets = document.querySelectorAll('.work__item, .services li, .about__grid, .exp__item, .contact');
targets.forEach(el => el.classList.add('fade'));
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  });
}, { threshold: 0.15 });
targets.forEach(el => io.observe(el));

// Stagger the hero title's words and doodles
document.querySelectorAll('.hero__title--doodle .w, .hero__title--doodle .dd, .hero__tag').forEach((el, i) => el.style.setProperty('--i', i));

// Contact form: open in a dialog, send through FormSubmit, show the result
const dlg = document.getElementById('contact-form');
if (dlg && typeof dlg.showModal === 'function') {
  document.querySelectorAll('[data-contact]').forEach(btn => btn.addEventListener('click', e => { e.preventDefault(); dlg.showModal(); }));
  dlg.querySelector('[data-close]').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  const form = dlg.querySelector('form');
  const status = dlg.querySelector('.cform__status');
  const send = dlg.querySelector('.cform__send');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    send.disabled = true; status.className = 'cform__status'; status.textContent = 'Sending…';
    try {
      const res = await fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
      const data = await res.json().catch(() => ({}));
      const ok = res.ok && String(data.success) === 'true';
      if (!ok) { console.warn('Form service response:', res.status, data); throw new Error(data.message || 'failed'); }
      form.reset(); status.classList.add('ok'); status.textContent = 'Thank you! Your message is on its way. I’ll get back to you soon.';
    } catch (err) {
      status.classList.add('err');
      status.textContent = /activat/i.test(err.message)
        ? 'The form is being switched on. For now, please use “Send a direct email”.'
        : 'Your message could not be sent. Please use “Send a direct email” instead.';
    } finally { send.disabled = false; }
  });
}

// "Send a direct email": open the visitor's email app, pre-filled with what they typed
const mailBtn = document.querySelector('[data-mailto]');
if (mailBtn) mailBtn.addEventListener('click', e => {
  const f = mailBtn.closest('form');
  const el = f.elements, name = el['name'].value.trim(), msg = el['message'].value.trim();
  const subject = 'Hello from your portfolio';
  const body = (msg ? msg + '\n\n' : '') + (name ? '— ' + name : '');
  mailBtn.href = 'mailto:pajanatasha@gmail.com?subject=' + encodeURIComponent(subject) + (body ? '&body=' + encodeURIComponent(body) : '');
});

// What I do carousel: dots, click to jump, drag to scroll
document.querySelectorAll('[data-dots-for]').forEach(dots => {
  const list = document.getElementById(dots.dataset.dotsFor + '-list');
  if (!list) return;
  const build = () => {
    const n = list.scrollWidth - list.clientWidth < 4 ? 0 : Math.ceil(list.scrollWidth / list.clientWidth - 0.05);
    dots.innerHTML = '';
    for (let i = 0; i < n; i++) {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', 'Page ' + (i + 1));
      b.addEventListener('click', () => list.scrollTo({ left: Math.min(i * list.clientWidth, list.scrollWidth - list.clientWidth) }));
      dots.appendChild(b);
    }
    update();
  };
  const update = () => {
    const btns = dots.children; if (!btns.length) return;
    const max = list.scrollWidth - list.clientWidth;
    const i = list.scrollLeft >= max - 4 ? btns.length - 1 : Math.round(list.scrollLeft / list.clientWidth);
    [...btns].forEach((b, k) => b.classList.toggle('on', k === i));
  };
  list.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', build);
  build();
  // drag with the mouse
  let down = false, startX = 0, startLeft = 0, moved = false;
  list.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; startX = e.clientX; startLeft = list.scrollLeft; });
  window.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - startX; if (Math.abs(dx) > 4) { moved = true; list.classList.add('dragging'); } list.scrollLeft = startLeft - dx; });
  window.addEventListener('pointerup', () => { if (!down) return; down = false; list.classList.remove('dragging'); if (moved) { const w = list.querySelector('li').getBoundingClientRect().width + 32; list.scrollTo({ left: Math.round(list.scrollLeft / w) * w }); } });
});

// Highlight the nav link of the section in view
(() => {
  const links = [...document.querySelectorAll('.nav__links a[href^="#"]')];
  const map = new Map();
  links.forEach(a => { const sec = document.querySelector(a.getAttribute('href')); if (sec) map.set(sec, a); });
  const tools = document.getElementById('tools'); const services = document.getElementById('services');
  if (tools && services && map.get(services)) map.set(tools, map.get(services));
  if (!map.size) return;
  const setActive = a => links.forEach(l => { const on = l === a; l.classList.toggle('is-active', on); on ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'); });
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) setActive(map.get(e.target)); });
  }, { rootMargin: '-45% 0px -50% 0px' });
  map.forEach((_, sec) => io.observe(sec));
  window.addEventListener('scroll', () => { if (window.scrollY < 200) setActive(null); }, { passive: true });
})();
