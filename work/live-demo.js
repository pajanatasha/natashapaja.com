// One screen, two ways: watch the prepared film or use the real product inside the same frame.
// <div class="pad" data-live="https://demo" data-live-lang="en"> … <video> … </div>
(() => {
  const WORDS = {
    en: ['Watch the demo', 'Try it yourself', 'Opening the demo…', 'The first opening can take up to a minute.', 'Sample data. Nothing is paid or sent.', 'The demo is not answering right now.', 'Try again', 'HooP, working demo'],
    sq: ['Shiko demon', 'Provoje vetë', 'Demoja po hapet…', 'Hapja e parë mund të zgjasë deri në një minutë.', 'Të dhëna shembull. Asgjë nuk paguhet dhe nuk dërgohet.', 'Demoja nuk po përgjigjet tani.', 'Provo përsëri', 'HooP, demo që punon'],
    it: ['Guarda la demo', 'Provala tu', 'La demo si sta aprendo…', 'La prima apertura può richiedere fino a un minuto.', 'Dati di esempio. Niente viene pagato o inviato.', 'La demo non risponde in questo momento.', 'Riprova', 'HooP, demo funzionante'],
    de: ['Demo ansehen', 'Selbst ausprobieren', 'Die Demo wird geöffnet…', 'Das erste Öffnen kann bis zu einer Minute dauern.', 'Beispieldaten. Nichts wird bezahlt oder gesendet.', 'Die Demo antwortet gerade nicht.', 'Erneut versuchen', 'HooP, funktionierende Demo'],
    fr: ['Voir la démo', 'Essayer moi-même', 'La démo s’ouvre…', 'La première ouverture peut prendre jusqu’à une minute.', 'Données fictives. Rien n’est payé ni envoyé.', 'La démo ne répond pas pour le moment.', 'Réessayer', 'HooP, démo fonctionnelle'],
    es: ['Ver la demo', 'Probarla yo mismo', 'La demo se está abriendo…', 'La primera vez puede tardar hasta un minuto.', 'Datos de ejemplo. No se paga ni se envía nada.', 'La demo no responde en este momento.', 'Reintentar', 'HooP, demo que funciona'],
    pt: ['Ver a demo', 'Experimentar', 'A demo está a abrir…', 'A primeira abertura pode demorar até um minuto.', 'Dados de exemplo. Nada é pago nem enviado.', 'A demo não está a responder neste momento.', 'Tentar novamente', 'HooP, demo funcional'],
    ar: ['شاهد العرض', 'جرّبه بنفسك', 'يتم فتح العرض…', 'قد يستغرق الفتح الأول حتى دقيقة.', 'بيانات تجريبية. لا يُدفع ولا يُرسل أي شيء.', 'العرض لا يستجيب الآن.', 'حاول مجددًا', 'HooP، عرض تفاعلي']
  };
  const w = WORDS[document.documentElement.lang] || WORDS.en;
  document.querySelectorAll('[data-live]').forEach(pad => {
    const url = new URL(pad.dataset.live, location.href).href, name = pad.dataset.liveName, still = 'liveStatic' in pad.dataset, langs = (pad.dataset.liveLangs || 'en fr').split(' '), home = new URL(url).origin, screen = pad.querySelector('.pad__screen'), video = pad.querySelector('video');
    const bar = document.createElement('div'); bar.className = 'livebar';
    bar.innerHTML = `<div class="livebar__pick" role="group"><button type="button" aria-pressed="true">${w[0]}</button><button type="button" aria-pressed="false">${w[1]}</button></div><p class="livebar__note" role="status">${w[4]}</p>`;
    pad.before(bar);
    const [film, live] = bar.querySelectorAll('button'), note = bar.querySelector('.livebar__note');
    let frame = null, ready = false, want = false, timer = 0, slow = 0, run = 0;
    const wake = () => still ? Promise.resolve() : fetch(new URL('/healthz', url), { mode: 'no-cors', cache: 'no-store' });
    const size = () => { if (!frame) return; const box = screen.clientWidth, W = box < 700 ? 390 : 1200, k = box / W; frame.style.width = W + 'px'; frame.style.height = Math.ceil(screen.clientHeight / k) + 'px'; frame.style.transform = `scale(${k})`; };
    const wait = document.createElement('div'); wait.className = 'livewait'; wait.hidden = true; screen.append(wait);
    const small = () => pad.classList.toggle('is-small', screen.clientWidth < 700);
    const show = () => {
      const on = want && ready; pad.classList.toggle('is-live', on); film.setAttribute('aria-pressed', String(!want)); live.setAttribute('aria-pressed', String(want));
      wait.hidden = !want || ready; if (frame) { frame.inert = !on; size(); }
      if (on) video.pause(); else { video.dispatchEvent(new Event('live:film')); }
    };
    const fail = () => { clearTimeout(timer); clearTimeout(slow); run++; frame?.remove(); frame = null; wait.innerHTML = `<span>${w[5]}</span><button type="button">${w[6]}</button>`; wait.querySelector('button').onclick = open; };
    async function open() {
      const me = ++run; wait.innerHTML = `<i></i><span>${w[2]}</span>`; clearTimeout(slow); slow = setTimeout(() => { if (me === run && !ready && !still) wait.querySelector('span').textContent = `${w[2]} ${w[3]}`; }, 3500);
      clearTimeout(timer); timer = setTimeout(() => { if (me === run && !ready) fail(); }, 110000);
      for (let i = 0; i < 6; i++) { try { await wake(); break; } catch { await new Promise(r => setTimeout(r, 3000)); } if (me !== run) return; }
      if (me !== run) return;
      frame = document.createElement('iframe'); frame.className = 'liveframe'; frame.title = name ? w[7].replace('HooP', name) : w[7]; frame.allow = 'clipboard-write'; frame.inert = true;
      frame.src = `${url}?lang=${langs.includes(document.documentElement.lang) ? document.documentElement.lang : 'en'}`; screen.append(frame); size();
    }
    addEventListener('message', e => { if (!frame || e.source !== frame.contentWindow || e.origin !== home || (e.data?.hoop !== 'ready' && e.data?.demo !== 'ready')) return; ready = true; clearTimeout(timer); clearTimeout(slow); show(); });
    live.addEventListener('click', () => { if (want) return; want = true; if (!frame) open(); show(); bar.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
    film.addEventListener('click', () => { want = false; show(); video.play().catch(() => {}); });
    video.addEventListener('play', () => { if (pad.classList.contains('is-live')) video.pause(); });
    new ResizeObserver(() => { small(); size(); }).observe(screen);
    document.querySelectorAll('[data-live-open]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); live.getAttribute('aria-pressed') === 'true' ? bar.scrollIntoView({ block: 'start', behavior: 'smooth' }) : live.click(); }));
    // The free server sleeps: wake it while the visitor is still reading.
    wake().catch(() => {});
  });
})();
