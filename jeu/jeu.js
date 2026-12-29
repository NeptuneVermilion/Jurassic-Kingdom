{
const $ = i => document.getElementById(i), ic = i => `<svg class="i"><use href="#${i}"/></svg>`, esc = s => String(s).replace(/[&<>"']/g, m => `&#${m.charCodeAt(0)};`);
const fmt = n => { n = Math.floor(n); return n >= 1e6 ? (n / 1e6).toFixed(n < 1e7 ? 2 : 1).replace('.', ',') + ' M' : n >= 1e5 ? Math.floor(n / 1e3) + ' k' : n.toLocaleString('fr-CA'); };
const dur = s => { s = Math.ceil(s); return s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.floor(s % 3600 / 60)} min` : s >= 60 ? `${Math.floor(s / 60)} min${s % 60 ? ' ' + s % 60 + ' s' : ''}` : s + ' s'; };
const CLE = 'jurassic-kingdom-2', CALME = matchMedia('(prefers-reduced-motion:reduce)').matches;
let S, sauveOK = true, son = true, ferme = false;

// ===== Partie =====
function parc0(p) { const parcelles = Array(NP * NP).fill(0); for (const i of [14, 15, 20, 21]) parcelles[i] = 1; const ents = [{ i: 1, t: 'centre', x: 16, y: 12, n: 1, acc: 0 }], routes = []; for (let y = 15; y < (p ? 19 : 23); y++) routes.push(y * N + 17); return { own: p ? 0 : 1, parcelles, ents, routes, deb: [] }; }
function neuve() {
  const s = { v: 3, pieces: 2000, h: 120, c: 40, k: 200, f: 200, am: [1, 0, 0], ex: [null, null, null], po: [0, 1, 2].map(() => [0, 1].map(() => ({ n: 1, q: 0, r: 0, s: 0 }))), a: 15, d: 60, gen: 0, vu: {}, re: {}, L: 1, xp: 0, p: 0, id: 20, adn: { tri: 100 }, rg: [1, 1, 1], md: [{}, {}, {}], an: {}, mi: 0, st: { rec: 0, frag: 0, amb: 0, exp: 0 }, son: 1, q: 1, last: Date.now(), parcs: [0, 1, 2].map(parc0) };
  const q = s.parcs[0]; for (let x = 13; x < 23; x++) if (x !== 17) q.routes.push(18 * N + x);
  q.ents.push({ i: 2, t: 'enclos', sp: 'tri', x: 18, y: 15, n: 1, acc: 40, b: 0 }, { i: 3, t: 'ferme', x: 15, y: 16, n: 1, acc: 50, b: 0 }, { i: 4, t: 'labo', x: 18, y: 19, n: 1 }, { i: 5, t: 'arene', x: 14, y: 19, n: 1 }, { i: 6, t: 'plante', x: 21, y: 17, n: 1 }, { i: 7, t: 'plante', x: 15, y: 15, n: 1 });
  return s;
}
// une sauvegarde importée n'est jamais affichée telle quelle : tout repasse par des nombres et des noms connus
function lire(o) {
  if (!o || !Array.isArray(o.parcs) || o.parcs.length !== 3) return null;
  const nb = (v, a, b, d = a) => { v = Number(v); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; }, s = neuve(), gros = 1e12;
  for (const k of ['pieces', 'h', 'c', 'a', 'xp']) s[k] = nb(o[k], 0, gros); s.L = Math.floor(nb(o.L, 1, 99)); s.p = Math.floor(nb(o.p, 0, 2)); s.rg = [0, 1, 2].map(p => Math.floor(nb(Array.isArray(o.rg) ? o.rg[p] : p ? 1 : o.rang, 1, ETAPES + 1))); s.an = {}; for (let p = 0; p < 3; p++) for (let i = 0; i < CAPA.length; i++) if (o.an?.[p + '-' + i]) s.an[p + '-' + i] = 1; s.md = [0, 1, 2].map(p => { const r = {}; for (let i = 1; i < s.rg[p]; i++) r[i] = Math.floor(nb(o.md?.[p]?.[i], 1, 3)); return r; }); s.mi = Math.floor(nb(o.mi, 0, 99)); s.id = Math.floor(nb(o.id, 20, 1e9)); s.son = o.son ? 1 : 0; s.q = o.q === 0 ? 0 : 1; s.last = nb(o.last, 0, 1e15, Date.now());
  const vieux = !(o.v >= 3), dec = vieux ? 6 : 0; // anciennes parties : île de 24x24, recentrée dans la nouvelle
  if (vieux) s.mi += s.mi > 11 ? 2 : s.mi > 4 ? 1 : 0;
  s.st = { rec: nb(o.st?.rec, 0, gros), frag: nb(o.st?.frag, 0, gros), amb: nb(o.st?.amb, 0, gros), exp: nb(o.st?.exp, 0, gros) }; s.k = nb(o.k, 0, gros, 200); s.f = nb(o.f, 0, gros, 200);
  s.am = [0, 1, 2].map(p => vieux ? (p ? 1 : 1 + Math.max(0, (o.parcs[0]?.parcelles || []).filter(Boolean).length - 4)) : Math.floor(nb(o.am?.[p], 0, 9999)));
  s.po = [0, 1, 2].map(p => [0, 1].map(i => { const x = o.po?.[p]?.[i], q = Math.floor(nb(x?.q, 0, PORT.max)); return { n: Math.floor(nb(x?.n, 1, PORT.nmax)), q, r: q ? nb(x?.r, 0, PORT.s, PORT.s) : 0, s: Math.floor(nb(x?.s, 0, gros)) }; }));
  s.ex = [0, 1, 2].map(p => { const x = p && o.ex?.[p]; if (!x) return null; const r = { r: nb(x.r, 0, EXPE.s), n: Math.floor(nb(x.n, 1, 3)) }; if (Array.isArray(x.pods)) { r.r = 0; r.pods = x.pods.slice(0, 3).map(d => ({ t: ['a', 'o', 'h', 'c', 'k', 'f'].includes(d?.t) ? d.t : 'o', q: Math.floor(nb(d?.q, 1, 1e6)), o: d?.o ? 1 : 0 })); } return r; });
  s.d = o.d === undefined ? 60 : Math.floor(nb(o.d, 0, 1e9)); s.gen = o.gen === undefined ? GEN_PARC * o.parcs.reduce((a, q) => a + Math.max(0, (q?.parcelles || []).filter(Boolean).length - 4), 0) : Math.floor(nb(o.gen, 0, 999)); for (const e of ESP) if (o.vu?.[e.id]) s.vu[e.id] = 1; s.adn = {}; for (const e of ESP) { if (o.adn?.[e.id]) s.adn[e.id] = Math.floor(nb(o.adn[e.id], 0, 100) / 10) * 10; if (o.re?.[e.id] || s.adn[e.id]) s.re[e.id] = 1; }
  s.parcs = o.parcs.map((q, p) => ({
    own: q?.own || !p ? 1 : 0, parcelles: Array.from({ length: NP * NP }, (_, i) => { if (!vieux) return q?.parcelles?.[i] ? 1 : 0; const x = i % NP - 1, y = Math.floor(i / NP) - 1; return x >= 0 && y >= 0 && x < 4 && y < 4 && q?.parcelles?.[y * 4 + x] ? 1 : 0; }),
    routes: [...new Set((q?.routes || []).map(Number).filter(r => Number.isInteger(r) && r >= 0 && r < (vieux ? 576 : N * N)).map(r => vieux ? (Math.floor(r / 24) + 6) * N + r % 24 + 6 : r))],
    deb: (Array.isArray(q?.deb) ? q.deb : []).slice(0, 400).map(d => { const r = { x: Math.floor(nb(d?.x, 0, N - 1)), y: Math.floor(nb(d?.y, 0, N - 1)), k: d?.k ? 1 : 0 }; if (d?.a) r.a = 1; if (d?.r) r.r = nb(d.r, 0, 300); return r; }),
    ents: (q?.ents || []).filter(e => e && (e.t === 'enclos' ? E[e.sp] : Object.hasOwn(BAT, e.t))).map(e => { const r = { i: Math.floor(nb(e.i, 1, 1e9)), t: e.t, x: Math.floor(nb(e.x, 0, N - 1)) + dec, y: Math.floor(nb(e.y, 0, N - 1)) + dec, n: Math.floor(nb(e.n, 1, 40)), acc: nb(e.acc, 0, 1e6), b: nb(e.b, 0, 1e6) }; if (e.t === 'enclos') r.sp = e.sp; if (e.ev) { r.n = Math.min(40, r.n + 1); r.b = nb(e.ev, 1, 1e6); } if (e.gn !== undefined) r.gn = Math.floor(nb(e.gn, 0, 9)); if (e.pret) r.pret = 1; return r; })
  }));
  if (!s.parcs[s.p].own) s.p = 0; return s.parcs[0].ents.some(e => e.t === 'centre') ? s : null;
}
const sauver = () => { S.last = Date.now(); if (ferme) return; try { localStorage.setItem(CLE, JSON.stringify(S)); sauveOK = true; } catch { sauveOK = false; } };
const P = () => S.parcs[S.p], larg = e => e.t === 'enclos' ? E[e.sp].w : BAT[e.t].w;

// ===== Carte : occupation, chemins reliés, bonus déco =====
let occ, rset, rel, foule = [];
const pOf = (x, y) => Math.floor(y / PAR) * NP + Math.floor(x / PAR);
function analyse(q) {
  const o = new Map(), R = new Set(q.routes); q.ents.forEach(e => { const w = larg(e); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) o.set((e.y + y) * N + e.x + x, e); }); q.deb.forEach(d => o.set(d.y * N + d.x, d));
  const bord = e => { const w = larg(e), r = []; for (let k = 0; k < w; k++) for (const [x, y] of [[e.x + k, e.y - 1], [e.x + k, e.y + w], [e.x - 1, e.y + k], [e.x + w, e.y + k]]) if (x >= 0 && y >= 0 && x < N && y < N) r.push(y * N + x); return r; };
  const ok = new Set(), file = bord(q.ents.find(e => e.t === 'centre')).filter(i => R.has(i)); file.forEach(i => ok.add(i));
  while (file.length) { const i = file.pop(), x = i % N; for (const j of [x ? i - 1 : -1, x < N - 1 ? i + 1 : -1, i - N, i + N]) if (R.has(j) && !ok.has(j)) { ok.add(j); file.push(j); } }
  const liens = new Set(q.ents.filter(e => e.t === 'centre' || bord(e).some(i => ok.has(i))).map(e => e.i));
  return { o, R, ok, liens };
}
let ana = [];
function maj() { ana = S.parcs.map(analyse); ({ o: occ, R: rset, ok: rel } = ana[S.p]); const r = [...rel], n = Math.min(14, Math.ceil(r.length / 7)); foule = Array.from({ length: n }, (_, i) => { const a = r[(i * 7) % r.length]; return { a, b: a, t: 1, v: .75 + (i % 4) * .1, k: i, r: 0 }; }); sale = true; }
const relie = (e, p = S.p) => ana[p].liens.has(e.i);
const centreDe = e => [e.x + larg(e) / 2, e.y + larg(e) / 2];
function bonus(e, q) { const [x, y] = centreDe(e); let b = 0; for (const d of q.ents) { const k = BAT[d.t]; if (k?.cat === 'deco') { const [u, v] = centreDe(d); if (Math.max(Math.abs(u - x), Math.abs(v - y)) <= k.ray + larg(e) / 2) b += k.bonus; } } return Math.min(BONUS_MAX, b); }
const actif = e => !e.b && !e.pret, src = e => e.t === 'enclos' ? E[e.sp] : BAT[e.t], prod = e => !!src(e).cy;
const taux = (e, q) => (e.t === 'enclos' ? F.gainDino(E[e.sp], e.n) : F.gainBat(BAT[e.t], e.n)) * (e.t !== 'enclos' && BAT[e.t].cat === 'nour' ? 1 : 1 + bonus(e, q) / 100);
const cyc = e => src(e).cy * 60, stock = (e, q) => taux(e, q) * Math.min(e.acc || 0, cyc(e)) / 60, plein = e => prod(e) && actif(e) && (e.acc || 0) >= cyc(e);

// ===== Temps : tout avance selon l'horloge, même quand le jeu est fermé =====
function avance(dt) {
  for (const p of [1, 2]) { const x = S.ex[p]; if (x && !x.pods) { x.r -= dt; if (x.r <= 0) { x.r = 0; x.pods = Array.from({ length: x.n }, () => tirage(p)); dit(`${EXPE.p[p].v} est revenu avec ${x.n} pod${x.n > 1 ? 's' : ''} !`); note([392, 523, 659], .12); } } }
  S.po.forEach((L, p) => { if (S.parcs[p].own) L.forEach((x, i) => { let t = dt; while (x.q && t > 0) { if (t < x.r) { x.r -= t; t = 0; } else { t -= x.r; x.q--; x.s += PORT.cale(x.n, p); x.r = x.q ? PORT.s : 0; if (p === S.p) dit(`Un bateau est arrivé au ${PORT.n[PORT.r[p][i]]} !`); } } }); });
  let vide = 0; S.parcs.forEach((q, p) => { for (const d of q.deb) if (d.r) { d.r -= dt; if (d.r <= 0) { d.fin = 1; vide = 1; butin(d, p); } } if (vide) q.deb = q.deb.filter(d => !d.fin); }); if (vide) maj();
  S.parcs.forEach((q, p) => { if (!q.own) return; for (const e of q.ents) { let r = dt;
    if (e.b) { const u = Math.min(e.b, r); e.b -= u; r -= u; if (e.b < .01) { e.b = 0; sale = true; if (e.t === 'enclos') { e.pret = 1; dit(`L’œuf de ${E[e.sp].n} est prêt à éclore !`); } else dit(`${BAT[e.t].n} : chantier terminé !`); } }
    if (r > 0 && prod(e) && actif(e) && relie(e, p)) e.acc = Math.min(cyc(e), (e.acc || 0) + r);
  } });
}

// ===== Débris, ambre et expéditions =====
const alea = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
function seme(q, i, p) { // 9 débris sur 9 cases différentes ; au Parc Terrestre, l'un d'eux cache l'ambre
  const X = i % NP * PAR, Y = Math.floor(i / NP) * PAR, c = Array.from({ length: PAR * PAR }, (_, k) => k).sort(() => Math.random() - .5).slice(0, DEBRIS[0].nb + DEBRIS[1].nb), l = p ? -1 : alea(0, c.length - 1);
  c.forEach((k, n) => { const d = { x: X + k % PAR, y: Y + Math.floor(k / PAR), k: n < DEBRIS[0].nb ? 0 : 1 }; if (n === l) d.a = 1; q.deb.push(d); });
}
function butin(d, p) {
  const K = DEBRIS[d.k], ici = p === S.p; xp(d.k ? 25 : 5); if (d.a) { S.am[0]++; S.st.amb++; if (ici) bulles.push({ x: d.x + .5, y: d.y + .5, m: '+1 ambre', f: '#ffb52e', t: 0 }); dit('Ambre fossilisée trouvée ! Analyse-la au labo.'); note([659, 880, 1175], .1); }
  else { const v = alea(...K.or) * (p + 1); S.pieces += v; if (ici) bulles.push({ x: d.x + .5, y: d.y + .5, m: '+' + fmt(v), f: '#ffd257', t: 0 }); note([d.k ? 110 : 240], .08, 'square'); }
}
function debris(d) {
  const K = DEBRIS[d.k]; if (!d.r) { d.r = K.s; note([200, 160], .06, 'square'); sauver(); return; }
  if (!d.k) return; const c = F.hate(d.r); demande('Pierre en cours de destruction', `Encore ${dur(d.r)}. Tu peux terminer tout de suite avec ${c} billet${c > 1 ? 's' : ''}.`, `Terminer ${ic('ambre')}${c}`, () => { if (d.r > 0 && payeB(c)) { d.r = .001; avance(.01); sauver(); } });
}
const tirage = p => { const u = Math.random(), a = EXPE.ambre, b = EXPE.p[p].b; if (u < a) return { t: 'a', q: 1, o: 0 }; if (u < a + .2) return { t: 'o', q: alea(...EXPE.or), o: 0 }; return { t: b[u < a + .4 ? 0 : 1], q: EXPE.bouffe(S.L), o: 0 }; };
const amb = p => `<svg class="i am${p}"><use href="#amb"/></svg>`;

// ===== Sons =====
let ac; function note(f, d = .09, w = 'triangle') { if (!S.son) return; try { ac = ac || new AudioContext(); f.forEach((q, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * d * .8; o.type = w; o.frequency.setValueAtTime(q, t); g.gain.setValueAtTime(.09, t); g.gain.exponentialRampToValueAtTime(.001, t + d * 1.6); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d * 1.7); }); } catch { } }
const rugir = () => { if (!S.son) return; try { ac = ac || new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = 'sawtooth'; o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(48, t + .55); g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .6); o.connect(g).connect(ac.destination); o.start(); o.stop(t + .6); } catch { } };
function dit(m) { const d = document.createElement('div'); d.textContent = m; (dlg.open ? dlg.appendChild(toastD) : $('toast')).append(d); while (d.parentNode.children.length > 3) d.parentNode.firstChild.remove(); setTimeout(() => d.remove(), 3200); }
const dlg = $('dlg'), toastD = Object.assign(document.createElement('div'), { id: 'toast', style: 'position:absolute;top:70px' });

// ===== Gains, XP, missions =====
function xp(n) { S.xp += Math.round(n); while (S.xp >= F.xp(S.L)) { S.xp -= F.xp(S.L); S.L++; S.pieces += 300 * S.L; S.a += 10; S.d += 15; dit(`Niveau ${S.L} ! +${fmt(300 * S.L)} or, +10 billets, +15 dents`); note([523, 659, 784, 1047], .12); } }
const paye = n => { if (S.pieces < n) { dit(`Il te manque ${fmt(n - S.pieces)} d’or.`); note([160, 120]); return false; } S.pieces -= n; return true; };
const payeB = n => { if (S.a < n) { dit(`Il te manque ${n - S.a} billet${n - S.a > 1 ? 's' : ''}. Gagne-en avec les missions, l’arène et les niveaux.`); note([160, 120]); return false; } S.a -= n; return true; };
const payeA = p => { if (S.am[p] < 1) { dit(p ? `Il te faut une ${AMBRES[p].toLowerCase()} : envoie une expédition.` : 'Il te faut une ambre fossilisée : libère une parcelle et détruis ses débris.'); note([160, 120]); return false; } S.am[p]--; return true; };
const debl = e => e.bil || (S.adn[e.id] || 0) >= 100;
const tous = () => S.parcs.flatMap(q => q.ents), dinos = () => tous().filter(e => e.t === 'enclos' && !e.b && !e.pret);
function etat(m) { const d = dinos(); if (m.k.startsWith('bat:')) return tous().filter(e => e.t === m.k.slice(4) && !e.b).length; return { rec: S.st.rec, frag: S.st.frag, rang: Math.max(...S.rg) - 1, esp: d.length, niv: Math.max(0, ...d.map(e => e.n)), stade: Math.max(0, ...d.map(e => F.stade(e.n))), parc: S.parcs.reduce((a, q) => a + q.parcelles.reduce((x, y) => x + y) - 4, 0), ile: S.parcs.filter(q => q.own).length, amb: S.st.amb, exp: S.st.exp }[m.k]; }
const bulles = [];
const vole = (e, m, f) => { const [x, y] = centreDe(e); bulles.push({ x, y, m, f, t: 0 }); };
function recolte(e, muet) {
  const q = P(), v = Math.floor(stock(e, q)); if (v < 1 || !actif(e)) return 0; e.acc = 0; const k = BAT[e.t]?.cat === 'nour' ? BAT[e.t].r : 'pieces'; S[k] += v; S.st.rec++; if (k === 'pieces') xp(Math.ceil(v / 15)); else xp(2);
  vole(e, '+' + fmt(v), { pieces: '#ffd257', h: '#b8f07a', c: '#ffb3a3', k: '#ffa07a', f: '#a9d8f5' }[k]); if (!muet) note([880, 1175], .06); return v;
}

// ===== Affichage 3D + étiquettes par-dessus =====
const cv = $('jeu'), sur = $('sur'), g = sur.getContext('2d'); let W, H, D, sale = true, parcVu = -1, PRET = false;
function taille() { D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; sur.width = W * D; sur.height = H * D; if (PRET) M.taille(); }
const vise0 = () => M.recadre();
function etiq(x, y, m, f, bg, t = 15) { g.font = `400 ${t}px "Lilita One",sans-serif`; const w = g.measureText(m).width + 18; g.fillStyle = bg; g.beginPath(); g.roundRect(x - w / 2, y - 13, w, 26, 13); g.fill(); g.fillStyle = f; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(m, x, y); }
const icn = {}; function icone(id, x, y, s) { if (!icn[id]) { const i = new Image(), v = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="72" height="72" color="#8a3f12">${$(id).innerHTML}</svg>`; i.src = 'data:image/svg+xml,' + encodeURIComponent(v); icn[id] = i; } if (icn[id].complete && icn[id].naturalWidth) g.drawImage(icn[id], x - s / 2, y - s / 2, s, s); }
let lab = null, labP = [];
const ancre = e => { const [x, y] = centreDe(e); return M.ecran(x, M.haute(e.i) + .12, y); };
function dessine(t, d) {
  if (parcVu !== S.p) { M.parc(parcVu = S.p); sale = true; }
  if (sale) { sale = false; const q = P(); M.terrain(q, rset, rel, occ, !!mode); M.sync(q); }
  if (mode?.k === 'pose') M.fantome(mode, libre(mode.x, mode.y, mode.w, mode.e)); else M.fantome(null);
  M.marque(sel, sel ? larg(sel) : 1);
  M.gens(foule.map(f => { const X = f.a % N, Y = Math.floor(f.a / N), dx = f.b % N - X, dy = Math.floor(f.b / N) - Y; let e = Math.atan2(dx, dy) - f.r; e = Math.atan2(Math.sin(e), Math.cos(e)); if (dx || dy) f.r += e * Math.min(1, d * 7); return [X + dx * f.t + .5, Y + dy * f.t + .5, f.r, 0]; }));
  M.bateaux(S.po[S.p].map(x => ({ q: x.q, u: x.q ? 1 - x.r / PORT.s : 0 })), t); M.rendu(t, d); g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); if ($('titre') || dlg.open) return; const q = P();
  if (!mode) {
    const k = q.parcelles.reduce((a, b) => a + b) - 4;
    q.parcelles.forEach((o, i) => { if (!o && voisine(i)) { const [a, b, ok] = M.ecran((i % NP) * PAR + 3, 1.7, Math.floor(i / NP) * PAR + 3); if (ok) { etiq(a + 10, b, fmt(F.parcelle(k) * (S.p + 1)), '#4a2a10', '#fff3d4', 16); icone('coin', a - 34, b, 27); } } });
    for (const d of q.deb) if (d.r) { const [a, b, ok] = M.ecran(d.x + .5, .9, d.y + .5), u = 1 - d.r / DEBRIS[d.k].s; if (ok) { g.lineWidth = 7; g.strokeStyle = '#0c3a33'; g.beginPath(); g.arc(a, b, 15, 0, 7); g.stroke(); g.strokeStyle = '#ffb52e'; g.lineWidth = 5; g.beginPath(); g.arc(a, b, 15, -1.57, -1.57 + u * 6.283); g.stroke(); if (d.k) etiq(a, b - 30, dur(d.r), '#fff3d4', '#0c3a33', 13); } }
    labP = PORT.r[S.p].map((k, i) => { const v = M.port(i), x = S.po[S.p][i]; if (!v[2]) return null; const h = v[1] + (x.s && !CALME ? Math.sin(t * 3 + i) * 3 : 0); g.fillStyle = x.s ? '#fff3d4' : '#23292b'; g.strokeStyle = x.s ? '#5a2f0e' : '#e6ebec'; g.lineWidth = 3; g.beginPath(); g.moveTo(v[0] - 8, h + 16); g.lineTo(v[0], h + 30); g.lineTo(v[0] + 8, h + 16); g.closePath(); g.stroke(); g.fill(); g.beginPath(); g.roundRect(v[0] - 20, h - 20, 40, 38, 9); g.stroke(); g.fill();
      if (x.s) icone(k, v[0], h - 1, 30); else { g.strokeStyle = '#e6ebec'; g.beginPath(); g.arc(v[0], h - 1, 11, 0, 7); g.moveTo(v[0], h - 8); g.lineTo(v[0], h - 1); g.lineTo(v[0] + 5, h + 2); g.stroke(); if (x.q) etiq(v[0], h - 34, `${x.q} bateau${x.q > 1 ? 'x' : ''}, ${dur(x.r)}`, '#fff', '#23292bdd', 13); } return v; });
    if (S.p) { const x = S.ex[S.p], v = M.engin(!x || !!x.pods); lab = null; if (v && v[2]) { lab = v; etiq(v[0], v[1], x ? x.pods ? 'Pods à ouvrir !' : `Retour dans ${dur(x.r)}` : 'Expédition', x?.pods ? '#5a2f0e' : '#fff3d4', x?.pods ? '#ffb52e' : '#1b6f8f', 16); } }
    for (const e of q.ents) { const [a, h, ok] = ancre(e), sa = CALME ? 0 : Math.sin(t * 3 + e.i) * 3; if (!ok) continue;
      if (e.b) etiq(a, h, dur(e.b), '#fff3d4', '#0c3a33'); else if (e.pret) etiq(a, h + sa, 'Éclosion !', '#5a2f0e', '#ffb52e', 17);
      else if (prod(e) && !relie(e)) etiq(a, h, 'Chemin coupé', '#fff', '#d8432f');
      else if (plein(e)) { g.fillStyle = '#fff3d4'; g.strokeStyle = '#5a2f0e'; g.lineWidth = 2; g.beginPath(); g.arc(a, h + sa, 21, 0, 7); g.stroke(); g.beginPath(); g.moveTo(a - 7, h + sa + 17); g.lineTo(a, h + sa + 30); g.lineTo(a + 7, h + sa + 17); g.fill(); g.beginPath(); g.arc(a, h + sa, 21, 0, 7); g.fill(); icone(BAT[e.t]?.cat === 'nour' ? BAT[e.t].r : 'coin', a, h + sa, 30); }
    }
  }
  for (const b of bulles) { const [x, y] = M.ecran(b.x, 1.3 + b.t * .9, b.y); g.globalAlpha = Math.max(0, Math.min(1, 2.4 - b.t * 2)); g.font = '400 26px "Lilita One",sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = '#3d1a08'; g.strokeText(b.m, x, y); g.fillStyle = b.f; g.fillText(b.m, x, y); }
  g.globalAlpha = 1;
}
const voisine = i => { const x = i % NP, y = Math.floor(i / NP), q = P().parcelles; return !!((x && q[i - 1]) || (x < NP - 1 && q[i + 1]) || (y && q[i - NP]) || (y < NP - 1 && q[i + NP])); };
function libre(x, y, w, moi) { for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const u = x + i, v = y + j; if (u < 0 || v < 0 || u >= N || v >= N || !P().parcelles[pOf(u, v)]) return false; const o = occ.get(v * N + u); if ((o && o !== moi) || rset.has(v * N + u)) return false; } return true; }

