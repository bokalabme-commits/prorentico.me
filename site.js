// Web3Forms ključ za info@prorentico.me. Javan je po namjeni, nije lozinka.
const KLJUC = 'd3cdd474-4f8a-499f-929f-0b4c9fafcb92';
const GA = 'G-Y93TTBC9VL';
const $ = s => document.querySelector(s);

// Meni je providan samo na samom vrhu početne
function zaglavlje() { $('.top').classList.toggle('solid', !$('.hero') || scrollY > 10); }
addEventListener('scroll', zaglavlje, { passive: true });
zaglavlje();

const meni = $('.menu'); // zatvara se poslije izbora i na Escape
meni.addEventListener('click', e => { if (e.target.closest('a')) meni.open = false; });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && meni.open) { meni.open = false; meni.firstElementChild.focus(); } });

// Kartice se listaju u krug: kartica sa jednog kraja seli se na drugi, a pomak se poravna da se to ne vidi
function preseli(n, smjer, korak) {
  const x = n.scrollLeft;
  if (smjer > 0) n.append(n.firstElementChild); else n.prepend(n.lastElementChild);
  n.scrollTo({ left: x - smjer * korak, behavior: 'instant' });
}
function mjere(n) {
  const korak = n.children[1].offsetLeft - n.children[0].offsetLeft;
  return [korak, Math.round((n.scrollWidth - n.clientWidth) / korak)];
}
function listaj(n, smjer) {
  const [korak, zadnja] = mjere(n), x = n.scrollLeft / korak;
  let cilj = (smjer > 0 ? Math.ceil(x - 0.05) : Math.floor(x + 0.05)) + smjer; // brzi klikovi se sabiraju
  if (cilj < 0 || cilj > zadnja) { preseli(n, smjer, korak); cilj -= smjer; }
  n.scrollTo({ left: cilj * korak });
}
document.addEventListener('click', e => {
  const b = e.target.closest('.strelica');
  if (b) listaj(b.parentElement.querySelector('.niz'), +b.value);
});
document.addEventListener('keydown', e => {
  const smjer = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (smjer && e.target.matches('.niz')) { e.preventDefault(); listaj(e.target, smjer); }
});
// Prije prevlačenja prstom obezbijedi po jednu karticu sa obje strane
document.addEventListener('touchstart', e => {
  const n = e.target.closest('.niz');
  if (!n) return;
  const [korak, zadnja] = mjere(n), x = n.scrollLeft / korak;
  if (zadnja < 2) return;
  if (x < 0.5) preseli(n, -1, korak); else if (x > zadnja - 0.5) preseli(n, 1, korak);
}, { passive: true });

// Google Analytics se učitava tek poslije pristanka
function ukljuciGA() {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', GA);
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA;
  document.head.append(s);
}
let izbor = null;
try { izbor = localStorage.getItem('kolacici'); } catch {}
const traka = $('#kolacici');
if (izbor === 'da') ukljuciGA();
traka.hidden = izbor !== null;
$('#kolacici-otvori').addEventListener('click', () => { traka.hidden = false; traka.querySelector('button').focus(); });
traka.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  try { localStorage.setItem('kolacici', b.value); } catch {}
  traka.hidden = true;
  if (b.value === 'da') { if (!window.gtag) ukljuciGA(); return; }
  if (!window.gtag) return;
  // povučen pristanak: zaustavi mjerenje i obriši postojeće kolačiće
  window['ga-disable-' + GA] = true;
  for (const c of document.cookie.split('; ')) {
    const n = c.split('=')[0];
    if (n.startsWith('_ga')) for (const d of ['', '; domain=.' + location.hostname.replace(/^www\./, '')]) document.cookie = n + '=; max-age=0; path=/' + d;
  }
  location.reload();
});

// Mjerenje: klik na telefon; poslata forma se mjeri u posalji()
document.addEventListener('click', e => { if (e.target.closest('a[href^="tel:"]')) window.gtag?.('event', 'phone_click'); });

// Forme: provjera polja, pa slanje preko Web3Forms na info@prorentico.me
function greska(polje, tekst) {
  const mjesto = polje.closest('form > div');
  mjesto.querySelector('.err')?.remove();
  if (!tekst) { polje.removeAttribute('aria-invalid'); polje.removeAttribute('aria-describedby'); return; }
  const p = Object.assign(document.createElement('p'), { className: 'err', id: polje.id + '-greska', textContent: tekst });
  polje.setAttribute('aria-invalid', 'true');
  polje.setAttribute('aria-describedby', p.id);
  mjesto.append(p);
}
function ispravno(p) {
  if (p.type === 'checkbox') return p.checked;
  p.value = p.value.trim();
  if (p.name === 'telefon') return /^\+?[0-9 ()\/.\-]{6,30}$/.test(p.value) && p.value.replace(/\D/g, '').length >= 6;
  if (p.name === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(p.value) && p.validity.valid;
  if (p.name === 'poruka') return p.value.length <= 3000;
  return p.value.length >= 2 && p.value.length <= 100;
}
function obavijest(forma, tekst) {
  forma.querySelector('.alert')?.remove();
  if (!tekst) return;
  const p = Object.assign(document.createElement('p'), { className: 'alert full', tabIndex: -1, textContent: tekst });
  p.setAttribute('role', 'alert');
  forma.prepend(p);
  p.focus();
}
async function posalji(forma) {
  const polja = [...forma.querySelectorAll('[data-err]')];
  const losa = polja.filter(p => !ispravno(p));
  for (const p of polja) greska(p, losa.includes(p) ? p.dataset.err : '');
  obavijest(forma, losa.length ? forma.dataset.ispravi : '');
  if (losa.length) return;

  const v = Object.fromEntries(new FormData(forma)), dugme = forma.querySelector('button');
  const ime = [v.ime, v.prezime].filter(Boolean).join(' ');
  dugme.disabled = true;
  try {
    if (!v.website) { // skriveno polje popunjavaju samo roboti
      const r = await fetch(forma.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        signal: AbortSignal.timeout(20000),
        body: JSON.stringify({
          access_key: KLJUC, from_name: 'ProRentico sajt', email: v.email, // Reply ide na ovaj email
          subject: v.vrsta ? `Upit za procjenu: ${v.vrsta}, ${v.lokacija}` : `Upit sa sajta: ${ime}`,
          'Ime i prezime': ime, Telefon: v.telefon,
          ...(v.vrsta && { 'Vrsta nekretnine': v.vrsta, Lokacija: v.lokacija }),
          Poruka: v.poruka || '(bez poruke)',
          'Jezik stranice': document.documentElement.lang === 'en' ? 'engleski' : 'crnogorski',
          Saglasnost: 'Da',
        }),
      });
      if (!r.ok || !(await r.json()).success) throw new Error('Web3Forms ' + r.status);
      window.gtag?.('event', 'generate_lead');
    }
    const hvala = forma.nextElementSibling;
    forma.remove();
    hvala.hidden = false;
    hvala.focus();
  } catch (e) {
    console.error('Upit nije poslat:', e);
    dugme.disabled = false;
    obavijest(forma, forma.dataset.slanje);
  }
}
for (const f of document.forms) {
  f.noValidate = true;
  f.addEventListener('submit', e => { e.preventDefault(); if (!f.querySelector('button').disabled) posalji(f); });
}
