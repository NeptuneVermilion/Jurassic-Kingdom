// ===== Jurassic Kingdom : toutes les données et toutes les formules =====
const N = 36, PAR = 6, NP = N / PAR;         // île de 36x36 cases, 36 parcelles de 6x6 (4 au départ, 32 à libérer)
const STADES = ['Bébé', 'Juvénile', 'Adulte', 'Alpha'];
const MULT = [1, 1.6, 2.5, 4];               // multiplicateur de gains par stade
const FORCE = [1, 1.25, 1.55, 2];            // multiplicateur de combat par stade
const EVO_T = [60, 300, 900];                // durée d'évolution (s)
const EVO_C = [20, 60, 160];                 // coût d'évolution = gain de base x ce nombre
const PARCS = [
  { n: 'Parc Terrestre', d: 'Dinosaures terrestres', lvl: 1, cout: 0 },
  { n: 'Parc Aquatique', d: 'Géants des mers anciennes', lvl: 10, cout: 40000 },
  { n: 'Parc Polaire', d: 'Bêtes de l’ère glaciaire', lvl: 20, cout: 250000 },
];
// r: 'h' herbivore, 'c' carnivore ; cy: cycle de récolte (min) ; g: gain/min au niveau 1 ; f: repas niveau 1
// dig: prix d'une fouille ; adn: % par fragment ; cout: prix de l'enclos ; inc: incubation (s) ; w: taille de l'enclos
// ra: rareté (0 Bronze, 1 Argent, 2 Or) ; bil: la fouille et l'enclos se paient en billets
const RARE = [{ n: 'Bronze', x: 1 }, { n: 'Argent', x: 1.25 }, { n: 'Or', x: 1.6 }];
const mk = (id, n, ra, p, r, lvl, cy, g, f, dig, adn, cout, inc, hp, atk, w, bil) => ({ id, n, ra, p, r, lvl, cy, g, f, dig, adn, cout, inc, hp, atk, w, bil: !!bil });
const ESP = [
  mk('tri', 'Tricératops', 0, 0, 'h', 1, 1, 30, 8, 0, 100, 500, 15, 130, 24, 3),
  mk('para', 'Parasaurolophus', 0, 0, 'h', 2, 2, 45, 12, 200, 25, 800, 30, 120, 24, 3),
  mk('pac', 'Pachycéphalosaure', 0, 0, 'h', 3, 2, 60, 14, 400, 20, 1500, 60, 125, 32, 3),
  mk('rap', 'Vélociraptor', 0, 0, 'c', 4, 3, 90, 20, 800, 20, 3000, 120, 130, 40, 3),
  mk('stego', 'Stégosaure', 2, 0, 'h', 1, 3, 95, 24, 0, 0, 250, 180, 150, 32, 3, 1),
  mk('ank', 'Ankylosaure', 0, 0, 'h', 7, 5, 150, 34, 2200, 17, 9000, 300, 270, 38, 3),
  mk('bra', 'Brachiosaure', 0, 0, 'h', 9, 10, 230, 60, 4500, 15, 20000, 600, 400, 42, 4),
  mk('spi', 'Spinosaure', 0, 0, 'c', 12, 10, 340, 80, 9000, 14, 45000, 900, 350, 72, 4),
  mk('rex', 'Tyrannosaure', 2, 0, 'c', 1, 15, 420, 110, 0, 0, 450, 1800, 320, 74, 4, 1),
  mk('dun', 'Dunkléostéus', 0, 1, 'f', 10, 5, 300, 50, 6000, 17, 25000, 300, 300, 58, 4),
  mk('arc', 'Archélon', 1, 1, 'k', 12, 8, 320, 66, 9000, 15, 42000, 600, 400, 50, 4),
  mk('tyl', 'Tylosaure', 0, 1, 'f', 14, 10, 480, 92, 13000, 12, 70000, 1200, 420, 86, 4),
  mk('lee', 'Leedsichthys', 1, 1, 'k', 17, 15, 560, 125, 20000, 11, 120000, 1800, 580, 74, 4),
  mk('elk', 'Mégalocéros', 0, 2, 'h', 20, 8, 700, 120, 25000, 15, 150000, 900, 460, 86, 3),
  mk('smi', 'Smilodon', 1, 2, 'c', 22, 10, 760, 150, 32000, 12, 210000, 1200, 420, 104, 3),
  mk('mam', 'Mammouth', 0, 2, 'h', 24, 15, 1100, 200, 42000, 11, 300000, 1800, 760, 98, 4),
  mk('ela', 'Elasmotherium', 1, 2, 'h', 27, 20, 1200, 240, 55000, 10, 420000, 2400, 700, 112, 4),
];
// nourritures : végétaux, viande, crustacés, poisson
const REG = { h: { n: 'Herbivore', m: 'végétaux', o: 'ta serre' }, c: { n: 'Carnivore', m: 'viande', o: 'ta ferme à viande' }, k: { n: 'Mangeur de crustacés', m: 'crustacés', o: 'ton bassin à crustacés ou une expédition' }, f: { n: 'Piscivore', m: 'poisson', o: 'ta pêcherie ou une expédition' } };
// débris d'une parcelle libérée : 6 herbes (10 s) et 3 pierres (5 min) ; un seul cache l'ambre de la zone au Parc Terrestre
const DEBRIS = [{ n: 'Herbes hautes', s: 10, nb: 6, or: [20, 60] }, { n: 'Pierre', s: 300, nb: 3, or: [100, 300] }];
// expéditions de 4 h : 1 pod gratuit, 2 pods = 2 billets, 3 pods = 5 billets
const EXPE = { s: 4 * 3600, prix: [0, 2, 5], or: [1000, 5000], ambre: .4, bouffe: L => 100 * L, p: [null, { n: 'Expédition sous-marine', t: 'sousmarin', v: 'Le sous-marin', a: 'Ambre aquatique', b: ['k', 'f'] }, { n: 'Expédition en ski-doo', t: 'skidoo', v: 'Le ski-doo', a: 'Ambre polaire', b: ['h', 'c'] }] };
const AMBRES = ['Ambre fossilisée', 'Ambre aquatique', 'Ambre polaire'];
const E = Object.fromEntries(ESP.map(e => [e.id, e]));
// ===== Combat : point faible, fureur maximale au niveau 40 (= niveau de puissance) et attaque spéciale de chaque créature =====
const ATQ = ['Coup de tête', 'Morsure', 'Queue massue'];
// fx : mouvement à l'écran ; ef : effet en plus des dégâts ; x : multiplicateur propre à l'attaque
const CBT = {
  tri: [0, 400, 'Charge des trois cornes', 'charge', '', 1.15], para: [0, 450, 'Cri de résonance', 'onde', 'etourdi', .8], pac: [0, 500, 'Crâne bélier', 'charge', 'etourdi', .85], ank: [0, 600, 'Forteresse vivante', 'queue', 'bouclier', .9],
  dun: [0, 700, 'Guillotine des abysses', 'morsure', 'saigne', .95], elk: [0, 750, 'Ramure royale', 'charge', 'soin', .85], arc: [0, 800, 'Carapace éternelle', 'charge', 'bouclier', .85],
  spi: [1, 900, 'Fureur du fleuve', 'morsure', 'saigne', .95], mam: [1, 1000, 'Défenses du blizzard', 'charge', 'etourdi', .85], bra: [1, 760, 'Pas du colosse', 'onde', 'etourdi', .85], rex: [1, 1200, 'Rugissement du roi', 'morsure', '', 1.2], lee: [1, 1050, 'Raz-de-marée', 'onde', 'soin', .85],
  rap: [2, 680, 'Griffes éclair', 'double', 'saigne', .9], stego: [2, 1000, 'Pointes tournoyantes', 'queue', 'saigne', .95], tyl: [2, 950, 'Torpille vivante', 'double', '', 1.15], smi: [2, 900, 'Sabres jumeaux', 'double', 'saigne', .9], ela: [2, 1150, 'Corne impériale', 'charge', '', 1.15],
};
for (const k in CBT) { const c = CBT[k]; Object.assign(E[k], { fa: c[0], fu: c[1], spe: c[2], fx: c[3], ef: c[4], sx: c[5] }); }
const EFFET = { '': 'Dégâts dévastateurs', etourdi: 'Le rival perd son prochain tour', saigne: 'Le rival perd 5 % de ses PV pendant 3 tours', soin: 'Rend 20 % des PV', bouclier: 'Réduit le prochain coup reçu de 60 %' };
const FAIBLE = 1.6, PARADE = .3, DENT0 = 5, GEN_PARC = 2;
// recherche : 3 chambres d'ADN à réussir ensemble, 10 réussites pour finir ; une chambre ratée se relance pour 1 billet
const RECH = { ch: .8, pas: 10, billet: 1, x: [1, 3, 8] };
// cat: gain | nour | deco ; g: pièces (ou nourriture) par minute ; b: durée du chantier (s)
const BAT = {
  centre: { n: 'Centre d’accueil', cat: 'fixe', w: 3, cout: 2000, g: 20, cy: 1, b: 0, lvl: 1, max: 1, d: 'Point de départ de tous les chemins.' },
  labo: { n: 'Laboratoire', cat: 'fixe', w: 2, cout: 0, b: 0, lvl: 1, max: 1, d: 'Extrait l’ADN de l’ambre.' },
  arene: { n: 'Arène', cat: 'fixe', w: 3, cout: 0, b: 0, lvl: 1, max: 1, d: 'Combats contre des rivaux de plus en plus forts.' },
  boutique: { n: 'Boutique de souvenirs', cat: 'gain', w: 2, cout: 500, g: 15, cy: 2, b: 10, lvl: 1, max: 3, d: 'Petits revenus rapides.' },
  resto: { n: 'Restaurant', cat: 'gain', w: 2, cout: 1500, g: 40, cy: 5, b: 45, lvl: 3, max: 3, d: 'Repas en terrasse pour les visiteurs.' },
  hotel: { n: 'Hôtel', cat: 'gain', w: 3, cout: 6000, g: 120, cy: 15, b: 240, lvl: 6, max: 2, d: 'Gros revenus, récolte moins fréquente.' },
  tour: { n: 'Tour d’observation', cat: 'gain', w: 2, cout: 20000, g: 300, cy: 30, b: 600, lvl: 9, max: 2, d: 'Vue panoramique sur tout le parc.' },
  ferme: { n: 'Serre à végétaux', cat: 'nour', r: 'h', w: 2, cout: 600, g: 40, cy: 1, b: 10, lvl: 1, max: 3, d: 'Nourrit les herbivores.' },
  elevage: { n: 'Ferme à viande', cat: 'nour', r: 'c', w: 2, cout: 900, g: 30, cy: 1, b: 15, lvl: 2, max: 3, d: 'Nourrit les carnivores.' },
  bassin: { n: 'Bassin à crustacés', cat: 'nour', r: 'k', parc: 1, w: 2, cout: 3000, g: 60, cy: 2, b: 30, lvl: 10, max: 3, d: 'Nourrit les mangeurs de crustacés.' },
  peche: { n: 'Pêcherie', cat: 'nour', r: 'f', parc: 1, w: 2, cout: 3000, g: 60, cy: 2, b: 30, lvl: 10, max: 3, d: 'Nourrit les piscivores.' },
  plante: { n: 'Bosquet', cat: 'deco', w: 1, cout: 150, bonus: 3, ray: 2, lvl: 1, max: 40, d: '' },
  feu: { n: 'Brasero', cat: 'deco', w: 1, cout: 800, bonus: 5, ray: 2, lvl: 2, max: 12, d: '' },
  fontaine: { n: 'Fontaine', cat: 'deco', w: 2, cout: 2500, bonus: 10, ray: 3, lvl: 4, max: 6, d: '' },
  statue: { n: 'Statue dorée', cat: 'deco', w: 2, cout: 12000, bonus: 18, ray: 4, lvl: 8, max: 4, d: '' },
};
const ROUTE = 10, BONUS_MAX = 60;
const F = {
  stade: n => Math.min(3, Math.floor((n - 1) / 10)),                               // 1-10, 11-20, 21-30, 31-40
  gainDino: (e, n) => e.g * RARE[e.ra].x * (1 + .1 * (n - 1)) * MULT[F.stade(n)],
  repas: (e, n) => Math.round(e.f * Math.pow(1.09, n - 1)),
  evoCout: (e, s) => e.g * EVO_C[s],
  gainBat: (b, n) => b.g * (b.cat === 'nour' ? Math.pow(1.35, n - 1) : 1 + .5 * (n - 1)),
  amelio: (b, n) => Math.round(b.cout * .6 * Math.pow(1.6, n - 1) / 10) * 10,
  xp: L => Math.round(80 * Math.pow(L, 1.5)),
  parcelle: k => Math.round(1000 * Math.pow(1.25, k) / 100) * 100,
  pv: (e, n) => F.fureur(e, n) * 6,
  atk: (e, n) => F.fureur(e, n),
  // prix d'un essai : s = null pour débloquer l'espèce, sinon le stade à dépasser
  recherche: (e, s) => Math.max(10, Math.round((s === null ? e.dig / 4 : e.g * RARE[e.ra].x * RECH.x[s]) / 10) * 10),
  etoiles: n => n >= 40 ? 4 : F.stade(n),                                          // 1-10 : 0, 11-20 : 1, 21-30 : 2, 31-39 : 3, 40 : 4
  fureur: (e, n) => Math.round(e.fu * (.1 + .9 * (n - 1) / 39)),
  degats: (a, faible, prec) => a * .5 * (faible ? FAIBLE : 1) * prec,
  // dents : la parade et la spéciale ont chacune leur compteur ; u = nombre de fois déjà utilisée dans ce combat
  dents: u => DENT0 * Math.pow(2, u),
  gainDents: r => 20 + 2 * r,
  special: (e, n) => F.fureur(e, n) * 1.25 * e.sx,
  hate: s => Math.max(1, Math.ceil(s / 120)),
  billets: r => r % 5 ? 10 : 35,
  prix: (r, p) => Math.round(200 * Math.pow(r, 1.5) * LIGUES[p].x / 10) * 10,
};
// trois campagnes de 50 étapes, une par parc : chaque créature n'affronte que celles de son parc
// niveau du rival = 1 + 39 x ((étape - 1) / 49)^1,1 ; 1 rival jusqu'à l'étape 6, 2 jusqu'à la 18, 3 ensuite
const ETAPES = 50, LIGUES = [{ n: 'Terrestre', x: 1 }, { n: 'Aquatique', x: 2.5 }, { n: 'Polaire', x: 6 }];
const ORDRE = [['para', 'pac', 'tri', 'rap', 'ank', 'stego', 'bra', 'spi', 'rex'], ['dun', 'arc', 'tyl', 'lee'], ['elk', 'smi', 'mam', 'ela']];
const RIVAUX = ORDRE.map(o => Array.from({ length: ETAPES }, (_, i) => {
  const n = Math.round(1 + 39 * Math.pow(i / 49, 1.1)), k = i < 6 ? 1 : i < 18 ? 2 : 3, L = o.length, boss = (i + 1) % 10 === 0;
  // toutes les 10 étapes, un boss : le champion du parc ; le plus fort arrive toujours en dernier
  const chef = boss ? L - 1 : i < L ? i : (i * 5 + 1) % L; return Array.from({ length: k }, (_, j) => ({ sp: o[(chef - j + L) % L], n: Math.max(1, Math.round(n * (1 - .15 * j))) })).reverse();
}));
// capacités gagnées par les rivaux au fil d'une campagne, annoncées par un écran la première fois
const CAPA = [
  { e: 13, t: 'Les rivaux savent parer !', m: 'À partir de maintenant, ils peuvent bloquer tes attaques. Une attaque parée ne fait que 30 % de ses dégâts.', b: 'Parade' },
  { e: 15, t: 'Attaques spéciales !', m: 'Les rivaux peuvent maintenant lancer leur attaque spéciale. Si des éclairs entourent leur corps, elle arrive au prochain tour : garde des dents pour parer.', b: 'Attaque spéciale' },
  { e: 15, t: 'Ils jouent en équipe !', m: 'Quand un rival est mal en point, il peut céder sa place à un coéquipier. Toi aussi, touche le portrait d’une de tes créatures pour changer.', b: 'Changement' },
];
// ports : 2 par parc. Une activation = 1 bateau de 30 min, 5 bateaux au maximum en file ; ils arrivent l'un après l'autre
const PORT = { s: 1800, max: 5, nmax: 15, x: [1, 2, 4], r: [['h', 'c'], ['k', 'f'], ['h', 'c']], n: { h: 'Port végétal', c: 'Port à viande', k: 'Port à crustacés', f: 'Port de pêche' },
  cale: (n, p) => Math.round(300 * Math.pow(1.3, n - 1) * PORT.x[p] / 10) * 10,      // nourriture par bateau
  act: (n, p) => Math.round(150 * Math.pow(1.35, n - 1) * PORT.x[p] / 10) * 10,      // or par activation
  up: (n, p) => Math.round(1500 * Math.pow(1.7, n - 1) * PORT.x[p] / 100) * 100,     // or pour améliorer
  X: [N / 2 + 6, N / 2 + 14], Z: N + 5 };                                             // centre des deux quais