// ===== Souris, doigts, clavier =====
let sel = null, mode = null; const pts = new Map(); let geste = null;
const caseDe = (x, y) => M.vise(x, y);
// étiquette en bas à droite : nom et récolte de ce qui est sous la souris
let tsv = 0; function survol(x, y) {
  const n = performance.now(); if (n - tsv < 110 || !PRET || combat) return; tsv = n; const e = M.touche(x, y), b = $('info'); if (!e) { b.hidden = true; return; } const k = src(e), q = P(); $('inn').textContent = k.n; const pr = prod(e);
  $('inv').innerHTML = pr ? `${ic(BAT[e.t]?.cat === 'nour' ? k.r : 'coin')} ${fmt(taux(e, q) * k.cy)} / ${k.cy} min` : k.cat === 'deco' ? `+${k.bonus} % de gains` : 'Toucher pour ouvrir'; b.hidden = false;
}
cv.addEventListener('pointerleave', () => { $('info').hidden = true; });
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); geste = { x: e.clientX, y: e.clientY, bouge: pts.size > 1, tour: e.button === 2 || e.button === 1, peint: mode?.k === 'route' && pts.size === 1 && !e.button, vu: new Set() }; if (geste.peint) peindre(e.clientX, e.clientY); });
cv.addEventListener('pointermove', e => {
  if (!pts.has(e.pointerId)) { if (e.pointerType === 'mouse' && !mode) survol(e.clientX, e.clientY); if (mode?.k === 'pose' && e.pointerType === 'mouse' && !mode.fixe) placer(e.clientX, e.clientY); return; }
  const a = pts.get(e.pointerId), n = [e.clientX, e.clientY];
  if (pts.size === 2) {
    const o = [...pts].find(p => p[0] !== e.pointerId)[1], k = Math.hypot(n[0] - o[0], n[1] - o[1]) / (Math.hypot(a[0] - o[0], a[1] - o[1]) || 1);
    let r = Math.atan2(n[1] - o[1], n[0] - o[0]) - Math.atan2(a[1] - o[1], a[0] - o[0]); if (r > 3) r -= 6.2832; if (r < -3) r += 6.2832;
    M.glisse((a[0] + o[0]) / 2, (a[1] + o[1]) / 2, (n[0] + o[0]) / 2, (n[1] + o[1]) / 2); M.zoom(1 / k); M.tourne(r);
  } else if (geste?.peint) peindre(...n);
  else { if (Math.hypot(n[0] - geste.x, n[1] - geste.y) > 7) geste.bouge = true; if (geste.bouge) geste.tour ? M.tourne((a[0] - n[0]) * .006) : M.glisse(...a, ...n); }
  pts.set(e.pointerId, n);
});
const fin = e => { if (!pts.delete(e.pointerId)) return; if (e.type === 'pointerup' && geste && !geste.bouge && !geste.peint && !geste.tour && !pts.size) tape(e.clientX, e.clientY); if (geste?.peint && !pts.size) sauver(); if (pts.size) { geste.bouge = true; geste.peint = false; } };
cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin); cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); M.zoom(Math.exp(e.deltaY * .0012)); }, { passive: false });
addEventListener('resize', taille);
addEventListener('keydown', e => {
  if (combat || dlg.open || $('titre') || /TEXTAREA|INPUT/.test(e.target.tagName)) return; const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (k) { const c = Math.cos(M.vue.a), s = Math.sin(M.vue.a), v = M.vue.d * .05; M.cible.x += (k[0] * c + k[1] * s) * v; M.cible.z += (-k[0] * s + k[1] * c) * v; M.borne(); }
  else if (e.key === 'Escape') { finMode(); fermeFiche(); } else if (e.key === '+') M.zoom(.8); else if (e.key === '-') M.zoom(1.25); else if (/^[qa]$/i.test(e.key)) M.tourne(-.4); else if (/^e$/i.test(e.key)) M.tourne(.4);
});
function placer(x, y) { const [a, b] = caseDe(x, y), o = Math.floor(mode.w / 2); mode.x = a - o; mode.y = b - o; }
function peindre(x, y) {
  const [a, b] = caseDe(x, y), i = b * N + a; if (a < 0 || b < 0 || a >= N || b >= N || geste.vu.has(i)) return; geste.vu.add(i);
  if (mode.gomme) { if (rset.has(i)) { P().routes = P().routes.filter(r => r !== i); S.pieces += ROUTE / 2; maj(); } }
  else if (!rset.has(i) && !occ.has(i) && P().parcelles[pOf(a, b)]) { if (paye(ROUTE)) { P().routes.push(i); maj(); note([420], .04); } }
}
function tape(x, y) {
  if (mode?.k === 'pose') { placer(x, y); mode.fixe = true; barre(); return; }
  const q = P(); for (const e of q.ents) if (plein(e) || e.pret) { const [a, b, ok] = ancre(e); if (ok && Math.hypot(x - a, y - b) < 27) { e.pret ? eclore(e) : recolte(e); return; } }
  if (S.p && lab && Math.abs(x - lab[0]) < 75 && Math.abs(y - lab[1]) < 26) return panneau('expe');
  for (const i of [0, 1]) if (labP[i] && Math.hypot(x - labP[i][0], y - labP[i][1]) < 30) { if (S.po[S.p][i].s) prendsPort(i); return port(i); }
  const [a, b, fx, fz] = caseDe(x, y), e = M.touche(x, y); if (!e) for (const i of [0, 1]) if (Math.abs(fx - PORT.X[i]) < 3.200 && fz > PORT.Z - 3 && fz < PORT.Z + 5.500) return port(i);
  if (e) { if (e.pret) return eclore(e); if (e.t === 'labo') return panneau('labo'); if (e.t === 'arene') return panneau('arene'); sel = e; fiche(); if (plein(e)) { recolte(e); fiche(); } return; }
  fermeFiche(); if (a >= 0 && b >= 0 && a < N && b < N) { const i = pOf(a, b); if (!q.parcelles[i]) { if (voisine(i)) defriche(i); else dit('Libère d’abord une parcelle voisine.'); } else { const d = q.deb.find(d => d.x === a && d.y === b); if (d) debris(d); } }
}
function eclore(e) { delete e.pret; e.acc = 0; sale = true; xp(40 + E[e.sp].lvl * 25); vole(e, E[e.sp].n + ' !', '#ffd257'); rugir(); dit(e.n > 1 ? `${E[e.sp].n} éclot en ${STADES[F.stade(e.n)]} avec sa mutation !` : `Bienvenue au ${E[e.sp].n} bébé !`); sel = e; fiche(); sauver(); }
function defriche(i) { const k = P().parcelles.reduce((a, b) => a + b) - 4, c = F.parcelle(k) * (S.p + 1); demande('Libérer cette parcelle ?', `${PAR * PAR} cases de plus et ${GEN_PARC} génomes. Il faudra ensuite détruire ses débris : ${DEBRIS[0].nb} herbes (${dur(DEBRIS[0].s)}) et ${DEBRIS[1].nb} pierres (${dur(DEBRIS[1].s)}). ${S.p ? `Ils cachent de l’or. L’${AMBRES[S.p].toLowerCase()} vient des expéditions.` : 'L’un d’eux cache l’ambre fossilisée de la zone.'}`, `${ic('coin')} ${fmt(c)}`, () => { if (paye(c)) { P().parcelles[i] = 1; seme(P(), i, S.p); S.gen += GEN_PARC; dit(`+${GEN_PARC} génomes trouvés !`); xp(c / 25); maj(); note([200, 260, 330]); sauver(); } }); }
function demande(t, d, b, f) { ouvre(t, `<p style="font-size:18px;margin-bottom:18px">${d}</p><div class="act"><button id="oui">${b}</button><button class="s" id="non">Annuler</button></div>`, true); $('oui').onclick = () => { dlg.close(); f(); }; $('non').onclick = () => dlg.close(); }

