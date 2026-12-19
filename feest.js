const $ = id => document.getElementById(id);
const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const klem = (v, a, b) => Math.max(a, Math.min(b, v));
const tussen = (a, b, t) => a + (b - a) * t;
const zacht = t => t * t * (3 - 2 * t);
// Vaste "willekeur": het landschap ziet er bij elke grootte hetzelfde uit
const toeval = zaad => () => {
  zaad = zaad + 0x6D2B79F5 | 0;
  let t = Math.imul(zaad ^ zaad >>> 15, 1 | zaad);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
const r1 = v => v.toFixed(1);
const lijn = punten => 'M' + punten.map(p => r1(p[0]) + ' ' + r1(p[1])).join('L');

/* ---------- Landschap ---------- */

// Berg in affichestijl: een zigzaggende graat scheidt de lichte van de donkere kant
function berg({ x, top, voet, links, rechts, licht, schaduw, zaad }) {
  const r = toeval(zaad), n = 9, h = voet - top;
  const helling = (kant, breed) => Array.from({ length: n }, (_, i) => {
    const f = (i + 1) / n;
    return [x + kant * breed * (f ** 0.92 + (f < 1 ? (r() - 0.5) * 0.09 : 0)), top + h * (f + (f < 1 ? (r() - 0.5) * 0.06 : 0))];
  });
  const L = helling(-1, links), R = helling(1, rechts);
  const graat = Array.from({ length: n }, (_, i) => {
    const f = (i + 1) / n;
    return [x + (i % 2 ? 1 : -1) * (0.03 + 0.07 * f) * links - 0.1 * f * links, top + h * f];
  });
  const punt = [x, top];
  let rotsen = '', vegen = '';
  for (let i = 0; i < n - 2; i++) {
    const [gx, gy] = graat[i], f = (i + 1) / n;
    if (i % 2) rotsen += lijn([[gx, gy], [gx + rechts * f * (0.35 + r() * 0.25), gy + h * (0.2 + r() * 0.14)], [gx + rechts * f * 0.12, gy + h * 0.15], graat[i + 1]]) + 'Z';
    else vegen += lijn([[gx, gy], [gx - links * f * (0.35 + r() * 0.3), gy + h * (0.2 + r() * 0.12)], [gx - links * f * 0.1, gy + h * 0.14], graat[i + 1]]) + 'Z';
  }
  return `<path d="${lijn([punt, ...L, ...graat.slice().reverse()])}Z" fill="${schaduw}"/><path d="${lijn([punt, ...R, ...graat.slice().reverse()])}Z" fill="${licht}"/><path d="${rotsen}" fill="${schaduw}"/><path d="${vegen}" fill="${licht}" fill-opacity=".75"/>`;
}

// Een heel bos als één pad
function bosrand(x0, x1, y, klein, groot, kleur, zaad) {
  const r = toeval(zaad);
  let d = '';
  for (let x = x0; x < x1; x += klein * (0.22 + r() * 0.35)) {
    const h = tussen(klein, groot, r()), v = y(x) + 4;
    const p = (a, b) => `L${r1(x + a * h)} ${r1(v - b * h)}`;
    d += `M${r1(x)} ${r1(v - h)}${p(0.15, 0.64)}${p(0.09, 0.64)}${p(0.23, 0.32)}${p(0.13, 0.32)}${p(0.3, 0)}${p(-0.3, 0)}${p(-0.13, 0.32)}${p(-0.23, 0.32)}${p(-0.09, 0.64)}${p(-0.15, 0.64)}Z`;
  }
  return `<path d="${d}" fill="${kleur}"/>`;
}
const den = (x, y, h, kleur) => `<use href="#den" x="${r1(x - h / 3)}" y="${r1(y - h)}" width="${r1(h * 2 / 3)}" height="${r1(h)}" style="color:${kleur}"/>`;

function tekenBergen() {
  const top = $('top'), W = top.clientWidth, H = top.clientHeight, groot = W >= 700;
  const G = getComputedStyle(top).display === 'grid' ? H * 0.7 : $('wijzer').offsetTop - (groot ? 6 : 2); // hier begint de sneeuw
  const B = groot ? Math.min(W, 1500) : W * 1.25, m = W / 2;
  const sneeuw = x => G + 26 - 22 * Math.sin((x / W) * 3.6 + 0.5);
  const bos = x => G - 4 - 16 * Math.sin((x / W) * 5 + 2.2);
  let s = berg({ x: m - B * 0.43, top: G - H * 0.28, voet: G + 40, links: B * 0.34, rechts: B * 0.3, licht: '#ffd0b0', schaduw: '#e39ab0', zaad: 5 })
    + berg({ x: m + B * 0.46, top: G - H * 0.22, voet: G + 40, links: B * 0.3, rechts: B * 0.3, licht: '#ffd6b4', schaduw: '#dd97b4', zaad: 11 })
    + berg({ x: m - B * 0.03, top: Math.max(G - H * 0.46, 74), voet: G + 40, links: B * 0.36, rechts: B * 0.4, licht: '#fff0d8', schaduw: '#cf86ae', zaad: 24 })
    + bosrand(-20, W + 20, bos, groot ? 30 : 13, groot ? 58 : 27, '#c487ab', 3)
    + bosrand(-20, W + 20, x => bos(x) + 14, groot ? 34 : 15, groot ? 66 : 30, '#a366a0', 8);
  const rand = [];
  for (let x = -10; x <= W + 10; x += 12) rand.push([x, sneeuw(x)]);
  s += `<defs><linearGradient id="sneeuwvlak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1e2"/><stop offset=".45" stop-color="#f6cfd2"/><stop offset="1" stop-color="#b9a0e2"/></linearGradient></defs><path d="${lijn(rand)}V${H + 70}H-10Z" fill="url(#sneeuwvlak)"/>`;
  const r = toeval(77), c = ['#4a2c78', '#3a2268', '#5b3580'];
  const plekken = groot
    ? [[0.02, .30, 190], [0.09, .62, 150], [0.16, .22, 120], [0.045, .95, 230], [0.2, .78, 130], [0.74, .16, 110], [0.83, .5, 170], [0.97, .4, 230], [0.91, .86, 210], [0.79, .92, 130]]
    : [[0.985, .10, 84], [0.93, .02, 56], [1.0, .93, 120], [0.01, .97, 96]];
  plekken.sort((a, b) => a[1] - b[1]).forEach(([fx, fy, h]) => { s += den(W * fx, tussen(sneeuw(W * fx) + 14, H + 10, fy), h * (groot ? klem(H / 800, 0.8, 1.2) : 1), c[Math.floor(r() * 3)]); });
  $('bergen').setAttribute('viewBox', `0 0 ${W} ${H}`);
  $('bergen').innerHTML = s;
}

/* ---------- De titel: letters zo lang als de nacht ---------- */

const BREED = { L: 0.8, E: 0.82, T: 0.95, C: 0.95, N: 1.14, G: 1.14 };
// Hartlijnen van de letters; alleen de rechte stukken rekken mee, de bochten blijven rond
function letter(c, w, y0, y1, dik) {
  const e0 = y0 - dik / 2, e1 = y1 + dik / 2, v = w + dik * 0.36; // losse uiteinden lopen door tot de rand van de lijn
  const r = w / 2, m = tussen(y0, y1, 0.52), q = Math.min(r * 1.05, (y1 - y0) / 4.2);
  const b = (x, y, rr = r) => `A${rr} ${rr} 0 0 1 ${x} ${y}`, o = (x, y, rr = r) => `A${rr} ${rr} 0 0 0 ${x} ${y}`;
  return {
    L: `M0 ${e0}V${y1}H${v}`, T: `M${-dik * 0.36} ${y0}H${v}M${r} ${y0}V${e1}`,
    A: `M0 ${e1}V${y0 + r}${b(w, y0 + r)}V${e1}M0 ${tussen(y0, y1, 0.64)}H${w}`,
    N: `M0 ${e1}V${e0}M${w} ${e1}V${e0}M${dik * 0.06} ${e0 + dik * 0.1}L${w - dik * 0.06} ${e1 - dik * 0.1}`, H: `M0 ${e0}V${e1}M${w} ${e0}V${e1}M0 ${m}H${w}`,
    G: `M${w} ${y0 + r}${o(0, y0 + r)}V${y1 - r}${o(w, y1 - r)}V${tussen(y0, y1, 0.56)}H${w * 0.36}`,
    C: `M${w} ${y0 + r}${o(0, y0 + r)}V${y1 - r}${o(w, y1 - r)}`,
    S: `M${w} ${y0 + r}${o(0, y0 + r)}V${m - r * 1.2}C0 ${m} ${w} ${m} ${w} ${m + r * 1.2}V${y1 - r}${b(0, y1 - r)}`,
    E: `M${v} ${y0}H0V${y1}H${v}M0 ${m}H${w}`,
    B: `M0 ${m}H${w - q}${o(w - q, y0, (m - y0) / 2)}H0V${y1}H${w - q}${o(w - q, m, (y1 - m) / 2)}`,
    O: `M0 ${y0 + r}${b(w, y0 + r)}V${y1 - r}${b(0, y1 - r)}Z`,
    R: `M0 ${e1}V${y0}H${w - q}${b(w - q, m, (m - y0) / 2)}H0M${w - q} ${m}Q${w} ${m} ${w} ${m + q}V${e1}`
  }[c];
}
const titel = { lang: [...'LANGSTE'].map(c => ({ c, groei: rustig ? 1 : 0.22, v: 0 })), kort: [...'NACHTBORREL'].map(c => ({ c })) };
function maakTitel() {
  const W = $('titel').clientWidth, H = $('titel').clientHeight;
  const meet = (rij, tussenruimte, dik) => {
    const som = rij.reduce((s, l) => s + (BREED[l.c] ?? 1), 0), u = W / (som + tussenruimte * (rij.length - 1));
    let x = 0;
    rij.forEach(l => { l.w = (BREED[l.c] ?? 1) * u - dik * u; l.x = x + dik * u / 2; x += ((BREED[l.c] ?? 1) + tussenruimte) * u; });
    return dik * u;
  };
  titel.H = H;
  titel.d1 = meet(titel.lang, 0.17, 0.35);
  titel.d2 = meet(titel.kort, 0.2, 0.36);
  titel.h2 = W * 0.155;
  titel.gat = titel.d1 * 0.95;
  titel.h1 = H - titel.h2 - titel.gat - 6;
  // Breed weven de gondels om en om door het woord; op een telefoon blijven ze erachter, anders leest het niet
  const smal = innerWidth < 700;
  const pad = (l, i, dik, kleur) => `<path data-i="${i}" transform="translate(${r1(l.x)} 0)" stroke-width="${r1(dik)}" stroke="${kleur}"/>`;
  const groep = oneven => titel.lang.map((l, i) => (smal ? 0 : i % 2) === oneven ? pad(l, i, titel.d1, 'url(#nacht)') : '').join('');
  $('letters1').innerHTML = groep(1);
  $('letters2').innerHTML = groep(0) + `<g id="borrel">${titel.kort.map((l, i) => pad(l, '', titel.d2, i < 5 ? '#1b1445' : '#c81f2b')).join('')}</g>`;
  document.querySelectorAll('.titel path[data-i]').forEach(p => { if (p.dataset.i) titel.lang[p.dataset.i].el = p; });
  [...$('borrel').children].forEach((p, i) => p.setAttribute('d', letter(titel.kort[i].c, titel.kort[i].w, titel.d2 / 2, titel.h2 - titel.d2 / 2, titel.d2)));
  zetTitel();
}
function zetTitel() {
  // NACHTBORREL hangt aan de onderkant van LANGSTE
  const onder = Math.max(...titel.lang.map(l => l.groei)), basis = titel.h1 * Math.min(1.02, titel.lang.reduce((s, l) => s + l.groei, 0) / 7);
  titel.lang.forEach(l => l.el.setAttribute('d', letter(l.c, l.w, titel.d1 / 2 + basis * klem(1 - l.groei / onder, 0, 0.6), basis - titel.d1 / 2, titel.d1)));
  $('borrel').setAttribute('transform', `translate(0 ${r1(basis + titel.gat)})`);
}
let titelVeert = !rustig;
function veerTitel(dt) {
  if (!titelVeert) return;
  let onrust = 0;
  titel.lang.forEach(l => {
    // Bij het openen langzaam uitrekken, daarna veerkrachtig
    l.v += (titel.open ? (1 - l.groei) * 60 - l.v * 8.5 : (1 - l.groei) * 11 - l.v * 4.6) * dt;
    l.groei += l.v * dt;
    onrust += Math.abs(l.v) + Math.abs(1 - l.groei);
  });
  if (onrust < 0.02) { titelVeert = false; titel.open = true; titel.lang.forEach(l => { l.groei = 1; l.v = 0; }); }
  zetTitel();
}
// Tik (of veeg) over LANGSTE en de letters veren in en weer uit
function duwLetter(e) {
  if (rustig) return;
  const x = e.clientX - $('titel').getBoundingClientRect().left;
  const l = titel.lang.find(l => x >= l.x - titel.d1 / 2 && x <= l.x + l.w + titel.d1 / 2);
  if (!l || (e.type === 'pointermove' && l === titel.laatste)) return;
  titel.laatste = l;
  titel.open = true;
  l.v -= e.type === 'pointerdown' ? 5 : 1.8;
  titelVeert = true;
}
$('titel').addEventListener('pointerdown', duwLetter);
$('titel').addEventListener('pointermove', duwLetter);
$('titel').addEventListener('pointerleave', () => { titel.laatste = null; });

// Gondels
const CABINES = [['#d62f2a', 'eekhoorn', 'wolkop'], ['#17988f', 'steenbok', 'ree'], ['#2b5fa8', 'wolkop', 'wolkop'], ['#8d3f97', 'ree', 'eekhoorn']];
$('kabelbaan').innerHTML = '<svg class="kabel" id="kabel"></svg>' + CABINES.map(([kleur, a, b], i) => `<svg class="gondel" viewBox="0 0 80 92" style="animation-delay:${-i * 11 - 3}s">
  <path d="M40 0 V16 M28 22 Q40 10 52 22" stroke="#1b1445" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="32" y="-3" width="16" height="6" rx="3" fill="#1b1445"/>
  <rect x="5" y="20" width="70" height="62" rx="17" fill="${kleur}"/><path d="M58 20 Q75 20 75 37 V65 Q75 82 58 82 Z" fill="#150f3a" fill-opacity=".25"/><rect x="11" y="29" width="58" height="29" rx="9" fill="#ffe9a8"/>
  <clipPath id="ruit${i}"><rect x="11" y="29" width="58" height="29" rx="9"/></clipPath>
  <g clip-path="url(#ruit${i})"><g class="kop-in" style="animation-delay:${-i * 2}s"><use href="#${a}" x="15" y="32" width="26" height="28"/></g><g class="kop-in" style="animation-delay:${-i * 2 - 1.1}s"><use href="#${b}" x="40" y="32" width="26" height="28"/></g></g>
  <path d="M40 29 V58" stroke="${kleur}" stroke-width="3"/><path d="M13 66 H67" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"/></svg>`).join('');
function spanKabel() {
  const W = $('wereld').clientWidth, t = parseFloat(getComputedStyle(document.querySelector('.gondel')).top);
  $('kabelbaan').style.left = -$('titel').offsetLeft + 'px';
  $('kabel').innerHTML = `<path d="M-80 ${t + W * 0.06 + 1}L${W + 20} ${t - W * 0.06 + 1}" stroke="#1b1445" stroke-width="${W < 700 ? 1.4 : 2.5}"/>`;
}

/* ---------- De groep met fakkels ---------- */

const KLEREN = [ // jas, muts, sjaal, huid, broek
  ['#e8392f', '#ffd21f', '#fff3df', '#f3c9a5', '#221b5f'], ['#18a89c', '#ff7a5c', '#ffd21f', '#8d5a3b', '#221b5f'], ['#ffc021', '#2b5fa8', '#d62f2a', '#e0a878', '#3b2233'],
  ['#3f7fd6', '#fff3df', '#ff7a5c', '#f3c9a5', '#3b2233'], ['#ff8fa3', '#18a89c', '#fff3df', '#b97a50', '#221b5f'], ['#8ac34a', '#d62f2a', '#ffd21f', '#f3c9a5', '#2a2250']
];
const streep = (d, kleur, dik) => `<path d="${d}" stroke="${kleur}" stroke-width="${dik}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const fakkel = (x, y, kantel) => `<g transform="translate(${x} ${y}) rotate(${kantel})">${streep('M0 0 V-19', '#7a4526', 3.6)}<path class="vlam" d="M-5.5 -18 Q-9 -26 -2 -31 Q-2 -35 1 -39 Q2 -33 5 -29 Q8.5 -24 5 -18 Z" fill="#ff7a2c"/><path class="vlam" d="M-3 -18 Q-4 -24 0 -29 Q4 -24 3 -18 Z" fill="#ffe27a"/></g>`;
function gast(i) {
  const [jas, muts, sjaal, huid, broek] = KLEREN[i];
  // Opzij: kijkt en skiet naar rechts. Van voren: recht de berg af.
  const opzij = streep('M12 54 L50 63 Q55 64 57 60', '#c9c2f4', 3) + streep('M28 40 L38 47 L34 57', broek, 8) + streep('M33 58 L38 59.5', '#120c38', 6)
    + streep('M7 58 L45 67 Q50 68 52 64', '#fff', 3.2) + streep('M25 40 L34 49 L26 60', broek, 8) + streep('M26 61 L31 62.5', '#120c38', 6)
    + streep('M25 37 L32 27', jas, 15) + streep('M27 29 L19 37', jas, 6) + streep('M18 37 L4 50', '#dcd7f7', 2) + `<circle cx="18" cy="37.5" r="3.4" fill="#120c38"/>`
    + streep('M27 20 Q18 17 12 21 Q9 23 5 20', sjaal, 4.5) + `<circle cx="36" cy="14" r="8" fill="${huid}"/><path d="M27.5 13 Q27 3 37 3.5 Q45 5 44.5 11 Z" fill="${muts}"/><circle cx="31" cy="3.5" r="3.2" fill="#fff"/><rect x="36" y="10.5" width="10" height="6.5" rx="3" fill="#120c38"/><rect x="39" y="12" width="6" height="3.5" rx="1.7" fill="#ffb84d"/>`
    + streep('M29 22 L37 23', sjaal, 5) + fakkel(52, 33, 8) + streep('M33 29 L42 35 L51 32', jas, 6) + `<circle cx="52" cy="31.5" r="3.5" fill="#120c38"/>`;
  const voor = `<path d="M22 60 L17.5 72 H21.5 L26 60 Z M44 60 L48.5 72 H44.5 L40 60 Z" fill="#fff"/>` + streep('M29 42 L25 60', broek, 8.5) + streep('M37 42 L41 60', broek, 8.5) + streep('M24 61 H27 M39 61 H42', '#120c38', 7)
    + `<g class="armen">${streep('M13 39 L8 62', '#dcd7f7', 2)}${streep('M26 28 L14 38', jas, 6.5)}<circle cx="13.5" cy="38.5" r="3.5" fill="#120c38"/>${fakkel(54, 34, 6)}${streep('M40 28 L53 33', jas, 6.5)}<circle cx="54" cy="33" r="3.5" fill="#120c38"/></g>`
    + `<g class="armen-hoog">${streep('M16 20 L2 1', '#dcd7f7', 2)}${streep('M26 29 L14 13', jas, 6.5)}<circle cx="13" cy="11.5" r="3.5" fill="#120c38"/>${fakkel(54, 10, 10)}${streep('M40 29 L53 12', jas, 6.5)}<circle cx="54" cy="10.5" r="3.5" fill="#120c38"/></g>`
    + streep('M33 40 V30', jas, 18) + streep('M33 27 V46', '#120c38', 1) + `<circle cx="33" cy="14" r="8.5" fill="${huid}"/><path d="M24 13 Q23 3 33 3 Q43 3 42 13 Z" fill="${muts}"/><circle cx="33" cy="2.5" r="3.4" fill="#fff"/>`
    + `<g class="gezicht"><rect x="25.5" y="10.5" width="15" height="6.5" rx="3" fill="#120c38"/><rect x="27.5" y="12" width="11" height="3.5" rx="1.7" fill="#ffb84d"/><g class="mond">${streep('M31 20 Q33 21.5 35 20', '#7a3b2c', 1.3)}</g><ellipse class="mond-open" cx="33" cy="20" rx="3" ry="2.6" fill="#7a1f2b"/></g>` + streep('M27 23.5 Q33 27 39 23.5', sjaal, 5);
  // Omhoog scrollen: met de pannenlift terug naar boven
  const lift = `<g class="lift">${streep('M33 -60 V44', '#dcd7f7', 2.2)}<ellipse cx="33" cy="46" rx="9" ry="3.5" fill="#dcd7f7"/><circle cx="33" cy="13" r="8.8" fill="${muts}"/></g>`;
  return `<span class="gloed"></span><svg viewBox="0 0 66 72"><ellipse cx="32" cy="66" rx="24" ry="4" fill="#120c38" fill-opacity=".3"/><g class="opzij">${opzij}</g><g class="voor">${voor}${lift}</g></svg>`;
}
const nieuweGast = (i, soort = 'div') => { const el = document.createElement(soort); el.className = 'gast'; el.innerHTML = gast(i); return el; };

const groep = KLEREN.map((_, i) => { const el = nieuweGast(i); $('groep').prepend(el); return el; });
// Alle gloed achter alle skiërs, anders kleurt de ene fakkel de andere skiër oranje
const gloeden = groep.map(el => { const g = document.createElement('div'), licht = el.querySelector('.gloed'); g.className = 'gast'; g.append(licht); $('groep').prepend(g); return g; });
let aantal = 2;
function zetAantal(n) {
  aantal = n;
  [groep, gloeden].forEach(rij => rij.forEach((el, i) => { el.style.display = i < n ? '' : 'none'; }));
  const rij = $('pasfoto');
  while (rij.children.length > n) rij.lastChild.remove();
  for (let i = rij.children.length; i < n; i++) { rij.append(nieuweGast(i, 'span')); }
  baan.s = null;
}

// De route slingert door de vrije ruimte naast en tussen de teksten, en eindigt in de wolken
const baan = { s: null };
function legBaan() {
  const wereld = $('wereld').getBoundingClientRect();
  const vak = el => { const r = el.getBoundingClientRect(); return { top: r.top - wereld.top, onder: r.bottom - wereld.top, l: r.left - wereld.left, r: r.right - wereld.left }; };
  const W = $('wereld').clientWidth, groot = W >= 700;
  const bord = vak($('wijzer')), knop = vak($('naarPas')), tekst = vak($('verhaal')), pas = vak($('pas')), dorp = vak($('dorp'));
  const boven = tekst.top + parseFloat(getComputedStyle($('verhaal')).paddingTop), onder = tekst.onder - parseFloat(getComputedStyle($('verhaal')).paddingBottom);
  const ver = Math.min(W / 2 - 60, 430), L = groot ? W / 2 - ver : 38, R = groot ? W / 2 + ver : W - 36;
  const start = groot ? bord.l - 58 : Math.max(40, bord.l - 38), y0 = groot ? bord.onder - 40 : bord.onder - 44;
  const stops = [[y0, start], [knop.onder - (groot ? 30 : 24), start], [boven - (groot ? 20 : 6), R], [onder + 4, R], [pas.top - 14, L], [pas.onder, L], [dorp.top + 40, W / 2]];
  const wiebel = groot ? [44, 300] : [9, 150];
  const xBij = y => {
    let i = 0;
    while (i < stops.length - 2 && y > stops[i + 1][0]) i++;
    const [ya, xa] = stops[i], [yb, xb] = stops[i + 1], f = klem((y - ya) / (yb - ya), 0, 1);
    // Alleen slingeren op de rechte stukken, en aan de uiteinden precies weer in het spoor
    const recht = xa === xb && yb - ya > 200 ? Math.min(1, f * 6, (1 - f) * 6) : 0;
    return tussen(xa, xb, zacht(f)) + wiebel[0] * recht * Math.sin((y - ya) / wiebel[1] * 2 * Math.PI);
  };
  const eind = stops.at(-1)[0], stap = 4, tabel = [];
  let s = 0, vorige = null;
  for (let y = y0; y <= eind; y += stap) {
    const x = xBij(y);
    if (vorige !== null) s += Math.hypot(x - vorige, stap);
    tabel.push([s, x, y]);
    vorige = x;
  }
  Object.assign(baan, { tabel, y0, eind, lengte: s, xBij, gat: groot ? 68 : 50, s: null });

  // Sporen in de sneeuw, in stukjes zodat ze achter de voorste skiër aan verschijnen
  const svg = $('spoor');
  svg.setAttribute('viewBox', `0 0 ${W} ${$('wereld').clientHeight}`);
  let d = '';
  for (let i = 0; i + 9 < tabel.length; i += 9) {
    const stuk = tabel.slice(i, i + 10), rail = k => lijn(stuk.map((p, j) => {
      const a = stuk[Math.max(j - 1, 0)], b = stuk[Math.min(j + 1, stuk.length - 1)], n = Math.hypot(b[1] - a[1], b[2] - a[2]) || 1;
      return [p[1] + k * (b[2] - a[2]) / n, p[2] - k * (b[1] - a[1]) / n];
    }));
    d += `<path d="${rail(-3.5)}${rail(3.5)}"/>`;
  }
  svg.innerHTML = d;
  baan.stukken = [...svg.children];
  baan.gereden = 0;
  plantBos(xBij);
}
// Vroegste punt op de route met minstens deze waarde (kolom 0 = afstand, 2 = hoogte)
function zoek(kolom, v) {
  const t = baan.tabel;
  let a = 0, b = t.length - 1;
  while (a < b) { const m = a + b >> 1; t[m][kolom] < v ? a = m + 1 : b = m; }
  return a;
}
function beweegGroep(dt) {
  const y = klem(scrollY + innerHeight * 0.6, baan.y0, baan.eind), doel = baan.tabel[zoek(2, y)][0] + (aantal - 1) * baan.gat;
  const oud = baan.s ?? doel;
  if (baan.s !== null && Math.abs(doel - oud) < 0.4) return;
  baan.s = rustig || baan.s === null ? doel : oud + (doel - oud) * (1 - Math.exp(-dt * 5));
  const omhoog = doel < baan.s - 3;
  for (let i = 0; i < aantal; i++) {
    // Wie nog voor de start staat, wacht in de rij boven elkaar
    const s = baan.s - i * baan.gat, k = zoek(0, klem(s, 0, baan.lengte)), [, x, yy] = baan.tabel[k];
    const v = baan.tabel[Math.min(k + 2, baan.tabel.length - 1)], u = baan.tabel[Math.max(k - 2, 0)];
    const dx = v[1] - u[1], helling = dx / Math.max(1, v[2] - u[2]), zij = !omhoog && Math.abs(helling) > 0.62;
    const kant = dx < 0 ? -1 : 1, hoek = zij ? klem(Math.atan2(1, Math.abs(helling)) * 57.3 - 18, -14, 24) * kant : klem(helling * -16, -12, 12);
    const el = groep[i], licht = gloeden[i];
    el.classList.toggle('zij', zij);
    el.classList.toggle('op', omhoog);
    el.style.opacity = licht.style.opacity = klem((baan.lengte - s) / 70, 0, 1); // verdwijnt in de wolken
    licht.style.transform = `translate(${r1(x)}px,${r1(yy)}px)`;
    el.style.transform = `translate(${r1(x)}px,${r1(yy)}px) rotate(${r1(hoek)}deg) scaleX(${zij ? kant : 1})`;
  }
  const tot = zoek(0, klem(baan.s, 0, baan.lengte)) / 9;
  for (; baan.gereden < tot && baan.gereden < baan.stukken.length; baan.gereden++) baan.stukken[baan.gereden].classList.add('bereden');
}

// Dennen op de hellingen, met ruimte voor tekst en route
function plantBos(xBij) {
  const W = $('wereld').clientWidth, groot = W >= 700, midden = groot ? 300 : 0;
  [['helling1', ['#392a86', '#2f2374', '#43338f']], ['helling2', ['#1b1450', '#241b63', '#150f42']]].forEach(([id, kleuren], n) => {
    const vak = $(id), H = vak.clientHeight, oy = vak.offsetTop, r = toeval(40 + n), bomen = [];
    const dichtheid = groot ? W * H / 14000 : H / 22;
    for (let i = 0; i < dichtheid; i++) {
      const h = groot ? 60 + r() * 110 : 34 + r() * 44, y = 20 + h * 0.6 + r() * (H - 40);
      const x = groot ? r() * W : (r() < 0.5 ? r() * 10 - 4 : W - r() * 10 + 4);
      const vrij = [0, h * 0.5, h].every(k => Math.abs(x - xBij(klem(oy + y - k, baan.y0, baan.eind))) > h * 0.3 + (groot ? 52 : 26));
      if (vrij && (!groot || Math.abs(x - W / 2) > midden + h * 0.3)) bomen.push([x, y, h]);
    }
    const svg = vak.querySelector('.bos');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = bomen.sort((a, b) => a[1] - b[1]).map(([x, y, h]) => den(x, y, h, kleuren[Math.floor(r() * 3)])).join('');
  });
}

/* ---------- Het dorp ---------- */

$('chalet').innerHTML = (() => {
  const raam = (x, y, w = 24, h = 20) => `<rect x="${x - 7}" y="${y - 1}" width="${w + 14}" height="${h + 2}" rx="1.5" fill="#a5322c"/><rect class="ruit" x="${x}" y="${y}" width="${w}" height="${h}"/><path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}" stroke="#2e1720" stroke-width="2"/><rect x="${x - 3}" y="${y + h}" width="${w + 6}" height="4" rx="2" fill="#f4f1ff"/>`;
  let balken = '', lampjes = '';
  for (let y = 84; y < 156; y += 9) balken += `M48 ${y}H212`;
  for (let i = 0; i <= 10; i++) { const t = i / 10, x = 18 + 224 * t; lampjes += `<circle class="lampje" cx="${x}" cy="${r1(98 - 78 * (1 - Math.abs(2 * t - 1)) + 13)}" r="3" fill="${['#ffd873', '#ff6b5c', '#7fe0d4'][i % 3]}"/>`; }
  return `<svg viewBox="0 0 260 212">
    <ellipse cx="130" cy="204" rx="128" ry="9" fill="#120c38" fill-opacity=".4"/>
    <path d="M182 8 H204 V60 H182 Z" fill="#6f6690"/><path d="M196 8 H204 V60 H196 Z" fill="#4c4470"/><path d="M178 10 Q180 -2 193 0 Q207 -2 208 10 Z" fill="#f4f1ff"/>
    <g class="damp" transform="translate(140 -32)"><path d="M46 26 Q38 14 46 4 T46 -18"/><path d="M54 26 Q48 12 56 2 T54 -22"/></g>
    <path d="M48 156 H212 V204 H48 Z" fill="#8d84b5"/><path d="M58 164 h20 v9 h-20 Z M90 188 h22 v9 h-22 Z M184 162 h18 v9 h-18 Z M60 186 h16 v8 h-16 Z M190 186 h16 v8 h-16 Z" fill="#766da0"/>
    <path d="M48 156 V92 L130 18 L212 92 V156 Z" fill="#6b3a2c"/><path d="${balken}" stroke="#4d2723" stroke-width="2"/><path d="M130 28 L212 98 V156 H172 V66 Z" fill="#2e1720" fill-opacity=".22"/>
    ${raam(118, 52)}${raam(64, 100)}${raam(118, 100)}${raam(172, 100)}
    <path d="M40 132 H220 V156 H40 Z" fill="#3c1e20"/><path d="${Array.from({ length: 14 }, (_, i) => `M${48 + i * 12.6} 136 V152`).join('')}" stroke="#8a4f38" stroke-width="5"/><path d="M36 130 H224" stroke="#f4f1ff" stroke-width="7" stroke-linecap="round"/>
    <rect x="78" y="134" width="104" height="25" rx="4" fill="#ffd21f"/><text x="130" y="153" text-anchor="middle" font-family="Jost, sans-serif" font-weight="800" font-size="20" letter-spacing="1" fill="#1b1445">Denos</text>
    ${raam(72, 170, 22, 18)}${raam(166, 170, 22, 18)}
    <path d="M113 204 V180 Q113 166 130 166 Q147 166 147 180 V204 Z" fill="#ffd873"/><path d="M113 204 V180 Q113 166 130 166 V204 Z" fill="#4d2723"/><circle cx="125" cy="188" r="2" fill="#ffd21f"/>
    <path d="M130 8 L252 106 L242 116 L130 28 L18 116 L8 106 Z" fill="#3c1e20"/><path d="M130 -6 L256 96 Q262 108 250 108 L130 14 L10 108 Q-2 108 4 96 Z" fill="#f4f1ff"/><path d="M130 14 L250 108 Q262 108 256 96 L130 -6 V14 Z" fill="#c9c2f4"/>
    ${lampjes}</svg>`;
})();
const ramen = [...document.querySelectorAll('.ruit')];

