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

// Texts the script writes itself; translated pages bring their own in #ui-text
const ui = Object.assign({
  sending: 'Sending…',
  slow: 'Still sending, this can take up to a minute. If you prefer, use:',
  ok: 'Thank you! Your message is on its way. I’ll get back to you soon.',
  fail: 'The message could not be sent from here. What you wrote is ready in your email:',
  hint: 'Your email app should open now. If it doesn’t, use:',
  app: 'Email app', gmail: 'Gmail', subject: 'Hello from your portfolio'
}, JSON.parse((document.getElementById('ui-text') || {}).textContent || '{}'));

// Contact form: open in a dialog, send through Web3Forms, then FormSubmit as a backup; if both fail, hand the message to the visitor's email
const dlg = document.getElementById('contact-form');
if (dlg && typeof dlg.showModal === 'function') {
  document.querySelectorAll('[data-contact]').forEach(btn => btn.addEventListener('click', e => { e.preventDefault(); dlg.showModal(); }));
  dlg.querySelector('[data-close]').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  const form = dlg.querySelector('form');
  const status = dlg.querySelector('.cform__status');
  const send = dlg.querySelector('button[type="submit"]');
  const mailBtn = dlg.querySelector('[data-mailto]');
  const address = mailBtn.getAttribute('href').replace('mailto:', '');

  const links = () => {
    const name = form.elements['name'].value.trim(), msg = form.elements['message'].value.trim();
    const body = (msg ? msg + '\n\n' : '') + (name ? '— ' + name : '');
    const q = (s, b) => s + '=' + encodeURIComponent(ui.subject) + (body ? '&body=' + encodeURIComponent(body) : '');
    return { app: 'mailto:' + address + '?' + q('subject'), gmail: 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(address) + '&' + q('su') };
  };
  const show = (cls, text, withLinks) => {
    status.className = 'cform__status' + (cls ? ' ' + cls : '');
    status.textContent = text;
    if (!withLinks) return;
    const url = links();
    ['app', 'gmail'].forEach(k => {
      const a = document.createElement('a');
      a.href = url[k]; a.textContent = ui[k];
      if (k === 'gmail') { a.target = '_blank'; a.rel = 'noopener'; }
      status.append(' ', a);
    });
  };

  // One try with one service. The Web3Forms key is public by design: it can only send to Natasha's own inbox.
  const post = async (url, data, wait) => {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), wait);
    try {
      const res = await fetch(url, { method: 'POST', headers: { Accept: 'application/json' }, body: data, signal: stop.signal });
      const reply = await res.json().catch(() => ({}));
      if (!res.ok || String(reply.success) !== 'true') throw new Error(reply.message || (reply.body || {}).message || 'status ' + res.status);
    } finally { clearTimeout(timer); }
  };
  const deliver = async () => {
    const key = form.dataset.key;
    if (key) {
      const data = new FormData();
      data.append('access_key', key);
      data.append('subject', form.elements['_subject'].value);
      data.append('from_name', form.elements['name'].value);
      ['name', 'email', 'message'].forEach(n => data.append(n, form.elements[n].value));
      try { return await post('https://api.web3forms.com/submit', data, 20000); }
      catch (err) { console.warn('Contact form, first service:', err.message); }
    }
    return post(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), new FormData(form), 40000);
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    send.disabled = true; show('', ui.sending);
    const slow = setTimeout(() => show('', ui.slow, true), 8000);
    if (form.elements['_honey'].value) { clearTimeout(slow); form.reset(); show('ok', ui.ok); send.disabled = false; return; } // filled in only by bots
    try {
      await deliver();
      clearTimeout(slow); form.reset(); show('ok', ui.ok);
    } catch (err) {
      console.warn('Contact form:', err.message);
      clearTimeout(slow); show('err', ui.fail, true);
    } finally { clearTimeout(slow); send.disabled = false; }
  });

  // "Send a direct email": open the visitor's email app, pre-filled, with Gmail as a second way
  mailBtn.addEventListener('click', () => { mailBtn.href = links().app; show('', ui.hint, true); });
}

// Language menu: remember the choice, close on outside click or Escape
const lang = document.querySelector('.lang');
if (lang) {
  document.addEventListener('click', e => { if (!lang.contains(e.target)) lang.open = false; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && lang.open) { lang.open = false; lang.querySelector('summary').focus(); } });
}

// What I do carousel: dots, click to jump, drag to scroll
document.querySelectorAll('[data-dots-for]').forEach(dots => {
  const list = document.getElementById(dots.dataset.dotsFor + '-list');
  if (!list) return;
  const dir = getComputedStyle(list).direction === 'rtl' ? -1 : 1;
  const build = () => {
    const n = list.scrollWidth - list.clientWidth < 4 ? 0 : Math.ceil(list.scrollWidth / list.clientWidth - 0.05);
    dots.innerHTML = '';
    for (let i = 0; i < n; i++) {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', 'Page ' + (i + 1));
      b.addEventListener('click', () => list.scrollTo({ left: dir * Math.min(i * list.clientWidth, list.scrollWidth - list.clientWidth) }));
      dots.appendChild(b);
    }
    update();
  };
  const update = () => {
    const btns = dots.children; if (!btns.length) return;
    const max = list.scrollWidth - list.clientWidth;
    const pos = Math.abs(list.scrollLeft);
    const i = pos >= max - 4 ? btns.length - 1 : Math.round(pos / list.clientWidth);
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