// ===== Modes : poser, tracer les chemins =====
function barre() {
  const m = $('mode'); m.hidden = !mode; $('nav').hidden = !!mode; if (!mode) return; fermeFiche(1);
  if (mode.k === 'route') { m.innerHTML = `<p>${mode.gomme ? 'Glisse pour effacer (la moitié du prix est remboursée).' : `Glisse sur la carte pour tracer un chemin : ${ROUTE} pièces par case. Deux doigts ou les flèches pour déplacer la vue.`}</p><button id="gm" class="s">${mode.gomme ? 'Tracer' : 'Effacer'}</button><button id="fi">Terminé</button>`; $('gm').onclick = () => { mode.gomme = !mode.gomme; barre(); }; $('fi').onclick = finMode; }
  else { const ok = libre(mode.x, mode.y, mode.w, mode.e); m.innerHTML = `<p>${ok ? 'Touche une autre case pour déplacer, ou valide.' : 'Touche une zone libre et dégagée de ton île.'}</p><button class="s" id="an">Annuler</button><button id="po">Placer ici</button>`; $('an').onclick = finMode; $('po').onclick = poser; }
}
const finMode = () => { if (!mode) return; mode = null; sale = true; barre(); sauver(); };
function commence(m) { mode = m; sale = true; dlg.close(); fermeFiche(1); if (m.k === 'pose') { m.x = 9; m.y = 9; let best = 1e9; const [a, b] = caseDe(W / 2, H / 2); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (libre(x, y, m.w, m.e)) { let d = Math.hypot(x - a, y - b); for (let k = 0; k < m.w; k++) if ([[x + k, y - 1], [x + k, y + m.w], [x - 1, y + k], [x + m.w, y + k]].some(([u, v]) => u >= 0 && u < N && rel.has(v * N + u))) { d -= 12; break; } if (d < best) { best = d; m.x = x; m.y = y; } } M.cible.set(m.x + m.w / 2, 0, m.y + m.w / 2); M.borne(); } barre(); }
function poser() {
  const m = mode; if (!libre(m.x, m.y, m.w, m.e)) { dit('Cet endroit n’est pas libre.'); note([160, 120]); return; }
  if (m.e) { m.e.x = m.x; m.e.y = m.y; } else { if (m.bil ? !payeB(m.cout) : !paye(m.cout)) return; const e = { i: ++S.id, t: m.t, x: m.x, y: m.y, n: 1, acc: 0, b: m.t === 'enclos' ? E[m.sp].inc : BAT[m.t].b || 0 }; if (m.sp) e.sp = m.sp; P().ents.push(e); xp(m.bil ? m.cout * 20 : m.cout / 20); m.e2 = e; }
  note([260, 390, 520]); maj(); const e = m.e || m.e2; if ((e.t === 'enclos' || prod(e)) && !relie(e)) dit('Relie-le au Centre d’accueil avec un chemin pour gagner des revenus.');
  if (e.t === 'plante' && !m.e && S.pieces >= m.cout) { m.fixe = false; barre(); sauver(); return; } finMode();
}

// ===== Fiche d'un bâtiment ou d'un dinosaure =====
const fermeFiche = garde => { po = -1; $('fiche').hidden = true; sel = null; if (!garde && !mode) $('nav').hidden = false; };
function fiche() {
  const e = sel, f = $('fiche'); if (!e || mode) return; po = -1; f.hidden = false; $('nav').hidden = true; const q = P(), dino = e.t === 'enclos', k = src(e), co = prod(e) && !relie(e), attend = e.b; let h = '', act = '';
  if (dino) {
    const st = F.stade(e.n), bo = bonus(e, q), rp = F.repas(k, e.n), evo = e.n % 10 === 0 && e.n < 40;
    h = `<h2>${k.n}</h2><p>${med(k)}${STADES[st]}, niveau ${e.n} sur 40</p><p>${etoiles(e.b || e.pret ? Math.max(1, e.n - 1) : e.n)}</p><div class="stades">${STADES.map((_, i) => `<span><i style="width:${Math.max(0, Math.min(10, e.n - i * 10)) * 10}%"></i></span>`).join('')}</div>`;
    act = attend ? '' : evo ? `<button id="ev" class="gn">${ic('gen')} ${e.gn === undefined ? 'Muter : 1 génome' : `Mutation : ${e.gn} sur ${RECH.pas}`}</button>` : e.n < 40 ? `<button id="no">Nourrir ${ic(k.r)}${fmt(rp)}</button>` : '';
    f.dataset.g = `<div>Or par minute<b>${fmt(taux(e, q))}</b></div><div>Bonus décor<b>+${bo} %</b></div><div>Fureur<b>${fmt(F.fureur(k, e.n))} / ${fmt(k.fu)}</b></div><div>Points de vie<b>${fmt(F.pv(k, e.n))}</b></div><div>Point faible<b>${ATQ[k.fa]}</b></div><div>Attaque spéciale<b>${k.spe}</b></div>`;
  } else {
    const cat = k.cat, mx = 10; h = `<h2>${k.n}</h2><p>${cat === 'deco' ? `+${k.bonus} % de gains dans un rayon de ${k.ray} case${k.ray > 1 ? 's' : ''}` : `Niveau ${e.n} sur ${mx}. ${k.d}`}</p>`;
    if (cat !== 'deco' && !attend) act = e.n < mx ? `<button id="am">Améliorer ${ic('coin')}${fmt(F.amelio(k, e.n))}</button>` : '';
    f.dataset.g = cat === 'deco' ? '' : `<div>${cat === 'nour' ? 'Nourriture' : 'Or'} par minute<b>${fmt(taux(e, q))}</b></div><div>${cat === 'nour' ? 'Réserve pleine' : 'Bonus décor'}<b>${cat === 'nour' ? fmt(taux(e, q) * k.cy) : '+' + bonus(e, q) + ' %'}</b></div><div>Niveau suivant<b>${e.n < mx ? fmt(taux({ ...e, n: e.n + 1 }, q)) + '/min' : 'Maximum'}</b></div>`;
  }
  const dep = `<button class="s" id="dp">Déplacer</button>` + (k.cat === 'fixe' || dino ? '' : `<button class="s" id="ve">Vendre ${ic('coin')}${fmt(k.cout / 2)}</button>`);
  f.innerHTML = `<header><canvas id="fc" width="284" height="160"></canvas><div>${h}</div><button class="x" id="fy" aria-label="Fermer">✕</button></header>${co ? '<p class="al">Aucun chemin jusqu’au Centre d’accueil : pas de revenus. Ouvre Bâtir, puis Tracer des chemins.</p>' : ''}<div class="g" ${f.dataset.g ? '' : 'hidden'}>${f.dataset.g}</div>${prod(e) ? '<p id="tm" style="margin-bottom:10px;font-size:15px"></p>' : ''}<div class="act">${act}${attend ? `<button id="ac"></button>` : ''}${prod(e) && !attend ? '<button id="re">Récolter</button>' : ''}${dep}</div>`;
  $('fy').onclick = () => fermeFiche(); portrait($('fc'), e); minuterie();
  const on = (i, fn) => { const b = $(i); if (b) b.onclick = fn; };
  on('no', () => { const rp = F.repas(k, e.n); if (S[k.r] < rp) { dit(`Il te faut ${fmt(rp)} ${REG[k.r].m} : regarde ${REG[k.r].o}.`); note([160, 120]); return; } S[k.r] -= rp; e.n++; if (e.n % 10 === 1) e.n--; xp(4 + 2 * e.n); vole(e, 'Niveau ' + e.n, '#fff3d4'); note([330, 440], .06); fiche(); $('no')?.focus(); });
  on('ev', () => { if (e.gn === undefined) { if (S.gen < 1) { dit('Il te faut 1 génome : agrandis ton parc en libérant une zone.'); note([160, 120]); return; } S.gen--; e.gn = 0; } recherche(k, e); });
  on('am', () => { if (paye(F.amelio(k, e.n))) { xp(F.amelio(k, e.n) / 20); e.n++; note([330, 440, 550]); fiche(); sauver(); } });
  on('re', () => { recolte(e); fiche(); }); on('dp', () => commence({ k: 'pose', t: e.t, sp: e.sp, w: larg(e), e }));
  on('ve', () => { P().ents = P().ents.filter(x => x !== e); S.pieces += k.cout / 2; maj(); fermeFiche(); sauver(); });
  on('ac', () => { const s = e.b, c = F.hate(s); if (S.a < c) { dit(`Il te faut ${c} billet${c > 1 ? 's' : ''}.`); return; } S.a -= c; sale = true; e.b = 0; if (dino) e.pret = 1; if (e.pret) eclore(e); fiche(); sauver(); });
}
function minuterie() { const e = sel; if (!e || $('fiche').hidden) return; const a = $('ac'), t = $('tm'), r = $('re'), s = e.b; if (a) { if (!s) { if (e.pret) fermeFiche(); else fiche(); return; } a.innerHTML = `Terminer ${ic('ambre')}${F.hate(s)}`; } if (t) { const u = Math.max(0, cyc(e) - (e.acc || 0)); t.textContent = s ? `Encore ${dur(s)}` : relie(e) ? (u ? `Réserve : ${fmt(stock(e, P()))} sur ${fmt(taux(e, P()) * cyc(e) / 60)}, pleine dans ${dur(u)}` : 'Réserve pleine : récolte pour relancer la minuterie.') : ''; } if (r) r.disabled = stock(e, P()) < 1; }
const etoiles = n => Array.from({ length: 4 }, (_, i) => `<svg class="i et ${i < F.etoiles(n) ? 'on' : ''}"><use href="#etoile"/></svg>`).join('');
const med = k => `<span class="med m${k.ra}">${RARE[k.ra].n}</span> `;
// les portraits 3D se dessinent un par image, pour ne pas bloquer le jeu
let aPeindre = []; const portrait = (c, e) => { aPeindre.push([c, E[e.sp] ? { sp: e.sp, st: e.b || e.pret ? 0 : F.stade(e.n || 1) } : { t: e.t, p: S.p }]); };
function peins() { for (let n = 0; n < 6; n++) { while (aPeindre.length && !aPeindre[0][0].isConnected) aPeindre.shift(); const q = aPeindre.shift(); if (!q) return; const neuf = !M.pret(q[1]); peint1(q); if (neuf) return; } }
function peint1(q) { const c = M.portrait(q[1]), x = q[0].getContext('2d'); if (q[1].f) x.drawImage(c, (c.width - c.height) / 2, 0, c.height, c.height, 0, 0, q[0].width, q[0].height); else x.drawImage(c, 0, 0, q[0].width, q[0].height); }