document.querySelectorAll('.schaap').forEach((el, n) => {
  // Het voorste schaap kijkt naar het vuur links; het andere staat achter het vuur en kijkt naar rechts
  const krul = (x, y) => `M${x} ${y} q5 -7 10 -1 q2 6 -4 6 q-4 -1 -2 -4`;
  const poot = x => `<path d="M${x} 78 V110" stroke="#f4f1ff" stroke-width="10"/><path d="M${x} 92 V100 M${x} 108 V113" stroke="#1a1226" stroke-width="10"/>`;
  el.innerHTML = `<svg viewBox="0 0 140 120" aria-hidden="true"><g${n === 1 ? ' transform="translate(140 0) scale(-1 1)"' : ''}>
    <ellipse cx="66" cy="114" rx="50" ry="5" fill="#120c38" fill-opacity=".4"/>${poot(40)}${poot(54)}${poot(82)}${poot(95)}
    <g fill="#cfc8f2"><circle cx="30" cy="66" r="18"/><circle cx="50" cy="76" r="19"/><circle cx="74" cy="78" r="18"/><circle cx="94" cy="70" r="17"/></g>
    <g fill="#fffdf7"><circle cx="18" cy="58" r="9"/><circle cx="32" cy="54" r="19"/><circle cx="52" cy="44" r="20"/><circle cx="74" cy="44" r="20"/><circle cx="94" cy="54" r="18"/><circle cx="46" cy="66" r="19"/><circle cx="70" cy="68" r="19"/><circle cx="88" cy="66" r="15"/></g>
    <path d="${krul(26, 54)}${krul(44, 40)}${krul(64, 38)}${krul(40, 68)}${krul(60, 58)}${krul(78, 62)}${krul(24, 70)}" stroke="#b5abdf" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M92 44 Q92 26 106 26 Q120 28 123 46 Q130 56 128 64 Q124 74 114 70 Q98 64 92 44 Z" fill="#1a1226"/>
    <path class="oor" d="M98 44 Q80 40 78 50 Q88 58 100 50 Z" fill="#1a1226"/>
    <path d="M98 38 q-15 -3 -13 9 q4 9 13 3" stroke="#d8b878" stroke-width="5" fill="none" stroke-linecap="round"/>
    <g fill="#fffdf7"><circle cx="94" cy="28" r="9"/><circle cx="104" cy="22" r="10"/><circle cx="115" cy="27" r="8"/></g><path d="${krul(99, 22)}" stroke="#b5abdf" stroke-width="2.2" fill="none"/>
    <path class="kaak" d="M114 66 q8 4 12 -3" stroke="#7c6c94" stroke-width="2" fill="none" stroke-linecap="round"/>
    <g class="knipper"><circle cx="113" cy="44" r="4" fill="#fff"/><circle cx="114.5" cy="44.5" r="2.3" fill="#1a1226"/></g>
    <path class="hoedje" d="M86 24 Q90 4 106 6 Q124 4 124 24 Q114 30 108 24 Q100 32 86 24 Z" fill="#f4f1ff"/></g></svg>`;
});