const pareRival = r => .2 + .004 * r; // chance de parer : 25 % à l'étape 13, 40 % à la 50

const MISSIONS = [
  { t: 'Récolte 2 fois de l’or', k: 'rec', v: 2, p: 300 },
  { t: 'Nourris ton Tricératops jusqu’au niveau 5', k: 'niv', v: 5, p: 400 },
  { t: 'Construis une Boutique reliée au chemin', k: 'bat:boutique', v: 1, p: 500 },
  { t: 'Réussis 2 essais de recherche au laboratoire', k: 'frag', v: 2, p: 500, a: 9 },
  { t: 'Défriche une nouvelle parcelle pour trouver des génomes', k: 'parc', v: 1, p: 1000, a: 12 },
  { t: 'Trouve une ambre en détruisant les débris', k: 'amb', v: 1, p: 800, a: 9 },
  { t: 'Gagne ton premier combat dans l’arène', k: 'rang', v: 1, p: 800, a: 9 },
  { t: 'Accueille 2 espèces', k: 'esp', v: 2, p: 1000 },
  { t: 'Construis une Ferme à viande', k: 'bat:elevage', v: 1, p: 1000 },
  { t: 'Fais évoluer un dinosaure en Juvénile avec la recherche de mutation', k: 'stade', v: 1, p: 800, a: 9 },
  { t: 'Accueille 4 espèces', k: 'esp', v: 4, p: 4000, a: 15 },
  { t: 'Atteins le rang 6 de l’arène', k: 'rang', v: 6, p: 5000, a: 15 },
  { t: 'Ouvre le Parc Aquatique (niveau 10)', k: 'ile', v: 2, p: 6000, a: 24 },
  { t: 'Envoie une expédition sous-marine', k: 'exp', v: 1, p: 6000, a: 15 },
  { t: 'Élève un dinosaure au stade Adulte', k: 'stade', v: 2, p: 10000, a: 24 },
  { t: 'Ouvre le Parc Polaire (niveau 20)', k: 'ile', v: 3, p: 20000, a: 30 },
  { t: 'Élève une créature au stade Alpha', k: 'stade', v: 3, p: 50000, a: 60 },
  { t: 'Accueille les 17 espèces', k: 'esp', v: 17, p: 250000, a: 150 },
];
