// 4K clip only where the screen can show it.
// Hero: the still paints first; the looping clip loads after and fades in. Phones and reduced motion keep the still.
const hv = document.querySelector('#hero video');
if (hv && matchMedia('(min-aspect-ratio: 4/5)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  addEventListener('load', () => { hv.src = innerWidth * devicePixelRatio > 2200 ? 'assets/hero-loop-4k.mp4' : 'assets/hero-loop.mp4'; hv.addEventListener('playing', () => hv.classList.add('on'), { once: true }); hv.play().catch(() => {}); });
}
// Site bar turns solid once the page has moved. Photo-wall tiles pre-fill the quote form.
const bar = document.getElementById('bar'), stick = () => bar.classList.toggle('stuck', scrollY > 40);
addEventListener('scroll', stick, { passive: true }); stick();
for (const t of document.querySelectorAll('.tile[data-what]')) t.addEventListener('click', () => { const f = document.getElementById('qf'); if (!f) return; f.what.value = t.dataset.what; f.what.dispatchEvent(new Event('change')); });
// Before/after: the range input sets where the two pictures meet.
for (const ba of document.querySelectorAll('.ba')) { const r = ba.querySelector('input'); r.addEventListener('input', () => ba.style.setProperty('--pos', r.value + '%')); }

(() => {
// Quote form: no server. It writes the customer's text message and opens Messages with it.
const qf = document.getElementById('qf'), SMS = '+17273422977';
if (!qf) return;
const descLabels = { 'Boat': ['Make and length', 'For example: 24 ft bay boat, single outboard.'], 'Car or truck': ['Make and model', 'For example: full-size pickup, interior and exterior.'],
  'Semi truck': ['Truck and what it needs', 'For example: long-nose tractor, chrome and full cab interior.'], 'RV': ['Type and length', 'For example: 34 ft Class A, wash and wax.'],
  'Industrial vehicle or equipment': ['What it is and how many', 'For example: two wheel loaders and a dump truck.'], 'Trailer': ['Type and length', 'For example: 20 ft enclosed trailer.'],
  'Roof or house wash': ['Roof type and house size', 'For example: tile roof, single story, about 2,000 sq ft.'], 'Driveway or pressure washing': ['What needs washing', 'For example: two-car driveway and front walk.'] };
qf.what.addEventListener('change', () => { const d = descLabels[qf.what.value]; if (d) { document.getElementById('l-desc').textContent = d[0]; document.getElementById('h-desc').textContent = d[1]; } });
function check(el) {
  const ok = el.value.trim() !== '', box = el.closest('.f'), err = document.getElementById('e-' + el.name);
  box.classList.toggle('bad', !ok); err.hidden = ok;
  ok ? el.removeAttribute('aria-invalid') : el.setAttribute('aria-invalid', 'true');
  return ok;
}
const fields = ['what', 'desc', 'svc', 'where', 'name'].map(n => qf[n]);
fields.forEach(el => el.addEventListener('blur', () => { if (el.closest('.f').classList.contains('bad')) check(el); }));
function smsLink(body) { return 'sms:' + SMS + '?&body=' + encodeURIComponent(body); }
qf.addEventListener('submit', e => {
  e.preventDefault();
  const bad = fields.filter(el => !check(el));
  if (bad.length) { bad[0].focus(); return; }
  const body = `Quote request for K.M. Marine Detailing\n${qf.what.value}: ${qf.desc.value.trim()}\nService: ${qf.svc.value}\nLocation: ${qf.where.value.trim()}\nName: ${qf.name.value.trim()}\nPhotos attached.`;
  document.getElementById('msg').value = body;
  document.getElementById('again').href = smsLink(body);
  const done = document.getElementById('done'); done.hidden = false; done.focus({ preventScroll: true }); done.scrollIntoView({ block: 'nearest' });
  document.getElementById('again').click();   // goes through the link so it can be cancelled in tests
});
document.getElementById('copy').addEventListener('click', async () => {
  const m = document.getElementById('msg'), out = document.getElementById('copied');
  try { await navigator.clipboard.writeText(m.value); out.textContent = 'Copied.'; }
  catch { m.select(); out.textContent = 'Select the text and copy it.'; }
});
// Links from other pages can pre-choose what needs work: index.html?what=RV#quote
const pre = new URLSearchParams(location.search).get('what');
if (pre && [...qf.what.options].some(o => o.value === pre)) { qf.what.value = pre; qf.what.dispatchEvent(new Event('change')); }
})();

// Motion: blocks rise in as they enter the screen, pictures wipe open, big photos drift with the scroll.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  const mark = (sel, cls) => { for (const el of document.querySelectorAll(sel)) { const i = [...el.parentElement.children].indexOf(el); el.style.setProperty('--d', Math.min(i, 6) * 0.07 + 's'); el.classList.add(cls); io.observe(el); } };
  mark('.sec h2, .sec .intro, .feat .txt, .steps li, .rows li, .faq, .band, .plans > *, .ba, .routes li, .bleed figcaption > *, .prose, .towns li, .filters, .appband p', 'rv');
  mark('.feat .pic, .wall .tile, .doors .tile, .photos figure, .appband .phone', 'wipe');
  const movers = [...document.querySelectorAll('.bleed img, .page-hero img, .sec.photo > img.bg, .marq div, .reel .row')];
  for (const m of movers) if (m.tagName === 'IMG') m.classList.add('drift');
  let queued = false;
  const move = () => { queued = false; const vh = innerHeight;
    for (const m of movers) { const r = m.closest('.bleed, .page-hero, .sec.photo, .marq, .reel').getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) continue;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      m.tagName === 'IMG' ? m.style.setProperty('--y', ((p - .5) * 12).toFixed(2) + '%') : m.style.setProperty('--p', p.toFixed(4)); } };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(move); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); move();
})();

// Offline copy of the site and the booking app.
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