const berg2 = {};
function tekenNachtberg() {
  const W = $('dorp').clientWidth, H = $('dorp').clientHeight, groot = W >= 700, r = toeval(9);
  const vloer = H * (groot ? 0.68 : 0.66), top = H * (groot ? 0.36 : 0.35), x = W * (groot ? 0.56 : 0.6), B = groot ? Math.min(W, 1300) : W * 1.15;
  Object.assign(berg2, { W, H, vloer, top, x, B, hemel: [groot ? 96 : 62, top - 8] });
  tekenWolken(W, groot);
  let sterren = '';
  for (let i = 0; i < (groot ? 190 : 80); i++) sterren += `<circle cx="${r1(r() * W)}" cy="${r1(r() * vloer * 0.9)}" r="${r1(0.5 + r() * 1.1)}" fill-opacity="${r1(0.35 + r() * 0.6)}"/>`;
  const maan = [W * (groot ? 0.14 : 0.13), H * (groot ? 0.34 : 0.4), groot ? 34 : 19];
  const grond = k => { const p = []; for (let i = -10; i <= W + 12; i += 12) p.push([i, vloer + k - 12 * Math.sin(i / W * 4 + 1)]); return lijn(p); };
  let huizen = '';
  const huis = (hx, s) => { const y = vloer + 4 - 12 * Math.sin(hx / W * 4 + 1) + s * 0.3; huizen += `<path d="M${r1(hx - s * 0.4)} ${r1(y)}V${r1(y - s * 0.5)}L${r1(hx)} ${r1(y - s * 0.9)}L${r1(hx + s * 0.4)} ${r1(y - s * 0.5)}V${r1(y)}Z" fill="#2a1a3c"/><path d="M${r1(hx - s * 0.52)} ${r1(y - s * 0.4)}L${r1(hx)} ${r1(y - s * 0.92)}L${r1(hx + s * 0.52)} ${r1(y - s * 0.4)}" stroke="#d9d3fb" stroke-width="${r1(s * 0.13)}" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M${r1(hx - s * 0.2)} ${r1(y - s * 0.4)}h${r1(s * 0.14)}v${r1(s * 0.16)}h${r1(-s * 0.14)}ZM${r1(hx + s * 0.08)} ${r1(y - s * 0.4)}h${r1(s * 0.14)}v${r1(s * 0.16)}h${r1(-s * 0.14)}Z" fill="#ffc95c"/>`; };
  if (groot) for (let hx = 30; hx < W; hx += 64 + r() * 50) { if (Math.abs(hx - W / 2) > 250) huis(hx, 46 + r() * 26); }
  else { huis(W * 0.71, 24); huis(W * 0.82, 30); huis(W * 0.95, 26); }
  const rand = x0 => vloer - 8 - 10 * Math.sin(x0 / W * 5);
  $('nachtberg').setAttribute('viewBox', `0 0 ${W} ${H}`);
  $('nachtberg').innerHTML = `<g fill="#fff3df">${sterren}</g><mask id="sikkel"><rect width="${W}" height="${H}" fill="#fff"/><circle cx="${maan[0] + maan[2] * 0.48}" cy="${maan[1] - maan[2] * 0.2}" r="${maan[2] * 0.9}" fill="#000"/></mask><circle cx="${maan[0]}" cy="${maan[1]}" r="${maan[2]}" fill="#ffe9a8" mask="url(#sikkel)"/>`
    + berg({ x: x - B * 0.5, top: top + H * 0.12, voet: vloer + 20, links: B * 0.4, rechts: B * 0.34, licht: '#5245a0', schaduw: '#2d2469', zaad: 31 })
    + berg({ x: x + B * 0.44, top: top + H * 0.1, voet: vloer + 20, links: B * 0.32, rechts: B * 0.36, licht: '#5649a6', schaduw: '#2f266d', zaad: 14 })
    + berg({ x, top, voet: vloer + 20, links: B * 0.36, rechts: B * 0.38, licht: '#8f83d6', schaduw: '#41358c', zaad: 24 })
    + bosrand(-20, W + 20, rand, groot ? 26 : 16, groot ? 60 : 34, '#1a1350', 6)
    + `<path d="${grond(0)}V${H}H-10Z" fill="#8c80d0"/>${huizen}<path d="${grond(H * 0.1)}V${H}H-10Z" fill="#7b6ec4"/><path d="${grond(H * 0.2)}V${H}H-10Z" fill="#6558b0"/>`
    + (groot ? [[0.03, 0.98, 210], [0.1, 0.86, 150], [0.97, 0.99, 220], [0.91, 0.87, 150], [0.16, 1.0, 120]] : []).map(([fx, fy, h], i) => den(W * fx, H * fy, h, ['#1a1350', '#241b63'][i % 2])).join('');
}
function tekenWolken(W, groot) {
  const svg = document.querySelector('.wolken'), H = svg.clientHeight, r = toeval(17), maat = groot ? 120 : 52;
  const laag = (boven, onder, kleur) => {
    let d = `M-60 ${boven}`, x = -60;
    const bult = (kant, y) => { const w = maat * (0.7 + r() * 0.9), v = y + (r() - 0.5) * maat * 0.35; x += kant * w; d += `A${r1(w * 0.55)} ${r1(w * 0.55)} 0 0 1 ${r1(x)} ${r1(v)}`; };
    while (x < W + 60) bult(1, boven);
    while (x > -60) bult(-1, onder);
    return `<path d="${d}Z" fill="${kleur}"/>`;
  };
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = laag(H * 0.42, H * 0.62, '#5f53b0') + laag(H * 0.56, H * 0.76, '#463b98') + laag(H * 0.7, H * 0.84, '#312881');
}
// Fakkelroute over de flank: t = 0 op de top, t = 1 bij het vuur
function flank(t, naarX, naarY) {
  const { x, top, vloer, B } = berg2, y = tussen(top + 8, naarY, t ** 1.1), breed = klem((y - top) / (vloer - top), 0, 1);
  const bocht = Math.sin(t * Math.PI * 5) * B * 0.13 * breed * (1 - t ** 3);
  return [tussen(x + B * 0.04 * breed, naarX, zacht(klem(t * 1.6 - 0.6, 0, 1))) + bocht, y];
}