// ===== Panneaux =====
let onglet = { shop: 'enclos', labo: 0 }, courant = '';
function ouvre(t, h, petit) { $('tit').textContent = t; $('corps').innerHTML = h; dlg.style.height = petit ? 'fit-content' : ''; dlg.style.width = petit ? 'min(460px,calc(100% - 16px))' : ''; if (!dlg.open) dlg.showModal(); $('corps').scrollTop = 0; $('corps').style.overflow = ''; aPeindre = []; toastD.replaceChildren(); $('corps').querySelectorAll('canvas[data-e]').forEach(c => { c.width = 420; c.height = 236; portrait(c, { sp: c.dataset.e, n: c.dataset.s ? +c.dataset.s * 10 + 1 : 25 }); }); $('corps').querySelectorAll('canvas[data-b]').forEach(c => { c.width = 420; c.height = 236; portrait(c, { t: c.dataset.b }); }); }
const tabs = (l, a) => `<div class="tabs">${l.map(([k, n]) => `<button data-o="${k}" class="${String(a) === String(k) ? 'on' : ''}">${n}</button>`).join('')}</div>`;
const parO = (k, f) => $('corps').querySelectorAll('[data-o]').forEach(b => b.onclick = () => { onglet[k] = b.dataset.o; f(); }), parA = f => $('corps').querySelectorAll('[data-a]').forEach(b => b.onclick = () => f(b.dataset.a));
$('fx').onclick = () => dlg.close(); dlg.addEventListener('close', () => { courant = ''; rc = null; sauver(); });
function panneau(p) { courant = p; if (p === 'arene' && !combat && P().ents.some(e => e.t === 'enclos')) lig = S.p; fermeFiche(); PAN[p](); }
let rc = null, combat = null, equipe = [], lig = 0, etapeN = 1;
const PAN = {
  shop() {
    const o = onglet.shop; let h = tabs([['enclos', 'Enclos'], ['gain', 'Revenus'], ['nour', 'Nourriture'], ['deco', 'Décor'], ['route', 'Chemins']], o);
    if (o === 'route') h += `<div class="gr"><div class="ca"><div><h3>Tracer des chemins</h3><p>Chaque enclos et chaque bâtiment doit toucher un chemin relié au Centre d’accueil. Sinon, sa minuterie s’arrête.</p><button id="tr">${ic('coin')} ${ROUTE} par case</button></div></div></div>`;
    else if (o === 'enclos') h += '<div class="gr">' + ESP.filter(e => e.p === S.p).map(e => { const a = S.adn[e.id] || 0, la = tous().some(x => x.sp === e.id); return `<article class="ca ${debl(e) ? '' : 'no'}"><h3>${e.n}</h3><canvas data-e="${e.id}"></canvas><div><p>${med(e)}${ic(e.r)} ${REG[e.r].n}</p><p>${fmt(F.gainDino(e, 1))} or/min, récolte aux ${e.cy} min, ${e.w} × ${e.w} cases</p>${la ? '<button disabled>Déjà créé</button>' : !debl(e) ? `<button data-a="L${e.id}">ADN ${a} % : au labo</button>` : `<button data-a="E${e.id}" class="${e.bil ? 'bil' : ''}">${ic(e.bil ? 'ambre' : 'coin')} ${fmt(e.cout)}</button>`}</div></article>`; }).join('') + '</div>';
    else h += '<div class="gr">' + Object.entries(BAT).filter(b => b[1].cat === o && (b[1].parc === undefined || b[1].parc === S.p)).map(([k, b]) => { const n = P().ents.filter(e => e.t === k).length; return `<article class="ca"><h3>${b.n}</h3><canvas data-b="${k}"></canvas><div><p>${b.cat === 'deco' ? `+${b.bonus} % de gains, rayon ${b.ray}` : `${b.g} ${b.cat === 'nour' ? REG[b.r].m : 'or'}/min, récolte aux ${b.cy} min`}</p><p>${b.w} × ${b.w} cases, ${n} sur ${b.max}</p>${S.L < b.lvl ? `<button disabled>Niveau ${b.lvl}</button>` : n >= b.max ? '<button disabled>Maximum atteint</button>' : `<button data-a="B${k}">${ic('coin')} ${fmt(b.cout)}</button>`}</div></article>`; }).join('') + '</div>';
    ouvre('Bâtir', h); parO('shop', PAN.shop); if ($('tr')) $('tr').onclick = () => commence({ k: 'route' });
    parA(a => { const k = a.slice(1); if (a[0] === 'L') { onglet.labo = E[k].p; return panneau('labo'); } const c = a[0] === 'E' ? E[k].cout : BAT[k].cout; if (a[0] === 'E' && E[k].bil) { if (S.a < c) { dit(`Il te manque ${c - S.a} billets. Gagne-en avec les missions, l’arène et les niveaux.`); return; } } else if (S.pieces < c) { dit(`Il te manque ${fmt(c - S.pieces)} d’or.`); return; } commence(a[0] === 'E' ? { k: 'pose', t: 'enclos', sp: k, w: E[k].w, cout: c, bil: E[k].bil } : { k: 'pose', t: k, w: BAT[k].w, cout: c }); });
  },
  labo() {
    const o = +onglet.labo;
    ouvre('Centre de recherche', tabs([[0, 'Terrestres'], [1, 'Aquatiques'], [2, 'Polaires']], o) + `<p style="margin-bottom:12px">${amb(o)} ${AMBRES[o]} : <b>${S.am[o]}</b>. ${o ? `Envoie ${EXPE.p[o].v.toLowerCase()} en expédition depuis le ${PARCS[o].n} pour en trouver.` : 'Libère des parcelles et détruis leurs débris pour en trouver.'}</p><div class="gr">` + ESP.filter(e => e.p === o).map(e => { const a = S.adn[e.id] || 0; return `<article class="ca ${debl(e) ? '' : 'no'}"><h3>${e.n}</h3><canvas data-e="${e.id}"></canvas><div><p>${med(e)}</p>${e.bil ? '' : `<div class="l"><span>ADN</span><span>${a} %</span></div><span class="bar"><i style="width:${a}%"></i></span>`}${e.bil ? `<p>Créature à billets, sans recherche.</p><button class="bil" data-a="B">Voir dans Bâtir</button>` : a >= 100 ? '<button disabled>Espèce débloquée</button>' : S.L < e.lvl ? `<button disabled>Niveau ${e.lvl}</button>` : S.re[e.id] ? `<button data-a="${e.id}">Continuer : ${ic('coin')}${fmt(F.recherche(e, null))} l’essai</button>` : `<button data-a="${e.id}" ${S.am[e.p] ? '' : 'class="s"'}>Commencer ${amb(e.p)}1</button>`}</div></article>`; }).join('') + '</div>');
    parO('labo', PAN.labo); parA(id => { if (id === 'B') { onglet.shop = 'enclos'; if (S.p) { S.p = 0; maj(); } return panneau('shop'); } if (!S.re[id]) { if (!payeA(E[id].p)) return; S.re[id] = 1; } recherche(E[id]); });
  },
  arene() { carte(); },
  etape() {
    const p = lig, R = etapeN, m = S.md[p][R] || 0, l = dinos().filter(d => E[d.sp].p === p).sort((a, b) => F.atk(E[b.sp], b.n) - F.atk(E[a.sp], a.n));
    const r = RIVAUX[p][R - 1]; equipe = equipe.filter(i => l.some(d => d.i === i)).slice(0, 3); if (!equipe.length && l[0]) equipe = [l[0].i];
    const cj = (sp, n, x = '') => { const k = E[sp], f = F.fureur(k, n); return `<h4>${k.n}</h4><canvas width="180" height="180" data-t="${sp}" data-s="${F.stade(n)}"></canvas><dl><dt><svg class="i"><use href="#goutte"/></svg></dt><dd>${fmt(F.pv(k, n))}</dd><dt><svg class="i"><use href="#epee"/></svg></dt><dd>${fmt(f * .425)} à ${fmt(f * 1.2)}</dd></dl><p>${x}</p><b class="nv"><span>NIV</span>${n}</b>`; };
    ouvre(`Étape ${R}${R % 10 ? '' : ' : boss'}`, `<div id="vsb"><button class="s" id="rcarte">Carte</button><span>${medailles(m)}</span><span>${m ? `${ic('coin')} ${fmt(F.prix(R, p) * .25)}` : `${ic('coin')} ${fmt(F.prix(R, p))} ${ic('ambre')} ${F.billets(R)}`} ${ic('croc')} ${F.gainDents(R)}</span></div>
<div id="vs"><div class="ra3">${[0, 1, 2].map(i => { const d = l.find(x => x.i === equipe[i]); return d ? `<button class="cj r${E[d.sp].ra}" data-a="${d.i}" aria-label="Retirer ${E[d.sp].n}">${cj(d.sp, d.n, `Faible : ${ATQ[E[d.sp].fa]}`)}<i class="xx">✕</i></button>` : `<div class="cj vide">${i + 1}</div>`; }).join('')}</div><div class="vsr">VS</div><div class="ra3">${[0, 1, 2].map(i => { const x = r[i]; return x ? `<div class="cj r${E[x.sp].ra}">${cj(x.sp, x.n, `Faible : ${S.vu[x.sp] ? ATQ[E[x.sp].fa] : '?'}`)}</div>` : '<div class="cj vide"></div>'; }).join('')}</div></div>
<div id="ruban">${l.filter(d => !equipe.includes(d.i)).map(d => `<button class="cj r${E[d.sp].ra}" data-a="${d.i}" aria-label="Choisir ${E[d.sp].n}">${cj(d.sp, d.n, `Faible : ${ATQ[E[d.sp].fa]}`)}</button>`).join('') || `<p>${l.length ? 'Toutes tes créatures sont dans l’équipe.' : `Il te faut une créature du ${PARCS[p].n} pour combattre ici.`}</p>`}</div>
<p id="vsi">Argent : garde 35 % de tes PV. Or : 70 %.${R >= CAPA[0].e ? ` Capacités des rivaux : ${CAPA.filter(c => R >= c.e).map(c => c.b.toLowerCase()).join(', ')}.` : ''}</p><button id="cb" ${equipe.length ? '' : 'disabled'}>Combattre !</button>`);
    $('corps').querySelectorAll('canvas[data-t]').forEach(c => aPeindre.push([c, { sp: c.dataset.t, st: +c.dataset.s, f: 1 }])); $('rcarte').onclick = carte;
    parA(i => { i = +i; const y = $('corps').scrollTop; equipe = equipe.includes(i) ? equipe.filter(x => x !== i) : equipe.length < 3 ? [...equipe, i] : equipe; PAN.etape(); $('corps').scrollTop = y; }); $('cb').onclick = () => { const eq = equipe.map(i => l.find(d => d.i === i)); annonce(p, R, r[r.length - 1].sp, () => lance(eq, r, p, R)); };
  },
  iles() {
    ouvre('Tes parcs', `<div class="gr">${PARCS.map((p, i) => { const q = S.parcs[i]; return `<article class="ca"><canvas data-e="${['bra', 'tyl', 'mam'][i]}"></canvas><div><h3>${p.n}</h3><p>${p.d}</p>${q.own ? `<p>${q.ents.filter(e => e.t === 'enclos').length} espèces sur ${ESP.filter(e => e.p === i).length}</p><button data-a="${i}" ${S.p === i ? 'disabled' : ''}>${S.p === i ? 'Tu es ici' : 'Visiter'}</button>` : S.L < p.lvl ? `<p>S’ouvre au niveau ${p.lvl}</p><button disabled>Niveau ${p.lvl}</button>` : `<p>Centre d’accueil inclus</p><button data-a="${i}">Ouvrir ${ic('coin')}${fmt(p.cout)}</button>`}</div></article>`; }).join('')}</div>`);
    parA(i => { const q = S.parcs[+i]; if (!q.own) { if (!paye(PARCS[i].cout)) return; q.own = 1; xp(PARCS[i].cout / 25); note([392, 523, 659, 784], .12); } S.p = +i; maj(); vise0(); dlg.close(); });
  },
  expe() {
    const p = S.p, K = EXPE.p[p], x = S.ex[p]; if (!K) return; const nom = d => d.t === 'a' ? `1 ${K.a.toLowerCase()}` : d.t === 'o' ? `${fmt(d.q)} or` : `${fmt(d.q)} ${REG[d.t].m}`, im = d => d.t === 'a' ? amb(p) : ic(d.t === 'o' ? 'coin' : d.t);
    let h = `<div id="xp"><canvas data-b="${K.t}"></canvas><div>`;
    if (!x) h += `<h2>Combien de pods ?</h2><p style="margin:8px 0 14px">${K.v} part 4 heures. Chaque pod peut contenir : ${K.b.map(b => REG[b].m).join(', ')}, de l’or (1 000 à 5 000) ou une ${K.a.toLowerCase()}.</p><div class="act">${EXPE.prix.map((c, i) => `<button data-a="${i + 1}" class="${c ? 'bil' : ''}">${i + 1} pod${i ? 's' : ''} : ${c ? ic('ambre') + c : 'gratuit'}</button>`).join('')}</div>`;
    else if (!x.pods) h += `<h2>En route</h2><p style="margin:8px 0 14px">${K.v} revient dans <b id="xr">${dur(x.r)}</b> avec ${x.n} pod${x.n > 1 ? 's' : ''}. Le temps passe même quand le jeu est fermé.</p><span class="bar"><i style="width:${(1 - x.r / EXPE.s) * 100}%;background:var(--ambre)"></i></span>`;
    else h += `<h2>De retour !</h2><p style="margin:8px 0 14px">Touche chaque pod pour l’ouvrir.</p><div id="pods">${x.pods.map((d, i) => `<button data-a="${i}" class="pod ${d.o ? 'ou' : ''}" ${d.o ? 'disabled' : ''}>${d.o ? im(d) + `<span>${nom(d)}</span>` : `<span>Pod ${i + 1}</span>`}</button>`).join('')}</div>${x.pods.every(d => d.o) ? '<div class="act" style="margin-top:16px"><button id="xn">Nouvelle expédition</button></div>' : ''}`;
    ouvre(K.n, h + '</div></div>'); dlg.style.height = 'fit-content'; if ($('xn')) $('xn').onclick = () => { S.ex[p] = null; sauver(); PAN.expe(); };
    parA(i => { i = +i; if (!x) { if (EXPE.prix[i - 1] && !payeB(EXPE.prix[i - 1])) return; S.ex[p] = { r: EXPE.s, n: i }; S.st.exp++; note([262, 330, 392], .12); sauver(); return PAN.expe(); } const d = x.pods[i]; if (!d || d.o) return; d.o = 1; if (d.t === 'a') { S.am[p]++; S.st.amb++; note([659, 880, 1175], .1); } else { S[d.t === 'o' ? 'pieces' : d.t] += d.q; note([523, 659], .08); } sauver(); PAN.expe(); });
  },
  menu() {
    ouvre('Menu', `<div class="act"><button class="s" id="sn">Son : ${S.son ? 'activé' : 'coupé'}</button><button class="s" id="qu">Graphismes : ${S.q ? 'élevés' : 'légers'}</button><button class="s" id="cp">Copier ma sauvegarde</button><button class="r" id="rz">Recommencer</button></div><p style="margin-top:12px">${sauveOK ? 'Ta partie se sauvegarde toute seule dans ce navigateur. Garde une copie du code pour la reprendre sur un autre appareil.' : 'Ce navigateur bloque la sauvegarde automatique. Copie ton code avant de fermer.'}</p>
<h3 class="sec">Reprendre une partie</h3><textarea id="code" aria-label="Code de sauvegarde" placeholder="Colle ton code ici"></textarea><button id="im" style="margin-top:8px">Charger ce code</button>
<h3 class="sec">Les calculs du jeu</h3><table><tbody>${[
      ['Gains d’un dinosaure', 'base × rareté × (1 + 0,10 × (niveau − 1)) × stade × (1 + décor)'], ['Rareté', 'Bronze × 1. Argent × 1,25. Or × 1,6 (gains en or)'], ['Stades', 'Bébé 1 à 10 : × 1. Juvénile 11 à 20 : × 1,6. Adulte 21 à 30 : × 2,5. Alpha 31 à 40 : × 4'], ['Exemple', `Tricératops niveau 40 : 30 × 1 × (1 + 0,10 × 39) × 4 = ${fmt(F.gainDino(E.tri, 40))} or/min`], ['Récolte', 'gains par minute × minutes écoulées, jusqu’à un cycle complet'], ['Repas', 'repas de base × 1,09^(niveau − 1)'], ['Ports', '1 activation = 1 bateau de 30 min, 5 au maximum (2 h 30). Par bateau : 300 × 1,3^(niveau − 1) × parc (1, 2 ou 4). Prix : 150 × 1,35^(niveau − 1) × parc. Améliorer : 1 500 × 1,7^(niveau − 1) × parc'], ['Recherche', 'chaque chambre réussit à 80 %. Les 3 ensemble : 0,8³ = 51 %. Il faut 10 réussites, donc environ 10 ÷ 0,512 = 20 essais. Essai raté : +1 XP'], ['Prix d’un essai', 'débloquer : 50 à 13 750 or selon la créature. Muter : or par minute de base × rareté × 1, 3 ou 8 selon le stade. Relancer une chambre : 1 billet'], ['Mutation', 'niveaux 10, 20 et 30 : 1 génome + 10 réussites, puis retour dans l’œuf pendant 1, 5 ou 15 min'], ['Étoiles', 'niveaux 1 à 10 : 0. 11 à 20 : 1. 21 à 30 : 2. 31 à 39 : 3. 40 : 4'], ['Génomes', '2 par parcelle : 32 × 3 parcs × 2 = 192, pour 17 créatures × 3 évolutions = 51'], ['Débris', '6 herbes de 10 s et 3 pierres de 5 min par parcelle. 1 seule ambre par parcelle au Parc Terrestre, soit 32. Les autres débris donnent de l’or : 20 à 60 (herbe), 100 à 300 (pierre)'], ['Expédition', '4 h. 1 pod gratuit, 2 pods = 2 billets, 3 pods = 5 billets. Par pod : ambre 40 %, or 20 % (1 000 à 5 000), nourriture 40 % (100 × ton niveau)'], ['Bâtiments à revenus', 'base × (1 + 0,50 × (niveau − 1))'], ['Serre et ferme à viande', 'base × 1,35^(niveau − 1)'], ['Prix d’amélioration', 'prix d’achat × 0,6 × 1,6^(niveau − 1)'], ['Décor', `les bonus s’additionnent, maximum +${BONUS_MAX} %`], ['Parcelles', '1 000 × 1,25^(parcelles libérées) × numéro du parc'], ['Expérience', '80 × niveau^1,5 pour passer au niveau suivant'], ['Dégâts', 'fureur × 0,5 × point faible (1,6 ou 1) × hasard (0,85 à 1,15, ou 1,5 en critique, 10 % de chance) × parade (0,3 ou 1)'], ['Fureur (puissance)', `fureur max × (0,10 + 0,90 × (niveau − 1) ÷ 39). Tricératops : ${F.fureur(E.tri, 1)} à ${E.tri.fu}. T-Rex : ${F.fureur(E.rex, 1)} à ${fmt(E.rex.fu)}`], ['Points de vie', 'fureur × 6'], ['Attaque spéciale', 'fureur × 1,25 × coefficient de la créature'], ['Dents', 'parade et attaque spéciale : 5 × 2^(utilisations dans ce combat), donc 5, 10, 20, 40… Chacune a son propre compteur, remis à 5 au combat suivant'], ['Gagner des dents', 'victoire : 20 + 2 × étape. Défaite : 10. Niveau gagné : 15'], ['Prix de l’arène', '200 × étape^1,5 × parc (Terrestre 1, Aquatique 2,5, Polaire 6)'], ['Médailles', 'Bronze : gagner. Argent : 35 % de PV restants, or × 1,25. Or : 70 %, or × 1,5. Rejouer une étape : or × 0,25'], ['Capacités des rivaux', 'étape 13 : parade (20 % + 0,4 % × étape, jamais deux fois de suite, dégâts × 0,3). Étape 15 : spéciale tous les 4 tours, et changement sous 35 % de PV (60 % de chance, 2 fois au maximum)'], ['Niveau des rivaux', '1 + 39 × ((étape − 1) ÷ 49)^1,1 : niveau 1 à l’étape 1, 40 à l’étape 50. 1 rival, puis 2 dès la 7, puis 3 dès la 19. Un boss toutes les 10 étapes'], ['Billets', '1 billet termine 2 minutes d’attente. +10 par niveau, +10 par victoire (+35 toutes les 5 étapes, dans les 3 campagnes), +5 par nouvelle médaille, plus les missions'],
    ].map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('')}</tbody></table>`);
    $('qu').onclick = () => { S.q = S.q ? 0 : 1; M.qualite(S.q); parcVu = -1; PAN.menu(); };
    $('sn').onclick = () => { S.son = S.son ? 0 : 1; PAN.menu(); };
    $('cp').onclick = async () => { sauver(); const c = btoa(JSON.stringify(S)); $('code').value = c; try { await navigator.clipboard.writeText(c); dit('Code copié.'); } catch { $('code').select(); dit('Copie le code affiché dans la case.'); } };
    $('im').onclick = () => { let s = null; try { s = lire(JSON.parse(atob($('code').value.trim()))); } catch { } if (!s) return dit('Ce code n’est pas valide.'); debut(s); dlg.close(); dit('Partie chargée.'); };
    $('rz').onclick = () => demande('Tout recommencer ?', 'Ton parc actuel sera effacé pour de bon.', 'Effacer et recommencer', () => debut(neuve()));
  },
};
// écrans d'annonce : une seule fois par parc et par capacité
function annonce(p, R, sp, suite) {
  const i = CAPA.findIndex((c, i) => R >= c.e && !S.an[p + '-' + i]); if (i < 0) return suite(); S.an[p + '-' + i] = 1; sauver();
  ouvre(CAPA[i].t, `<canvas data-e="${sp}" data-s="3" style="width:100%;border-radius:14px;display:block"></canvas><p style="font-size:18px;margin:14px 0 18px;text-align:center">${CAPA[i].m}</p><div class="act"><button id="aok">Compris</button></div>`, true); note([196, 185, 175], .16); $('aok').onclick = () => annonce(p, R, sp, suite);
}
// ===== Ports : activer (5 fois au maximum), récolter, améliorer =====
let po = -1; function prendsPort(i) { const x = S.po[S.p][i], k = PORT.r[S.p][i]; if (!x.s) return; S[k] += x.s; bulles.push({ x: PORT.X[i], y: PORT.Z, m: '+' + fmt(x.s), f: '#ffd257', t: 0 }); x.s = 0; xp(5); note([880, 1175, 1568], .06); sauver(); }
function port(i) {
  fermeFiche(1); po = i; const f = $('fiche'), p = S.p, x = S.po[p][i], k = PORT.r[p][i], mx = x.n >= PORT.nmax; f.hidden = false; $('nav').hidden = true; M.cible.set(PORT.X[i] + .5, 0, PORT.Z + .5); M.vue.cd = Math.min(M.vue.cd, 15);
  f.innerHTML = `<header><canvas id="fc" width="284" height="160"></canvas><div><h2>${PORT.n[k]}</h2><p>Niveau ${x.n} sur ${PORT.nmax}</p><p>${ic(k)} ${fmt(PORT.cale(x.n, p))} / 30 min</p></div><button class="x" id="fy" aria-label="Fermer">✕</button></header>
<div id="file">${Array.from({ length: PORT.max }, (_, j) => `<span class="${j < x.q ? 'on' : ''}"><i></i></span>`).join('')}</div><p id="tp" style="margin:6px 0 12px;font-size:15px"></p>
<div class="act"><button id="pa1" ${x.q >= PORT.max ? 'disabled' : ''}>Activer ${ic('coin')}${fmt(PORT.act(x.n, p))}</button><button id="pa2" ${x.s ? '' : 'disabled'}>Récolter ${ic(k)}${fmt(x.s)}</button><button id="pa3" class="s" ${mx ? 'disabled' : ''}>${mx ? 'Niveau maximum' : `Améliorer ${ic('coin')}${fmt(PORT.up(x.n, p))}`}</button></div>${mx ? '' : `<p style="margin-top:10px;font-size:14px">Niveau ${x.n + 1} : ${fmt(PORT.cale(x.n + 1, p))} par bateau, ${fmt(PORT.act(x.n + 1, p))} or par activation.</p>`}`;
  aPeindre.push([$('fc'), { t: 'port' + k, p }]); f.dataset.po = [x.q, x.s].join(); $('fy').onclick = () => fermeFiche(); tempsPort();
  $('pa1').onclick = () => { if (!paye(PORT.act(x.n, p))) return; if (!x.q) x.r = PORT.s; x.q++; note([262, 330], .09); sauver(); port(i); $('pa1').focus(); };
  $('pa2').onclick = () => { prendsPort(i); port(i); }; $('pa3').onclick = () => { if (!paye(PORT.up(x.n, p))) return; xp(PORT.up(x.n, p) / 20); x.n++; note([330, 440, 550]); sauver(); port(i); };
}
function tempsPort() { if (po < 0 || $('fiche').hidden || !$('tp')) return; const x = S.po[S.p][po]; if ($('fiche').dataset.po !== [x.q, x.s].join()) return port(po); $('tp').textContent = x.q ? `Prochain bateau dans ${dur(x.r)}. Tout sera arrivé dans ${dur(x.r + (x.q - 1) * PORT.s)}.` : 'Aucun bateau en route. Active jusqu’à 5 fois : les bateaux arrivent l’un après l’autre.'; const b = $('file').querySelector('.on i'); if (b) b.style.width = (1 - x.r / PORT.s) * 100 + '%'; }
// ===== Carte de campagne : un chemin de 50 étapes par parc =====
const medailles = n => [0, 1, 2].map(i => `<svg class="i mdl ${i < n ? 'd' + i : ''}"><use href="#medaille"/></svg>`).join('');
const CW = 640, CH = 2990, fondC = [], placeE = p => Array.from({ length: ETAPES }, (_, i) => { const r = Math.floor(i / 3), c = i % 3, x = [115, 320, 525][r % 2 ? 2 - c : c]; return [x + (hach(i, p, 71) - .5) * 70, CH - 95 - r * 168 - c * 22 - (hach(i, p, 72) - .5) * 30]; });
function dessinC(p) { // relief peint : altitude, ombres du soleil, lacs, sommets, forêts
  if (fondC[p]) return fondC[p]; const Q = 2, w = CW / Q, h = CH / Q, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h), A = new Float32Array(w * h), P = placeE(p);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = i / 46, v = j / 46, a = fbm(u + p * 20, v, 1, 4), r = 1 - Math.abs(fbm(u * .8 + 9, v * .8 + p * 7, 5, 3) - .5) * 5; A[j * w + i] = a + Math.max(0, r) * lisse(.5, .66, a) * .3; }
  const C = v => new THREE.Color(v).convertLinearToSRGB(), mix = (a, b, t) => [0, 1, 2].map(k => lerp(a[k], b[k], t)), K = [['#174a63', '#2f8797', '#c9b277', '#6d8f3c', '#4a6e2b', '#7d6d55', '#b9aa93'], ['#0b5675', '#2aa5b0', '#ecd9a2', '#d9c98c', '#7ba055', '#8f8468', '#c9bfa6'], ['#235272', '#6fb0cc', '#cfe3ec', '#e9f2f6', '#d5e5ee', '#8b9aa6', '#ffffff']][p].map(v => { const q = C(v); return [q.r * 255, q.g * 255, q.b * 255]; }), S0 = [.36, .52, .39][p];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = j * w + i, a = A[o], g = (A[j * w + Math.max(0, i - 1)] - A[j * w + Math.min(w - 1, i + 1)]) + (A[Math.max(0, j - 1) * w + i] - A[Math.min(h - 1, j + 1) * w + i]), n = hach(i, j, 3) * 14 - 7; let k; if (a < S0) k = mix(K[0], K[1], lisse(S0 - .13, S0, a)); else if (a < S0 + .018) k = K[2]; else { k = mix(K[3], K[4], lisse(.42, .6, a + (hach(i >> 1, j >> 1, 4) - .5) * .12)); k = mix(k, K[5], lisse(.62, .7, a)); k = mix(k, K[6], lisse(.76, .86, a)); } const l = a < S0 ? 1 : borner(1 + g * -9, .45, 1.6); im.data.set([k[0] * l + n, k[1] * l + n, k[2] * l + n, 255], o * 4); } x.putImageData(im, 0, 0);
  const f = document.createElement('canvas'); f.width = CW; f.height = CH; const y = f.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(c, 0, 0, CW, CH);
  const pres = (X, Y) => P.some(([a, b]) => Math.hypot(a - X, b - Y) < 44); for (let i = 0; i < 1500; i++) { const X = hach(i, p, 80) * CW, Y = i / 1500 * CH, a = A[Math.floor(Y / Q) * w + Math.floor(X / Q)]; if (a < S0 + .03 || a > .66 || fbm(X / 70, Y / 70, 9) < .5 || pres(X, Y)) continue; const s = 5 + hach(i, 1, 81) * 5; y.fillStyle = 'rgba(10,20,8,.35)'; y.beginPath(); y.ellipse(X + 4, Y + 3, s * 1.1, s * .6, 0, 0, 7); y.fill(); const g = [['#23461c', '#3b6a27', '#5d8f38'], ['#2f5b2c', '#4c8239', '#79a94c'], ['#1f4a47', '#356b64', '#e6f1f5']][p]; if (p === 2) for (let q = 0; q < 3; q++) { y.fillStyle = g[q]; y.beginPath(); y.moveTo(X - s + q * 2, Y - q * 5); y.lineTo(X, Y - s * 1.5 - q * 5); y.lineTo(X + s - q * 2 - (q === 2 ? 3 : 0), Y - q * 5); y.fill(); } else for (const [q, u, v, r] of [[0, 0, 0, 1], [1, -.2, -.3, .75], [2, -.35, -.5, .4]]) { y.fillStyle = g[q]; y.beginPath(); y.arc(X + u * s, Y + v * s - s * .4, s * r, 0, 7); y.fill(); } }
  return fondC[p] = f;
}
function carte() {
  const p = lig, P = placeE(p), R = S.rg[p], tot = Object.values(S.md[p]).reduce((a, b) => a + b, 0), li = (a, b) => P.slice(a, b).map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(0) + ' ' + q[1].toFixed(0)).join('');
  courant = 'arene'; ouvre('Campagne', `<div id="cent">${tabs(LIGUES.map((x, i) => [i, x.n]), p)}<div id="ctot">${medailles(3)}<b>${tot} / ${ETAPES * 3}</b><svg class="i"><use href="#croc"/></svg><b>${fmt(S.d)}</b>${ic('ambre')}<b>${fmt(S.a)}</b></div></div>
<div id="cdef"><div id="cmap"><canvas width="${CW}" height="${CH}"></canvas><svg viewBox="0 0 ${CW} ${CH}" aria-hidden="true"><path d="${li(0)}" stroke="#2b2118" stroke-width="13"/><path d="${li(0)}" stroke="#7d6a52" stroke-width="7"/><path d="${li(0, Math.min(R, ETAPES))}" stroke="#8ff0df" stroke-width="7"/></svg>${P.map(([x, y], i) => { const n = i + 1, m = S.md[p][n] || 0, et = n < R ? 'fait' : n === R ? 'ici' : 'clos'; return `<button data-e2="${n}" class="nd ${et} ${n % 10 ? '' : 'bo'}" style="left:${(x / CW * 100).toFixed(2)}%;top:${(y / CH * 100).toFixed(2)}%" ${n > R ? 'disabled' : ''} aria-label="Étape ${n}${n % 10 ? '' : ', boss'}${m ? `, ${m} médaille${m > 1 ? 's' : ''}` : ''}">${n}${m ? `<span>${medailles(m)}</span>` : ''}</button>`; }).join('')}</div></div>`);
  $('corps').style.overflow = 'hidden'; $('cmap').firstElementChild.getContext('2d').drawImage(dessinC(p), 0, 0); $('corps').querySelectorAll('[data-o]').forEach(b => b.onclick = () => { lig = +b.dataset.o; carte(); });
  $('corps').querySelectorAll('[data-e2]').forEach(b => b.onclick = () => { etapeN = +b.dataset.e2; $('corps').style.overflow = ''; PAN.etape(); }); const q = P[Math.min(R, ETAPES) - 1], v = $('cdef'); v.scrollTop = q[1] / CH * v.scrollHeight - v.clientHeight * .55;
}
// ===== Recherche : 3 chambres d'ADN, 10 réussites pour débloquer ou faire muter =====
const avanceR = () => rc.ent ? rc.ent.gn || 0 : (S.adn[rc.k.id] || 0) / 10;
function recherche(k, ent) {
  rc = { k, ent, s: ent ? F.stade(ent.n) : null, tu: [0, 0, 0], q: [0, 0, 0], occ: 0, vic: 0 }; const c = F.recherche(k, rc.s);
  ouvre(ent ? `Mutation : ${k.n} ${STADES[rc.s + 1]}` : `Recherche : ${k.n}`, `<div id="rech"><canvas id="rcv" aria-label="Chambres d’ADN"></canvas><div id="rel">${[0, 1, 2].map(i => `<button class="bil" data-a="${i}" id="rl${i}" style="visibility:hidden">Relancer ${ic('ambre')}${RECH.billet}</button>`).join('')}</div><p id="rm" role="status"></p><div class="act"><button id="rt2">Tenter la recherche ${ic('coin')}${fmt(c)}</button>${ent ? '' : `<button class="s" id="ra">Essai garanti ${amb(k.p)}1</button>`}</div></div>`);
  dlg.style.height = 'fit-content'; $('rm').textContent = 'Les 3 chambres doivent réussir ensemble. Il faut 10 réussites.'; parA(i => tente([+i])); $('rt2').onclick = () => tente([0, 1, 2]); if ($('ra')) $('ra').onclick = () => tente([0, 1, 2], 1);
}
function tente(l, sur) {
  const r = rc; if (!r || r.occ || r.vic) return; if (l.length === 1 ? !payeB(RECH.billet) : sur ? !payeA(r.k.p) : !paye(F.recherche(r.k, r.s))) return;
  r.occ = 1; const res = l.map(() => sur || Math.random() < RECH.ch ? 1 : 2); l.forEach(i => { r.tu[i] = 3; }); boutonsR(); note([220, 262, 294], .07); $('rm').textContent = 'Assemblage de l’ADN…';
  l.forEach((i, n) => setTimeout(() => { if (rc !== r) return; r.tu[i] = res[n]; r.q[i] = performance.now(); note(res[n] === 1 ? [523 + i * 131, 784 + i * 131] : [170, 110], .09, res[n] === 1 ? 'triangle' : 'square'); if (n === l.length - 1) setTimeout(() => { if (rc === r) bilan(r); }, 500); }, 750 + n * 520));
}
function bilan(r) {
  r.occ = 0; const ko = r.tu.filter(x => x === 2).length; if (ko) { xp(1); $('rm').textContent = `${ko} chambre${ko > 1 ? 's' : ''} ratée${ko > 1 ? 's' : ''} : +1 XP. Relance-la pour 1 billet, ou retente tout avec de l’or.`; boutonsR(); sauver(); return; }
  S.st.frag++; xp(5); if (r.ent) r.ent.gn = (r.ent.gn || 0) + 1; else S.adn[r.k.id] = Math.min(100, (S.adn[r.k.id] || 0) + 10); const a = avanceR(); note([523, 659, 784], .09); $('rm').textContent = `Réussite ! ${a} sur ${RECH.pas}.`; sauver(); if (a >= RECH.pas) { r.vic = 1; setTimeout(() => { if (rc === r) finR(r); }, 900); } else { r.occ = 1; setTimeout(() => { if (rc !== r) return; r.occ = 0; r.tu = [0, 0, 0]; boutonsR(); }, 800); } boutonsR();
}
function boutonsR() { const r = rc; if (!r || !$('rt2')) return; [0, 1, 2].forEach(i => { $('rl' + i).style.visibility = r.tu[i] === 2 && !r.occ ? 'visible' : 'hidden'; }); $('rt2').disabled = !!(r.occ || r.vic); if ($('ra')) $('ra').disabled = !!(r.occ || r.vic); }
// mutation finie : la créature retourne dans l'œuf ; elle éclora au stade suivant
function muter(e) { const s = F.stade(e.n); delete e.gn; e.n++; e.b = EVO_T[s]; e.acc = 0; sale = true; xp(80 * (s + 1)); }
function finR(r) {
  const k = r.k, st = r.ent ? r.s + 1 : 0; if (r.ent) muter(r.ent); else xp(60 + k.lvl * 30); rugir(); note([523, 659, 784, 1047], .13); sauver();
  $('rech').innerHTML = `<canvas id="gp" width="420" height="236"></canvas><h2 style="margin-top:12px">${r.ent ? 'Mutation réussie !' : 'Créature débloquée !'}</h2><p style="margin:8px 0 14px">${r.ent ? `${k.n} retourne dans son œuf. Il éclora en ${STADES[st]} dans ${dur(r.ent.b)}, avec une nouvelle couleur : <span class="pas" style="background:${COUL[k.id][st - 1]}"></span>` : `Construis maintenant l’enclos de ${k.n}.`}</p><div class="act"><button id="rf">${r.ent ? 'Voir mon parc' : 'Construire l’enclos'}</button></div>`; aPeindre.push([$('gp'), { sp: k.id, st }]);
  $('rf').onclick = () => { if (r.ent) return dlg.close(); onglet.shop = 'enclos'; if (S.p !== k.p && S.parcs[k.p].own) { S.p = k.p; maj(); } panneau('shop'); }; rc = null;
}
function dessineR(t) {
  const c = $('rcv'), r = rc; if (!c || !r) return; const w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * D)) { c.width = Math.round(w * D); c.height = Math.round(h * D); } const x = c.getContext('2d'); x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, w, h); x.lineCap = 'round'; const a = avanceR(), H0 = 58, mg = 14;
  // progression : une hélice couchée de 10 segments
  x.fillStyle = '#061d19'; x.beginPath(); x.roundRect(0, 0, w, H0, 14); x.fill(); const seg = (w - mg * 2) / RECH.pas;
  for (let i = 0; i < w - mg * 2; i += 5) { const f = i / seg < a, u = i / seg * Math.PI + t * .6, y1 = Math.sin(u) * 17, X = mg + i; x.globalAlpha = f ? 1 : .28; if (i % 10 === 0) { x.strokeStyle = f ? '#d9ffb0' : '#5d8a7c'; x.lineWidth = 2; x.beginPath(); x.moveTo(X, H0 / 2 + y1); x.lineTo(X, H0 / 2 - y1); x.stroke(); } x.fillStyle = f ? '#a4f04a' : '#4d7d70'; x.beginPath(); x.arc(X, H0 / 2 + y1, 3.6, 0, 7); x.fill(); x.fillStyle = f ? '#3fdcae' : '#4d7d70'; x.beginPath(); x.arc(X, H0 / 2 - y1, 3.6, 0, 7); x.fill(); } x.globalAlpha = 1; x.fillStyle = '#ffd67a'; for (let i = 1; i < RECH.pas; i++) x.fillRect(mg + i * seg - 1, 6, 2, H0 - 12);
  // chambres : trois cylindres de verre dressés
  const y0 = H0 + 20, y1 = h - 8, cw = w / 3, R = Math.min(cw * .36, 88);
  for (let i = 0; i < 3; i++) { const X = cw * (i + .5), st = r.tu[i], q = Math.min(1, (performance.now() - r.q[i]) / 350), top = y0 + 16, bas = y1 - 26, col = st === 2 ? ['#5a1a18', '#a83229'] : st === 1 ? ['#0b4a4c', '#1f9d95'] : ['#0a3550', '#1d6f9c'];
    const gr = x.createLinearGradient(X - R, 0, X + R, 0); gr.addColorStop(0, col[0]); gr.addColorStop(.45, col[1]); gr.addColorStop(1, col[0]); x.fillStyle = gr; x.fillRect(X - R, top, R * 2, bas - top); x.beginPath(); x.ellipse(X, bas, R, 11, 0, 0, 7); x.fill();
    for (let b = 0; b < 7; b++) { const by = bas - ((t * (16 + b * 5) + b * 47) % (bas - top - 14)); x.fillStyle = 'rgba(220,250,255,.35)'; x.beginPath(); x.arc(X + Math.sin(b * 2.1 + t) * R * .75, by, 1.5 + b % 3, 0, 7); x.fill(); }
    const hh = bas - top - 34, sp = st === 3 ? t * 9 : t * 1.1, amp = R * .5, c1 = st === 2 ? '#ff6b52' : '#ffc63a', c2 = st === 2 ? '#c9483a' : '#56e28a', cas = st === 2 ? 16 * q : 0;
    if (st) for (let k = 0; k <= 26; k++) { const v = k / 26, Y = top + 17 + v * hh, an = v * 7 + sp + i, dx = Math.sin(an) * amp, dec = st === 2 ? (v > .5 ? cas : -cas) * .5 : 0, sec = st === 3 ? .5 + Math.random() * .5 : 1; if (k % 2 === 0 && !(st === 2 && Math.abs(v - .5) < .12)) { x.globalAlpha = .75 * sec; x.strokeStyle = '#eafff4'; x.lineWidth = 3; x.beginPath(); x.moveTo(X + dx + dec, Y); x.lineTo(X - dx + dec, Y); x.stroke(); } if (st === 2 && Math.abs(v - .5) < .07) continue; x.globalAlpha = sec; const de = Math.cos(an) > 0; for (const [s, f] of de ? [[-1, c2], [1, c1]] : [[1, c1], [-1, c2]]) { x.fillStyle = f; x.beginPath(); x.arc(X + dx * s + dec, Y, 7.5 + (s > 0 === de ? 1.5 : -1), 0, 7); x.fill(); } } x.globalAlpha = 1;
    if (st === 1 && q < 1) { x.globalAlpha = 1 - q; x.strokeStyle = '#d9ffb0'; x.lineWidth = 8; x.beginPath(); x.ellipse(X, (top + bas) / 2, R * (.5 + q * .8), hh * .5 * (.5 + q * .6), 0, 0, 7); x.stroke(); x.globalAlpha = 1; }
    x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(X - R * .78, top + 8, R * .16, bas - top - 18); x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(X + R * .55, top + 8, R * .09, bas - top - 18);
    for (const [Y, e] of [[top - 9, 1], [bas - 2, 1.12]]) { const m = x.createLinearGradient(X - R * 1.2, 0, X + R * 1.2, 0); m.addColorStop(0, '#39484a'); m.addColorStop(.35, '#b7c4c4'); m.addColorStop(.6, '#7f8f90'); m.addColorStop(1, '#2d393b'); x.fillStyle = m; x.beginPath(); x.roundRect(X - R * 1.13 * e, Y - 6, R * 2.26 * e, 24, 8); x.fill(); } x.fillStyle = st === 1 ? '#a4f04a' : st === 2 ? '#ff5a43' : st === 3 ? (Math.sin(t * 14) > 0 ? '#ffc63a' : '#6b5418') : '#3d5a5e'; x.beginPath(); x.arc(X, bas + 10, 5, 0, 7); x.fill(); }
}
// ===== Combat plein écran : trois attaques, point faible à découvrir, parade, fureur =====
const dodo = ms => new Promise(r => { if (combat) combat.at.push([combat.h + ms, r]); }); // horloge du combat : s'arrête en pause
function lance(moi, eux, p, R) {
  const cree = (sp, n) => { const k = E[sp]; return { k, n, pv: F.pv(k, n), max: F.pv(k, n), atk: F.atk(k, n), sg: 0, bo: 0, et: 0, st: F.stade(n) }; };
  const c = combat = { A: moi.map(d => cree(d.sp, d.n)), B: eux.map(r => cree(r.sp, r.n)), i: { A: 0, B: 0 }, v: {}, act: null, nb: [], p, rang: R, up: 0, us: 0, tb: 0, nsw: 0, pb: 0, h: 0, at: [], t1: performance.now(), pau: 0, eq: '' }; c.mer = p === 1;
  dlg.close(); fermeFiche(); aPeindre = []; document.body.classList.add('duel'); $('duel').hidden = false; entre('A'); entre('B'); rugir(); partie(c);
}
const act2 = q => combat[q][combat.i[q]];
function entre(q) { const c = combat; if (c.v[q]) M.sort(c.v[q].c); const x = act2(q); c.v[q] = { c: new Creature(x.k.id, x.st, 7), entre: 0, ko: 0 }; }
function dit2(m) { $('dm').textContent = m; }
async function partie(c) {
  const vif = () => combat === c; dit2(`Étape ${c.rang} : à toi de jouer !`); await dodo(1100);
  while (vif()) {
    for (const q of ['A', 'B']) {
      const x = act2(q); if (x.sg) { x.sg--; const v = Math.max(1, Math.round(x.max * .05)); blesse(q, v, '#ff8f7a'); await dodo(650); if (!vif()) return; if (!x.pv && await tombe(c, q)) return; }
      const y = act2(q); if (y.et) { y.et = 0; dit2(`${y.k.n} est étourdi et perd son tour.`); await dodo(1100); if (!vif()) return; continue; }
      if (q === 'A') { const [k, p] = await choix(c); if (!vif()) return; if (k >= 10) { await change(c, 'A', k - 10); if (!vif()) return; continue; } await attaque(c, 'A', k, p); }
      else { const r = act2('B'), n = c.rang >= CAPA[2].e && c.nsw < 2 && r.pv / r.max < .35 && Math.random() < .6 ? c.B.findIndex((x, i) => i !== c.i.B && x.pv / x.max > .5) : -1; if (n >= 0) { c.nsw++; await change(c, 'B', n); if (!vif()) return; continue; } if (prepare(c)) { dit2(`${r.k.n} déchaîne son attaque spéciale !`); await dodo(700); if (!vif()) return; } await attaque(c, 'B', ia(), .85 + Math.random() * .4); }
      if (!vif()) return; const o = q === 'A' ? 'B' : 'A'; if (!act2(o).pv && await tombe(c, o)) return; if (!vif()) return;
    }
  }
}
const prepare = c => c.rang >= CAPA[1].e && (c.tb + 1) % 4 === 0; // une spéciale tous les 4 tours, annoncée par des éclairs
async function change(c, q, n) { dit2(`${act2(q).k.n} laisse sa place à ${c[q][n].k.n} !`); note([330, 247, 392], .09); await dodo(500); if (combat !== c) return; c.i[q] = n; entre(q); await dodo(1200); }
const ia = () => { const m = act2('A').k; if (++combat.tb % 4 === 0 && combat.rang >= CAPA[1].e) return 3; return Math.random() < .25 + combat.rang * .012 ? m.fa : Math.floor(Math.random() * 3); };
function choix(c) {
  c.att = 1; const m = act2('A'), v = act2('B'); dit2(prepare(c) ? `Attention, ${v.k.n} prépare son attaque spéciale !` : S.vu[v.k.id] ? `Point faible de ${v.k.n} : ${ATQ[v.k.fa]}` : `Cherche le point faible de ${v.k.n}.`);
  // hasard : × 0,85 à 1,15, ou coup critique × 1,5 (10 % de chance)
  return new Promise(r => { c.go = k => { if (!c.att) return; if (k >= 10 && (k - 10 === c.i.A || !c.A[k - 10]?.pv)) return; if (k === 3) { const n = F.dents(c.us); if (S.d < n) { dit2(`Il te faut ${n} dents pour l’attaque spéciale.`); note([160, 120]); return; } S.d -= n; c.us++; } c.att = 0; r([k, Math.random() < .1 ? 1.5 : .85 + Math.random() * .3]); }; });
}
function blesse(q, v, f, cr) { const c = combat, x = act2(q); x.pv = Math.max(0, x.pv - v); c.nb.push({ q, m: '−' + fmt(v), f: f || '#ffd257', t: 0, z: cr ? 54 : 38 }); }
async function attaque(c, q, k, prec) {
  const o = q === 'A' ? 'B' : 'A', x = act2(q), y = act2(o), sp = k === 3, T = sp ? 3000 : q === 'B' ? 2600 : 1500, fx = x.k.fx, hits = sp ? (fx === 'double' ? [.538, .802] : [.67]) : [.5], fa = !sp && y.k.fa === k;
  if (sp) { $('dn').textContent = x.k.spe; $('dn').hidden = false; dit2(EFFET[x.k.ef]); } else dit2(`${x.k.n} : ${ATQ[k]}`);
  rugir(); c.act = { cote: q, k, fx, u: 0, T, t0: c.h, hits }; c.pare = null; if (q === 'B') { c.vise = c.h + T * hits[0]; const n = F.dents(c.up); $('pt').innerHTML = `Parer<small>${ic('croc')}${n}</small>`; $('pa').classList.toggle('no', S.d < n); $('pa').hidden = false; }
  if (sp && fx === 'onde') dodo(T * .5).then(() => { if (combat === c) M.onde(q === 'A' ? 1 : -1, x.k.p === 1 ? '#7fe0f0' : '#ffd98a'); });
  for (const [i, h] of hits.entries()) {
    await dodo(T * (h - (i ? hits[i - 1] : 0))); if (combat !== c) return; let red = 1; if (q === 'B') { red = c.pare === null ? 1 : PARADE; $('pa').hidden = true; c.act.pare = red < 1; } else if (c.rang >= CAPA[0].e) { if (!i) { c.pb = !c.pb && Math.random() < pareRival(c.rang) ? 1 : 0; } if (c.pb) { red = PARADE; c.act.pare = true; } }
    let v = (sp ? F.special(x.k, x.n) * (q === 'A' ? .75 + prec * .25 : 1) : F.degats(x.atk, fa, prec)) * red / (sp ? hits.length : 1); if (y.bo) { v *= .4; if (i === hits.length - 1) y.bo = 0; } v = Math.max(1, Math.round(v)); blesse(o, v, sp ? '#ff9a3d' : fa ? '#ff6a4a' : '#ffd257', sp || fa);
    M.gerbe(o === 'A' ? 1 : -1, x.k.p === 1 || c.mer ? '#cdeff2' : '#d9b98a', sp ? 34 : fa ? 24 : 14, sp ? 1.6 : fa ? 1.2 : .8); note(sp ? [90, 60, 45] : [140, 90], .13, 'square');
    if (fa && q === 'A' && !S.vu[y.k.id]) { S.vu[y.k.id] = 1; dit2(`Point faible découvert : ${ATQ[k]} ! Dégâts × 1,6`); } else if (red < 1) { dit2(q === 'A' ? `${y.k.n} pare ton attaque ! Dégâts × 0,3` : 'Paré ! Dégâts × 0,3'); note([1320, 990], .05); } else if (fa) dit2('En plein point faible ! Dégâts × 1,6');  else if (q === 'A' && prec > 1.4) dit2('Coup critique ! Dégâts × 1,5');
  }
  if (sp) { const f = x.k.ef; if (f === 'etourdi') y.et = 1; if (f === 'saigne') y.sg = 3; if (f === 'bouclier') x.bo = 1; if (f === 'soin') { const v = Math.round(x.max * .2); x.pv = Math.min(x.max, x.pv + v); c.nb.push({ q, m: '+' + fmt(v), f: '#a6f07a', t: 0, z: 42 }); } }
  await dodo(T * (1 - hits[hits.length - 1]) + 120); $('dn').hidden = true; if (combat === c) c.act = null;
}
async function tombe(c, q) {
  c.v[q].ko = 1; rugir(); dit2(`${act2(q).k.n} est hors combat !`); await dodo(1500); if (combat !== c) return true;
  const sv = c[q].findIndex(x => x.pv > 0); if (sv >= 0) { c.i[q] = sv; entre(q); dit2(`${act2(q).k.n} entre dans l’arène !`); await dodo(1100); return false; }
  const ok = q === 'B', b = $('df'); if (ok) { const pv = c.A.reduce((a, x) => a + x.pv, 0) / c.A.reduce((a, x) => a + x.max, 0), md = pv >= .7 ? 2 : pv >= .35 ? 1 : 0, r = c.rang, av = S.md[c.p][r] || 0, nv = Math.max(0, md + 1 - av), p = Math.round(F.prix(r, c.p) * [1, 1.25, 1.5][md] * (av ? .25 : 1)), bi = (av ? 0 : F.billets(r)) + nv * 5; S.md[c.p][r] = Math.max(av, md + 1); S.pieces += p; S.a += bi; const dt = F.gainDents(r); S.d += dt; if (r === S.rg[c.p]) S.rg[c.p]++; xp(30 * r * (c.p + 1) * (av ? .25 : 1)); b.innerHTML = `<h2>Victoire !</h2><p>${medailles(md + 1)}</p><p>PV restants : ${Math.round(pv * 100)} %, donc or × ${['1', '1,25', '1,5'][md]}${av ? ' × 0,25 (déjà gagnée)' : ''}</p><p style="font-size:20px">${ic('coin')} ${fmt(p)} et ${ic('ambre')} ${bi}, ${ic('croc')} ${dt}</p><button id="dc">Continuer</button>`; note([523, 659, 784, 1047], .14); }
  else { S.d += 10; b.innerHTML = `<h2>Défaite</h2><p>Nourris ton équipe pour monter sa fureur, puis attaque le point faible du rival.</p><p>${ic('croc')} +10 dents pour ta bravoure</p><button id="dc">Continuer</button>`; note([300, 220, 150], .16); }
  b.hidden = false; sauver(); $('dc').onclick = () => { quitte(); ok ? carte() : PAN.etape(); }; $('dc').focus(); return true;
}
function quitte() { combat = null; M.finCombat(); document.body.classList.remove('duel'); for (const i of ['duel', 'df', 'dn', 'pa', 'pz']) $(i).hidden = true; sauver(); }
const pause = v => { if (!combat || !$('df').hidden) return; combat.pau = v; $('pz').hidden = !v; if (v) $('pr1').focus(); }; $('dq').onclick = () => pause(1); $('pr1').onclick = () => pause(0); $('pr2').onclick = quitte; $('db').innerHTML = ATQ.map((n, i) => `<button data-k="${i}">${ic(['tetei', 'dent', 'queuei'][i])}${n}</button>`).join('') + '<button data-k="3" class="r" id="ds"></button>'; $('db').querySelectorAll('button').forEach(b => b.onclick = () => combat?.go?.(+b.dataset.k));
const pare = () => { if (combat && combat.pare === null && !$('pa').hidden) { const n = F.dents(combat.up); if (S.d < n) { dit2(`Il te faut ${n} dents pour parer.`); return; } S.d -= n; combat.up++; combat.pare = combat.h; $('pa').classList.add('ok'); note([620], .05); } }; $('pa').onpointerdown = pare; $('pa').onclick = pare;
addEventListener('keydown', e => { if (!combat || !$('df').hidden) return; if (e.key === 'Escape' || e.key === 'p') pause(combat.pau ? 0 : 1); else if (combat.pau) return; else if (e.key === ' ') { e.preventDefault(); pare(); } else if (/^[1-4]$/.test(e.key)) combat.go?.(+e.key - 1); });
function duel(t, d) {
  const c = combat, n0 = performance.now(); if (c.pau) d = 0; else c.h += Math.min(1500, n0 - c.t1); c.t1 = n0; for (const x of c.at.filter(x => x[0] <= c.h)) { c.at.splice(c.at.indexOf(x), 1); x[1](); } if (combat !== c) return;
  if (c.act) c.act.u = Math.min(1, (c.h - c.act.t0) / c.act.T); for (const q of ['A', 'B']) c.v[q].entre = Math.min(1, c.v[q].entre + d * 1.1);
  const pos = M.duel(t, d, { A: c.v.A, B: c.v.B, act: c.act, mer: c.mer, p: c.p, charge: c.act?.k === 3 && c.act.u < .6 ? c.act.cote : c.act?.cote === 'A' && c.act.k === 3 ? null : prepare(c) && act2('B').pv && !c.v.B.ko ? 'B' : null }); g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
  for (const b of c.nb) { b.t += d; const p = pos[b.q], y = Math.max(150, p[1]) - b.t * 60, z = b.z * Math.min(1, W / 700 + .35); g.globalAlpha = Math.max(0, Math.min(1, 2.6 - b.t * 2)); g.font = `400 ${z * (1 + .5 * Math.max(0, .2 - b.t) * 5)}px "Lilita One",sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#3d1a08'; const X = Math.max(75, Math.min(W - 75, p[0])); g.strokeText(b.m, X, y); g.fillStyle = b.f; g.fillText(b.m, X, y); } g.globalAlpha = 1; c.nb = c.nb.filter(b => b.t < 1.3);
  for (const q of ['A', 'B']) { const x = act2(q), k = x.k; $('n' + q).textContent = `${k.n}, niv. ${x.n}`; $('v' + q).textContent = fmt(x.pv); $('p' + q).style.width = x.pv / x.max * 100 + '%'; $('w' + q).textContent = `Fureur ${fmt(F.fureur(k, x.n))}. Point faible : ${q === 'A' || S.vu[k.id] ? ATQ[k.fa] : '?'}${x.sg ? '. Saigne' : ''}${x.bo ? '. Bouclier' : ''}`; }
  const eq = ['A', 'B'].map(q => c.i[q] + c[q].map(x => x.pv ? 1 : 0).join('')).join(); if (c.eq !== eq) { c.eq = eq; for (const q of ['A', 'B']) { const x = act2(q); aPeindre.push([$('a' + q), { sp: x.k.id, st: x.st, f: 1 }]); $('e' + q).innerHTML = c[q].map((x, i) => i === c.i[q] ? '' : `<div class="${x.pv ? '' : 'mo'}"><canvas width="120" height="120" data-i="${i}"></canvas>${x.pv ? '' : '<svg><use href="#epee"/></svg>'}</div>`).join(''); $('e' + q).querySelectorAll('canvas').forEach(v => { const x = c[q][+v.dataset.i]; aPeindre.push([v, { sp: x.k.id, st: x.st, f: 1 }]); if (q === 'A' && x.pv) { const b = v.parentNode; b.setAttribute('role', 'button'); b.tabIndex = 0; b.setAttribute('aria-label', `Faire entrer ${x.k.n}`); b.className = 'sw'; b.onclick = () => combat?.go?.(10 + +v.dataset.i); b.onkeydown = e => { if (e.key === 'Enter') b.onclick(); }; } }); } }
  $('dbi').textContent = fmt(S.a); const m = act2('A'), s = $('ds'), n = F.dents(c.us), hs = `${esc(m.k.spe)}<small>${ic('croc')}${n}</small>`; if (s.dataset.h !== hs) s.innerHTML = s.dataset.h = hs; s.disabled = !c.att || S.d < n; s.classList.toggle('plein', S.d >= n); $('dt').textContent = fmt(S.d); $('db').querySelectorAll('button:not(#ds)').forEach(b => { b.disabled = !c.att; });
  if (!$('pa').hidden) { const r = Math.max(0, (c.vise - c.h) / 1000); $('pr').style.transform = `scale(${1 + r * 1.6})`; } else $('pa').classList.remove('ok');
}

// ===== Affichage du haut, missions =====
function hud() {
  $('hL').textContent = S.L; $('hX').textContent = `${fmt(S.xp)} / ${fmt(F.xp(S.L))}`; $('hB').style.width = S.xp / F.xp(S.L) * 100 + '%'; $('hP').textContent = fmt(S.pieces); for (const [i, k] of [['hH', S.p === 1 ? 'k' : 'h'], ['hC', S.p === 1 ? 'f' : 'c']]) { const e = $(i), u = e.previousElementSibling.firstElementChild; e.textContent = fmt(S[k]); if (u.getAttribute('href') !== '#' + k) { u.setAttribute('href', '#' + k); e.parentNode.title = REG[k].m; } } $('hM').textContent = fmt(S.am[S.p]); $('hM').previousElementSibling.setAttribute('class', 'am' + S.p); const ex = S.ex[S.p]; $('bex').hidden = !S.p || !!mode || !!combat || !$('fiche').hidden; $('bpo').hidden = !!mode || !!combat || !$('fiche').hidden; $('bpo').classList.toggle('pret', S.po[S.p].some(x => x.s)); $('brt').hidden = !!mode || !!combat || !$('fiche').hidden; if (S.p) { $('bxt').textContent = ex ? ex.pods ? 'Pods !' : dur(ex.r) : 'Expédition'; $('bex').classList.toggle('pret', !!ex?.pods); $('bxi').setAttribute('href', S.p === 2 ? '#ski' : '#sub'); } $('hA').textContent = fmt(S.a); $('hG').textContent = fmt(S.gen);
  const m = MISSIONS[S.mi], b = $('mis'); b.hidden = !m || !!mode || (innerWidth < 640 && !$('fiche').hidden && innerHeight < 700); if (m) { const v = Math.min(m.v, etat(m)), ok = v >= m.v; b.classList.toggle('ok', ok); b.querySelector('.t').textContent = ok ? `Mission réussie : prends ${fmt(m.p)} or${m.a ? ' + ' + m.a + ' billets' : ''}` : `Mission ${S.mi + 1}, ${v} sur ${m.v}`; $('mT').textContent = m.t; $('mB').style.width = v / m.v * 100 + '%'; }
  $('rt').disabled = !P().ents.some(plein);
}
$('mis').onclick = () => { const m = MISSIONS[S.mi]; if (!m) return; if (etat(m) >= m.v) { S.pieces += m.p; S.a += m.a || 0; S.mi++; xp(m.p / 15); note([523, 784, 1047], .1); hud(); sauver(); } else { const p = m.k === 'stade' ? '' : m.k === 'frag' ? 'labo' : m.k === 'rang' ? 'arene' : m.k === 'ile' ? 'iles' : m.k === 'exp' ? (S.p === 1 ? 'expe' : 'iles') : m.k.startsWith('bat') || m.k === 'esp' ? 'shop' : ''; if (p) { if (p === 'shop') onglet.shop = m.k === 'esp' ? 'enclos' : BAT[m.k.slice(4)].cat; panneau(p); } else if (m.k === 'parc') dit('Touche une parcelle de forêt marquée d’un prix.'); else if (m.k === 'amb') dit('Touche les herbes et les pierres d’une parcelle libérée pour les détruire.'); else if (m.k === 'rec') dit('Touche les bulles de pièces, ou le bouton Récolter.'); else { const d = P().ents.filter(e => e.t === 'enclos' && !e.b).sort((a, b) => b.n - a.n)[0]; if (d) { sel = d; const [x, y] = centreDe(d); M.cible.set(x + 1, 0, y + 1); M.vue.cd = 11; fiche(); } } } };
$('rt').onclick = () => { let n = 0; P().ents.filter(plein).forEach(e => { if (recolte(e, 1)) n++; }); if (n) note([880, 1175, 1568], .06); sauver(); hud(); };
$('nav').querySelectorAll('[data-p]').forEach(b => b.onclick = () => panneau(b.dataset.p)); $('brt').onclick = () => commence({ k: 'route' }); $('bex').onclick = () => panneau('expe'); $('bpo').onclick = () => port(Math.max(0, S.po[S.p].findIndex(x => x.s))); $('zp').onclick = () => M.zoom(.78); $('zm').onclick = () => M.zoom(1.28); $('zc').onclick = vise0; $('zt').onclick = () => M.tourne(Math.PI / 4);

// ===== Boucle =====
let av = 0, sv = 0, hu = 0, mes = [];
// appareil lent : on passe seul aux graphismes légers
function mesure(ms) { if (!S.q || $('titre') || dlg.open || document.hidden || !mes) return; if (ms < 400) mes.push(ms); if (mes.length < 70) return; const m = mes.slice(20).sort((a, b) => a - b)[25]; mes = null; if (m > 48) { S.q = 0; M.qualite(0); parcVu = -1; dit('Graphismes allégés pour plus de fluidité. Tu peux les remonter dans le Menu.'); } }
function boucle(ms) {
  const now = Date.now(), dt = Math.max(0, Math.min(3e6, (now - S.last) / 1000)); if (dt > .2) { avance(dt); S.last = now; } const t = CALME ? 2 : ms / 1000, d = Math.min(.05, (ms - av) / 1000); mesure(ms - av); av = ms;
  if (combat) { peins(); duel(t, d); } else { dessineR(t);
    if (!CALME) for (const f of foule) { f.t += d * f.v; if (f.t >= 1) { const x = f.b % N, o = [x ? f.b - 1 : -1, x < N - 1 ? f.b + 1 : -1, f.b - N, f.b + N].filter(j => rel.has(j) && j !== f.a), n = o.length ? o[Math.floor(Math.random() * o.length)] : rel.has(f.a) ? f.a : f.b; f.a = f.b; f.b = n; f.t = 0; } }
    for (const b of bulles) b.t += d; while (bulles[0]?.t > 1.2) bulles.shift(); peins(); dessine(t, d);
  }
  if (ms - hu > 250) { hu = ms; hud(); minuterie(); tempsPort(); if (courant === 'expe' && dlg.open) { const x = S.ex[S.p]; if (x && !x.pods && $('xr')) $('xr').textContent = dur(x.r); else if (x?.pods && $('xr')) PAN.expe(); } } if (ms - sv > 5000) { sv = ms; sauver(); } requestAnimationFrame(boucle);
}
function debut(s) { S = s; mode = null; sel = null; rc = null; if (combat) quitte(); bulles.length = 0; maj(); const abs = (Date.now() - S.last) / 1000; if (abs > 0) avance(Math.min(3e6, abs)); S.last = Date.now(); barre(); fermeFiche(); taille(); vise0(); hud(); sauver(); }
$('go').onclick = () => { $('titre').remove(); M.titre(false); rugir(); note([392, 523, 659], .14); };
document.addEventListener('visibilitychange', () => { if (document.hidden) sauver(); }); addEventListener('pagehide', sauver);
const demarre = d => { try { M.init(cv, 1); } catch (e) { $('go').hidden = true; $('ch').textContent = 'Ce navigateur ne peut pas afficher la 3D. Essaie avec un autre navigateur ou un autre appareil.'; return; } PRET = true; let s = d?.s ? lire(d.s) : null; if (!s) try { s = lire(JSON.parse(localStorage.getItem(CLE))); } catch { } s = s || neuve(); if (!s.q) M.qualite(0); debut(s); M.parc(parcVu = S.p); if (d?.jeu) $('titre')?.remove(); else M.titre(true); $('go').disabled = false; $('ch').textContent = ''; requestAnimationFrame(boucle); };
self.claude?.hot?.snapshot?.(() => ({ s: S, jeu: !$('titre') }));
const lance0 = d => requestAnimationFrame(() => setTimeout(() => demarre(d), 30)); if (self.claude?.hot?.ready) claude.hot.ready(lance0); else lance0(self.claude?.hot?.data ?? {});
}