/* ---------- Doek: lucht boven het dorp ---------- */

const hemel = $('hemel').getContext('2d'), vlokken = $('vlok').getContext('2d');
const DPR = Math.min(devicePixelRatio || 1, 2);
function bol(kleur, kern, maat = 32) { // zacht lichtpuntje, vooraf getekend: veel sneller dan shadowBlur
  const c = document.createElement('canvas'), g = c.getContext('2d'), v = g.createRadialGradient(maat, maat, 0, maat, maat, maat);
  c.width = c.height = maat * 2;
  v.addColorStop(0, `rgba(${kern},1)`); v.addColorStop(0.22, `rgba(${kern},.95)`); v.addColorStop(0.36, `rgba(${kleur},.5)`); v.addColorStop(1, `rgba(${kleur},0)`);
  g.fillStyle = v; g.fillRect(0, 0, maat * 2, maat * 2);
  return c;
}
const GLOED = bol('255,130,40', '255,214,120'), STER = bol('150,165,255', '255,252,240'), KOOL = bol('255,120,30', '255,228,150');
let vuurplek = [0, 0], vonken = [], naam = null, sneeuwwolk = null, gasten = null, vuurkracht = 1, vallend = null, klok = 0;

function meetDoeken() {
  const zet = (ctx, w, h, d) => { ctx.canvas.width = Math.round(w * d); ctx.canvas.height = Math.round(h * d); ctx.setTransform(d, 0, 0, d, 0, 0); };
  zet(hemel, $('dorp').clientWidth, $('dorp').clientHeight, DPR);
  zet(vlokken, $('vlok').clientWidth, $('vlok').clientHeight, Math.min(DPR, 1.5));
  const d = $('dorp').getBoundingClientRect(), v = $('vuur').getBoundingClientRect();
  vuurplek = [v.left - d.left + v.width / 2, v.top - d.top + v.height * 0.8];
}
const stip = (beeld, x, y, maat, alfa) => { hemel.globalAlpha = alfa; hemel.drawImage(beeld, x - maat / 2, y - maat / 2, maat, maat); };

// De naam past zich aan: lange namen over twee regels, en anders alleen de voornaam
function schrijfNaam(tekst) {
  const { W, hemel: [yb, yo] } = berg2, H = yo - yb, breed = Math.min(W - 36, 900);
  const doek = document.createElement('canvas'), g = doek.getContext('2d', { willReadFrequently: true });
  const letters = px => `600 ${px}px Jost, sans-serif`;
  g.font = letters(100);
  const maat = regels => Math.min(H / regels.length / 1.02, ...regels.map(r => breed / g.measureText(r).width * 100), 190);
  tekst = tekst.replace(/\p{Extended_Pictographic}|\u200d|\ufe0f/gu, '').trim() || tekst; // van emoji blijft alleen een vlek over
  const woorden = tekst.split(/\s+/);
  const opties = [[tekst]];
  for (let i = 1; i < woorden.length; i++) opties.push([woorden.slice(0, i).join(' '), woorden.slice(i).join(' ')]);
  let beste = opties.reduce((a, b) => maat(b) > maat(a) ? b : a);
  if (maat(beste) < 26) beste = [[...woorden[0].replace(/[,;.]+$/, '')].slice(0, 14).join('')];
  const px = Math.max(16, maat(beste));
  doek.width = Math.ceil(W); doek.height = Math.ceil(H);
  g.font = letters(px); g.textAlign = 'center'; g.textBaseline = 'middle';
  beste.forEach((r, i) => g.fillText(r, W / 2, H / 2 + (i - (beste.length - 1) / 2) * px * 0.98 + px * 0.04));
  const beeld = g.getImageData(0, 0, doek.width, doek.height).data, stap = klem(px / 14.5, 2.4, 8), punten = [];
  for (let y = stap / 2, rij = 0; y < H; y += stap * 0.87, rij++) for (let x = (rij % 2) * stap / 2; x < W; x += stap) {
    if (beeld[(Math.floor(y) * doek.width + Math.floor(x)) * 4 + 3] > 120) punten.push([x, y]);
  }
  const maximaal = 1300, dun = Math.max(1, punten.length / maximaal);
  naam = { t: rustig ? 99 : 0, maat: stap * 2.15, punten: punten.filter((_, i) => Math.floor(i / dun) !== Math.floor((i - 1) / dun)).map(([x, y]) => ({ x, y: y + yb, wacht: x / W * 1.1 + Math.random() * 0.9, krul: (Math.random() - 0.5) * 90, fase: Math.random() * 7 })) };
}

function tekenHemel(dt) {
  klok += dt;
  const { W, H, vloer, top } = berg2, [vx, vy] = vuurplek;
  hemel.clearRect(0, 0, W, H);
  // Andere fakkelskiërs, steeds onderweg
  for (let i = 0; i < 16; i++) {
    const t = (klok * 0.02 + i / 16) % 1, [x, y] = flank(t * 0.86, vx, vloer + 10), a = Math.min(1, t * 9, (1 - t) * 7);
    stip(GLOED, x, y, (6 + 13 * t) * (1 + 0.12 * Math.sin(klok * 9 + i * 2)), a);
  }
  // Vonken uit het vuur
  if (vonken.length < 16 * vuurkracht && Math.random() < dt * 9 * vuurkracht && !sneeuwwolk) vonken.push({ x: vx + (Math.random() - 0.5) * 24, y: vy - 14, vx: (Math.random() - 0.5) * 16, vy: -40 - Math.random() * 50 * vuurkracht, t: 0, duur: 1.4 + Math.random() * 1.6 });
  vonken = vonken.filter(v => (v.t += dt) < v.duur);
  vonken.forEach(v => { v.x += (v.vx + 12 * Math.sin(klok * 3 + v.duur * 9)) * dt; v.y += v.vy * dt; stip(GLOED, v.x, v.y, 7, 1 - v.t / v.duur); });

  if (gasten) beweegGasten(dt);
  if (naam) {
    naam.t += dt;
    naam.punten.forEach(p => {
      const t = klem((naam.t - p.wacht) / 1.9, 0, 1);
      if (!t) return;
      const e = 1 - (1 - t) ** 3, x = tussen(vx, p.x, e ** 1.4) + Math.sin(t * 6 + p.fase) * p.krul * (1 - e) * t * 2, y = tussen(vy - 10, p.y, e);
      const koel = klem((naam.t - 5.5 - p.wacht) / 3, 0, 1), flonker = 0.82 + 0.18 * Math.sin(naam.t * 3 + p.fase * 3);
      if (koel < 1) stip(KOOL, x, y, naam.maat * (1.4 - 0.4 * t), (1 - koel) * Math.min(1, t * 8) * (t < 1 ? 1 : flonker));
      if (koel) stip(STER, x, y, naam.maat * 1.12, koel * flonker);
    });
  }
  if (vallend) {
    vallend.t += dt * 1.1;
    const { x, y, t } = vallend;
    hemel.globalAlpha = Math.sin(Math.min(1, t) * Math.PI);
    const g = hemel.createLinearGradient(x + t * 160, y + t * 60, x + t * 160 - 80, y + t * 60 - 30);
    g.addColorStop(0, '#fff3df'); g.addColorStop(1, 'rgba(255,243,223,0)');
    hemel.strokeStyle = g; hemel.lineWidth = 2.5; hemel.beginPath(); hemel.moveTo(x + t * 160, y + t * 60); hemel.lineTo(x + t * 160 - 80, y + t * 60 - 30); hemel.stroke();
    if (t >= 1) vallend = null;
  }
  if (sneeuwwolk) rolSneeuw(dt);
  hemel.globalAlpha = 1;
}

/* ---------- Jaa ---------- */

// De groep van de gast skiet van de top naar het vuur; bij elke aankomst gaat er een raam aan
function laatAfdalen(n, klaar) {
  const breed = $('dorp').clientWidth >= 700, k = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--k'));
  $('kring').replaceChildren();
  const tussenruimte = (breed ? 38 : 25) * k, midden = vuurplek[0] + (breed ? 0 : -2);
  gasten = { t: -LEESTIJD - 0.6, klaar, lijst: Array.from({ length: n }, (_, i) => {
    const el = nieuweGast(i);
    el.style.opacity = 0;
    $('kring').append(el);
    return { el, i, doel: [midden + (i - (n - 1) / 2) * tussenruimte, vuurplek[1] + (breed ? 62 : 52) * k + (i % 2) * 11], schaal: (breed ? 0.95 : 0.86) * k, x: null };
  }) };
}
function beweegGasten(dt) {
  gasten.t += dt;
  gasten.lijst.forEach(g => {
    const t = klem((gasten.t - g.i * 0.28) / 3.1, 0, 1);
    if (!t || g.er) return;
    const [x, y] = flank(t, ...g.doel), dx = x - (g.x ?? x), dy = Math.max(0.01, y - (g.y ?? y - 1)), zij = t < 1 && Math.abs(dx / dy) > 0.5;
    g.el.classList.toggle('zij', zij);
    g.el.style.opacity = Math.min(1, t * 12);
    g.el.style.transform = `translate(${r1(x)}px,${r1(y)}px) scale(${r1(100 * tussen(0.26, 1, t ** 1.3) * g.schaal) / 100}) scaleX(${zij && dx < 0 ? -1 : 1})`;
    g.x = x; g.y = y;
    if (t === 1) { g.er = true; g.el.classList.add('juicht'); aankomst(g.i); }
  });
  if (gasten.lijst.every(g => g.er)) { const { klaar } = gasten; gasten = null; klaar(); }
}
function aankomst(i) {
  ramen[i].classList.add('aan');
  vuurkracht = 1 + (i + 1) * 0.5;
  for (let j = 0; j < 14; j++) vonken.push({ x: vuurplek[0], y: vuurplek[1] - 20, vx: (Math.random() - 0.5) * 120, vy: -60 - Math.random() * 130, t: 0, duur: 0.8 + Math.random() });
  if (!rustig) $('vlammen').animate([{ transform: 'none' }, { transform: 'translateY(-16px) scale(1,1.35)' }, { transform: 'none' }], { duration: 500, easing: 'ease-out' });
}
// Uitgestelde stappen vervallen zodra er een nieuw antwoord komt, zodat er nooit iets half blijft staan
let ronde = 0;
const straks = (stap, ms) => { const deze = ronde; setTimeout(() => { if (deze === ronde) stap(); }, ms); };
function wis() {
  ronde++;
  document.body.classList.remove('feest', 'bedolven');
  $('pas').classList.remove('juicht');
  $('kring').replaceChildren();
  $('bordje').style.visibility = '';
  ramen.forEach(r => r.classList.remove('aan'));
  naam = gasten = sneeuwwolk = null;
  vuurkracht = 1;
  $('dorp').querySelectorAll('.f, .pak, #nachtberg').forEach(el => el.getAnimations().forEach(a => a instanceof CSSAnimation || a.cancel()));
}
function stempel(tekst) {
  $('pas').classList.remove('gestempeld');
  void $('pas').offsetWidth;
  $('stempel').textContent = tekst;
  $('pas').classList.add('gestempeld');
}
// Eerst rustig het bedankje laten lezen, dan naar beneden; op de wolken staat het er nog eens
const LEESTIJD = 1.7;
function naarDorp() {
  straks(() => {
    $('melding').textContent = thanks.textContent;
    $('dorp').scrollIntoView({ block: 'end', behavior: rustig ? 'auto' : 'smooth' });
  }, LEESTIJD * 1000);
}

function vier(tekst, n) {
  wis();
  stempel('Jaa!');
  $('pas').classList.add('juicht');
  naarDorp();
  if (rustig) {
    document.body.classList.add('feest');
    laatAfdalen(n, () => {});
    gasten.lijst.forEach(g => { g.el.classList.add('juicht'); g.el.style.opacity = 1; g.el.style.transform = `translate(${g.doel[0]}px,${g.doel[1]}px) scale(${g.schaal})`; ramen[g.i].classList.add('aan'); });
    gasten = null;
    schrijfNaam(tekst);
    tekenHemel(0);
    straks(speelGejuich, LEESTIJD * 1000);
    return;
  }
  laatAfdalen(n, () => {
    document.body.classList.add('feest');
    schrijfNaam(tekst);
    speelGejuich();
    praat($('kring').children[n >> 1], 'Joehoe!', $('dorp').clientWidth >= 700 ? 52 : 34); // boven de fakkels
  });
}

/* ---------- Helaas: lawine ---------- */

function lawine() {
  wis();
  stempel('Helaas');
  naarDorp();
  if (rustig) { $('bordje').style.visibility = 'visible'; return; }
  sneeuwwolk = { t: -LEESTIJD - 0.7, ballen: [] };
  const { W, B, x, top, vloer, H } = berg2, groot = W >= 700, k = groot ? 1.7 : 1;
  // Grote ballen voorop, daarachter een lange sleep; kleine brokken stuiteren vooruit
  for (let i = 0; i < (groot ? 230 : 160); i++) {
    const laat = Math.random(), brok = i % 5 === 0;
    sneeuwwolk.ballen.push({
      f: Math.random() * 2 - 1, start: brok ? laat * 1.1 : 0.12 + laat * 1.5, duur: brok ? 1.15 : 1.5, r: brok ? (3 + Math.random() * 4) * k : (14 + Math.random() * 24) * k * (1 - laat * 0.4),
      eind: tussen(vloer, H + 10, Math.random()), weg: 3.2 + Math.random() * 1.1, draai: Math.random() * 7, stuit: brok ? 16 * k : 4
    });
  }
  straks(() => $('nachtberg').animate(Array.from({ length: 19 }, (_, i) => ({ transform: i % 18 ? `translate(${(i % 2 ? 1 : -1) * 3 * Math.sin(i / 18 * Math.PI)}px, ${(i % 3 - 1) * 1.5}px)` : 'none' })), { duration: 2400 }), LEESTIJD * 1000 + 600);
}
function rolSneeuw(dt) {
  const s = sneeuwwolk, { W, B, x, top, vloer } = berg2;
  s.t += dt;
  const vorm = s.ballen.map(b => {
    const t = klem((s.t - b.start) / b.duur, 0, 1);
    if (!t || s.t > b.weg + 0.8) return null;
    // Smal bij de top, en beneden over het hele dorp
    const y = tussen(top + 8, b.eind, t ** 1.5), breed = tussen(B * 0.015, W * 0.56, klem((y - top) / (vloer - top), 0, 1) ** 1.5);
    const groei = tussen(0.16, 1.3, t) * (1 - zacht(klem((s.t - b.weg) / 0.8, 0, 1)));
    return [tussen(x, W / 2, t) + b.f * breed + Math.sin(s.t * 3 + b.draai) * 5, y + - Math.abs(Math.cos(s.t * 7 + b.draai)) * b.stuit, b.r * groei];
  }).filter(Boolean);
  const blok = (kleur, dx, dy) => { hemel.fillStyle = kleur; hemel.beginPath(); vorm.forEach(([a, b, r]) => { hemel.moveTo(a + dx + r, b + dy); hemel.arc(a + dx, b + dy, r, 0, 7); }); hemel.fill(); };
  hemel.globalAlpha = 1;
  blok('#a99fe6', 0, 7); blok('#d5cffa', 0, 2); blok('#ffffff', -3, -5);
  if (s.t > 2.6 && !s.bedekt) { s.bedekt = true; bedelf(); }
  if (s.t > 5.2) sneeuwwolk = null;
}
// Alles zit onder de sneeuw; een voor een steken ze hun kop erboven
function bedelf() {
  document.body.classList.add('bedolven');
  const laag = 'translateY(105%)', DUUR = 9500;
  $('pak').animate([{ transform: 'none' }, { transform: 'none', offset: 0.66, easing: 'ease-in-out' }, { transform: laag }], { duration: DUUR });
  const plop = (el, weg, op, na) => el.animate([
    { transform: `translateY(${weg}%)`, offset: 0, easing: 'linear' }, { transform: `translateY(${weg}%)`, offset: na, easing: 'cubic-bezier(.2,.8,.3,1)' },
    { transform: `translateY(${op - 22}%) rotate(-5deg)`, offset: na + 0.025 }, { transform: `translateY(${op}%) rotate(4deg)`, offset: na + 0.05 }, { transform: `translateY(${op}%)`, offset: na + 0.075 },
    { transform: `translateY(${op}%)`, offset: 0.68, easing: 'ease-in-out' }, { transform: 'none', offset: 0.9 }, { transform: 'none' }
  ], { duration: DUUR });
  const [ver, dichtbij] = document.querySelectorAll('.schaap');
  const groot = berg2.W >= 700;
  plop($('koe'), 60, groot ? -22 : -44, 0.2);
  plop(dichtbij, 130, 0, 0.29);
  plop(ver, 150, 0, 0.35);
  plop($('vuur'), 110, 60, 0.5);
  plop($('marmot'), 60, groot ? -84 : -104, 0.43);
  straks(() => { $('bordje').style.visibility = 'visible'; $('bordje').animate([{ transform: 'translateY(110%)' }, { transform: 'translateY(-12%) rotate(-5deg)' }, { transform: 'none' }], { duration: 500, easing: 'ease-out' }); }, DUUR * 0.52);
  straks(() => document.body.classList.remove('bedolven'), DUUR * 0.74);
}

/* ---------- Kleine verrassingen ---------- */

function praat(el, tekst, hoger = 4) {
  const d = $('dorp').getBoundingClientRect(), r = el.getBoundingClientRect(), p = document.createElement('span');
  p.className = 'praat'; p.textContent = tekst;
  $('dorp').append(p);
  p.style.left = klem(r.left - d.left + r.width / 2, p.offsetWidth / 2 + 6, d.width - p.offsetWidth / 2 - 6) + 'px';
  p.style.top = r.top - d.top - hoger + 'px';
  if (!rustig) p.animate([{ opacity: 0, transform: 'translate(-50%,-60%) scale(.7)' }, { opacity: 1, transform: 'translate(-50%,-100%)', offset: 0.12 }, { opacity: 1, transform: 'translate(-50%,-100%)', offset: 0.8 }, { opacity: 0, transform: 'translate(-50%,-140%)' }], { duration: 2200 });
  setTimeout(() => p.remove(), 2150);
}
let schapen = 0;
document.querySelectorAll('.schaap').forEach(el => el.addEventListener('click', () => {
  schapen++;
  praat(el, schapen === 21 ? '21 schapen. Tot de 21e!' : schapen === 1 ? '1 schaap…' : `${schapen} schapen…`);
  if (!rustig) el.animate([{ transform: 'none' }, { transform: 'translateY(-70%) rotate(-10deg)', offset: 0.45, easing: 'ease-in' }, { transform: 'none' }], { duration: 620, easing: 'ease-out' });
}));
$('marmot').addEventListener('click', () => {
  if (document.body.classList.contains('feest')) return praat($('marmot'), 'Proost!');
  if ($('marmot').classList.contains('gluurt')) return;
  $('marmot').classList.add('gluurt');
  praat($('marmot'), 'Is het al zover?');
  setTimeout(() => $('marmot').classList.remove('gluurt'), 2300);
});
$('koe').addEventListener('click', () => ringBell());
$('dorp').addEventListener('click', e => {
  if (rustig || e.target.closest('button')) return;
  const r = $('dorp').getBoundingClientRect();
  if (e.clientY - r.top < berg2.vloer * 0.75) vallend = { x: e.clientX - r.left - 60, y: e.clientY - r.top - 20, t: 0 };
});

/* ---------- Antwoord ---------- */

// Echte Zwitserse koeienbel, CC0: freesound.org/people/Sadiquecat/sounds/801793 en 801799
// Al bij het openen geladen, zodat de bel meteen klinkt bij de klik
const laad = url => fetch(url).then(res => res.arrayBuffer())
  .then(data => new OfflineAudioContext(1, 1, 44100).decodeAudioData(data)).catch(console.error);
const bell = laad('koebel.mp3');
// Gejuich bij het vuur, CC0: freesound.org/people/jayfrosting/sounds/333420
const gejuich = laad('gejuich.mp3');
let audio, geluiden = 0;
async function ringBell() {
  // Geluid mag alleen starten vanuit de klik zelf, dus vóór de eerste await
  audio ??= new AudioContext();
  audio.resume();
  const buffer = await bell;
  if (!buffer) return;
  const source = speel(buffer, 0.6);
  source.onended = () => { if (!--geluiden) [$('koe'), $('pas')].forEach(el => el.classList.remove('luidt')); };
  geluiden++;
  [$('koe'), $('pas')].forEach(el => el.classList.add('luidt'));
}
function speel(buffer, sterkte) {
  const source = audio.createBufferSource(), volume = audio.createGain();
  volume.gain.value = sterkte;
  source.buffer = buffer;
  source.connect(volume).connect(audio.destination);
  source.start();
  return source;
}
async function speelGejuich() {
  const buffer = await gejuich;
  if (buffer && audio) speel(buffer, 0.35);
}

// De /exec-URL van het Apps Script bij de Google Sheet (zie google-sheet.gs)
const SHEET_URL = 'https://script.google.com/macros/s/AKfycbwiPw5MIz-lCBU3oA-0ZQgpHcSCs409XEF4ORlPCfCKxxg5sYpEtPK86WU3iR4L81ZE/exec';
const nameInput = $('name'), thanks = $('thanks'), buttons = document.querySelectorAll('.knoppen button');
const gekozen = () => document.querySelector('[name=count]:checked').value;

// Pas bedanken als het antwoord echt in de Sheet staat
async function reply(coming, message, celebrate) {
  nameInput.value = nameInput.value.trim();
  if (!nameInput.reportValidity()) return;
  buttons.forEach(b => b.disabled = true);
  $('melding').textContent = '';
  thanks.textContent = 'Even geduld…';
  try {
    const res = await fetch(SHEET_URL, {
      method: 'POST',
      body: new URLSearchParams({ name: nameInput.value, coming, count: gekozen() })
    });
    if (!(await res.json()).ok) throw new Error('niet opgeslagen');
    thanks.textContent = message;
  } catch (err) {
    console.error(err);
    thanks.textContent = 'Oeps, je antwoord is niet verstuurd. Probeer het nog eens of stuur ons een berichtje.';
    return;
  } finally {
    buttons.forEach(b => b.disabled = false);
  }
  celebrate();
}
$('yes').addEventListener('click', () => {
  const n = parseInt(gekozen(), 10), wie = nameInput.value.trim();
  reply('ja', n === 1 ? 'Super, we zien je graag met 1 persoon!' : `Super, we zien jullie graag met ${n} personen!`, () => vier(wie, n));
  // De bel wacht niet op Google; het bedankje en het feest wel
  if (nameInput.value) ringBell();
});
$('no').addEventListener('click', () => reply('nee', 'Jammer, bedankt voor het laten weten.', lawine));
$('aantal').addEventListener('change', () => zetAantal(parseInt(gekozen(), 10)));

/* ---------- Nachtjes slapen ---------- */
{
  // De kalenderdag in Nederland telt, ook als iemand de uitnodiging ver weg opent
  const vandaag = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const [jaar, maand, dag] = vandaag.split('-').map(Number), nachten = (Date.UTC(jaar, 11, 21) - Date.UTC(jaar, maand - 1, dag)) / 864e5;
  if (nachten >= 0 && nachten <= 60) $('nachtjes').textContent = nachten === 0 ? 'Vandaag is het zover!' : `Nog ${nachten} ${nachten === 1 ? 'nachtje' : 'nachtjes'} slapen`;
}

/* ---------- Alles aan het lopen ---------- */

const sneeuw = [];
function tekenVlokken(dt) {
  const { clientWidth: W, clientHeight: H } = $('vlok');
  const n = W < 700 ? 34 : 80;
  while (sneeuw.length < n) sneeuw.push({ x: Math.random(), y: Math.random(), d: 0.3 + Math.random() * 0.7, f: Math.random() * 7 });
  vlokken.clearRect(0, 0, W, H);
  vlokken.fillStyle = '#fff';
  sneeuw.forEach(v => {
    v.f += dt;
    v.y += dt * v.d * 46 / H;
    if (v.y > 1.02) { v.y = -0.02; v.x = Math.random(); }
    vlokken.globalAlpha = 0.35 + v.d * 0.5;
    vlokken.beginPath();
    vlokken.arc(v.x * W + Math.sin(v.f * 0.9) * 16 * v.d, v.y * H, v.d * (W < 700 ? 2.6 : 3.4), 0, 7);
    vlokken.fill();
  });
}

const inBeeld = new Set();
const kijker = new IntersectionObserver(lijst => lijst.forEach(e => {
  e.target.classList.toggle('uit', !e.isIntersecting);
  inBeeld[e.isIntersecting ? 'add' : 'delete'](e.target.id);
}));
['top', 'helling1', 'helling2', 'dorp'].forEach(id => kijker.observe($(id)));

let vorigeTijd = 0, vorigeScroll = -1;
function lus(nu) {
  const dt = Math.min(0.05, (nu - vorigeTijd) / 1000);
  vorigeTijd = nu;
  if (scrollY !== vorigeScroll) {
    vorigeScroll = scrollY;
    $('schemer').style.opacity = klem(scrollY / (innerHeight * 0.85), 0, 0.92);
  }
  beweegGroep(dt);
  if (inBeeld.has('top')) veerTitel(dt);
  if (inBeeld.has('dorp')) tekenHemel(dt);
  tekenVlokken(dt);
  requestAnimationFrame(lus);
}

let breedte = 0;
function bouw() {
  breedte = $('wereld').clientWidth;
  maakTitel(); spanKabel(); tekenBergen(); tekenNachtberg(); meetDoeken(); legBaan();
  if (naam) schrijfNaam(nameInput.value.trim());
  if (rustig) { beweegGroep(0); tekenHemel(0); }
}
bouw();
zetAantal(parseInt(gekozen(), 10)); // Firefox onthoudt de keuze na herladen
beweegGroep(0);
// Op telefoons verandert de hoogte steeds door de adresbalk: alleen opnieuw bouwen als de pagina zelf verandert
let wacht;
new ResizeObserver(() => { clearTimeout(wacht); wacht = setTimeout(() => { if ($('wereld').clientWidth !== breedte || $('wereld').clientHeight !== bouw.hoogte) { bouw.hoogte = $('wereld').clientHeight; bouw(); beweegGroep(0); } }, 120); }).observe($('wereld'));
bouw.hoogte = $('wereld').clientHeight;
if (rustig) addEventListener('scroll', () => { beweegGroep(0); $('schemer').style.opacity = klem(scrollY / (innerHeight * 0.85), 0, 0.92); }, { passive: true });
else requestAnimationFrame(lus);
