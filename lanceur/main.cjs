const { app, BrowserWindow, Menu, ipcMain, protocol, net, shell, dialog } = require('electron');
const path = require('node:path'), zlib = require('node:zlib'), crypto = require('node:crypto'), { spawn } = require('node:child_process'), fs = require('original-fs'), fsa = require('node:fs');
const infos = require('./infos.json'), LANCEUR = 1, WIN = process.platform === 'win32', DOSSIER = 'Jurassic-Kingdom-Launcher', NOM = 'Jurassic Kingdom';
if (!app.isPackaged && process.env.JK_ADRESSE) infos.adresse = process.env.JK_ADRESSE; // pour les essais seulement
app.setName(DOSSIER); app.setPath('userData', !app.isPackaged && process.env.JK_DONNEES || path.join(app.getPath('appData'), DOSSIER));
if (!app.requestSingleInstanceLock()) { app.quit(); return; }
app.commandLine.appendSwitch('force_high_performance_gpu'); Menu.setApplicationMenu(null);
protocol.registerSchemesAsPrivileged([{ scheme: 'jeu', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
const D = (...a) => path.join(app.getPath('userData'), ...a), direct = v => v.includes('--jouer');
const lis = (f, d) => { try { return JSON.parse(fsa.readFileSync(f, 'utf8')); } catch { return d; } };
const ecris = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f + '.tmp', JSON.stringify(o)); fs.renameSync(f + '.tmp', f); };
const bonne = v => typeof v === 'string' && /^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(v), plus = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
// ----- quelle version du jeu ouvrir : celle du launcher, ou une plus récente déjà téléchargée -----
function actif() { const v = lis(D('actif.json'), {}).version; if (bonne(v) && plus(v, infos.version) && fsa.existsSync(D('versions', v, 'index.html'))) return { v, racine: D('versions', v) }; return { v: infos.version, racine: path.join(__dirname, '../www') }; }
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg' };
let racine = '';
function sert(q) { try { const c = decodeURIComponent(new URL(q.url).pathname), f = path.normalize(path.join(racine, c === '/' ? 'index.html' : c)); if (!f.startsWith(racine + path.sep)) return new Response('', { status: 403 }); return new Response(fsa.readFileSync(f), { headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store', 'content-security-policy': "default-src 'self' data: blob: 'unsafe-inline'" } }); } catch { return new Response('', { status: 404 }); } }
// ----- mises à jour -----
let maj = null, occupe = false; const E = { texte: '', part: 0, erreur: false }; const dis = (texte, part = 0, erreur = false) => { Object.assign(E, { texte, part, erreur }); envoie(); };
async function cherche(ms = 8000) {
  if (!infos.adresse) { maj = null; return null; }
  const r = await net.fetch(infos.adresse + 'version.json', { signal: AbortSignal.timeout(ms), cache: 'no-store' }); if (!r.ok) throw Error('réponse ' + r.status); const j = await r.json();
  if (!bonne(j.version) || !/^[0-9a-f]{64}$/.test(j.sha256) || !(j.taille > 0 && j.taille < 3e8)) throw Error('fiche de version illisible');
  maj = { version: j.version, sha256: j.sha256, taille: j.taille, lanceur: Number(j.lanceur) || 1, nouveautes: (Array.isArray(j.nouveautes) ? j.nouveautes : []).slice(0, 6).map(x => String(x).slice(0, 140)), neuve: plus(j.version, actif().v) }; return maj;
}
async function telecharge() {
  const m = maj, r = await net.fetch(infos.adresse + 'jeu.paquet', { signal: AbortSignal.timeout(6e5), cache: 'no-store' }); if (!r.ok) throw Error('réponse ' + r.status);
  const L = [], l = r.body.getReader(); let n = 0; for (; ;) { const { done, value } = await l.read(); if (done) break; n += value.length; if (n > m.taille) throw Error('taille inattendue'); L.push(value); dis(`Téléchargement de la version ${m.version}…`, n / m.taille); }
  const b = Buffer.concat(L); if (crypto.createHash('sha256').update(b).digest('hex') !== m.sha256) throw Error('fichier abîmé pendant le téléchargement'); // rien n'est installé si le contrôle échoue
  const j = JSON.parse(zlib.gunzipSync(b, { maxOutputLength: 1e9 })); if (j.version !== m.version || !j.fichiers?.['index.html']) throw Error('paquet incomplet');
  if (jeu) throw Error('le jeu est ouvert');
  const t = D('versions', m.version + '.tmp'), v = D('versions', m.version); fs.rmSync(t, { recursive: true, force: true });
  for (const [k, c] of Object.entries(j.fichiers)) { if (!/^[\w-]+(\/[\w-]+)*(\.[a-z0-9]+)+$/i.test(k)) throw Error('nom de fichier refusé'); const f = path.join(t, k); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(c, 'base64')); }
  fs.rmSync(v, { recursive: true, force: true }); fs.renameSync(t, v); ecris(D('actif.json'), { version: m.version });
  for (const d of fs.readdirSync(D('versions'))) if (d !== m.version) fs.rmSync(D('versions', d), { recursive: true, force: true }); maj.neuve = false;
}
async function metAJour(force) {
  if (occupe || jeu) return; if (!infos.adresse) return dis(force ? 'Les mises à jour ne sont pas encore reliées à un site.' : '');
  occupe = true; try { dis('Recherche d’une mise à jour…'); await cherche(); if (!maj.neuve) dis('Le jeu est à jour.'); else if (force || auto()) { await telecharge(); dis(`Version ${maj.version} installée.`, 1); } else dis(`La version ${maj.version} est prête à télécharger.`); }
  catch (e) { dis(maj?.neuve ? `Mise à jour impossible : ${e.message}. Ta version actuelle marche toujours.` : 'Pas de connexion au site des mises à jour. Tu peux jouer quand même.', 0, true); } finally { occupe = false; envoie(); }
}
// ----- installation et raccourcis -----
const inst = () => { const i = lis(D('installation.json'), null); return i && typeof i.dossier === 'string' && path.basename(i.dossier) === DOSSIER && fs.existsSync(path.join(i.dossier, path.basename(process.execPath))) ? i : null; };
const base = () => lis(D('choix.json'), {}).base || path.join(process.env.LOCALAPPDATA || app.getPath('appData'), 'Programs'), auto = () => lis(D('options.json'), {}).auto !== false;
const liens = () => { const m = path.join(app.getPath('appData'), 'Microsoft/Windows/Start Menu/Programs'); return [[path.join(app.getPath('desktop'), NOM + '.lnk'), '--jouer'], [path.join(m, NOM + '.lnk'), '--jouer'], [path.join(m, NOM + ' Launcher.lnk'), '']]; };
async function installe() {
  if (occupe) return; occupe = true;
  try {
    const src = path.dirname(process.execPath), but = path.join(base(), DOSSIER), exe = path.join(but, path.basename(process.execPath)); dis('Installation du jeu…', .15);
    if (path.resolve(src) !== path.resolve(but)) { await fs.promises.mkdir(but, { recursive: true }); await fs.promises.cp(src, but, { recursive: true, force: true }); } dis('Création des raccourcis…', .9);
    if (WIN) for (const [f, args] of liens()) if (!shell.writeShortcutLink(f, 'create', { target: exe, args, cwd: but, icon: exe, iconIndex: 0, description: NOM })) throw Error('raccourci refusé par Windows');
    ecris(D('installation.json'), { dossier: but, lanceur: LANCEUR }); dis('C’est installé. Le raccourci est sur ton bureau.', 1);
  } catch (e) { dis(e.code === 'ENOSPC' ? 'Il manque de place sur ce disque. Choisis un autre dossier.' : ['EPERM', 'EACCES'].includes(e.code) ? 'Windows refuse ce dossier. Choisis-en un autre.' : 'Installation impossible : ' + e.message, 0, true); } finally { occupe = false; envoie(); }
}
async function enleve() {
  const i = inst(); if (!i || occupe || jeu) return; const { response } = await dialog.showMessageBox(menu, { type: 'question', buttons: ['Désinstaller', 'Annuler'], defaultId: 1, cancelId: 1, message: `Désinstaller ${NOM} ?`, detail: `Le dossier ${i.dossier} et les raccourcis seront supprimés. Ta partie est gardée au cas où tu réinstalles le jeu.` }); if (response) return;
  if (WIN) for (const [f] of liens()) fs.rmSync(f, { force: true }); fs.rmSync(D('installation.json'), { force: true }); fs.rmSync(D('versions'), { recursive: true, force: true }); fs.rmSync(D('actif.json'), { force: true });
  if (WIN) spawn('powershell.exe', ['-NoProfile', '-WindowStyle', 'Hidden', '-Command', 'Start-Sleep 3; Remove-Item -LiteralPath $env:JK_DOSSIER -Recurse -Force'], { env: { ...process.env, JK_DOSSIER: i.dossier }, cwd: app.getPath('temp'), detached: true, stdio: 'ignore', windowsHide: true }).unref(); app.quit();
}
// ----- fenêtres -----
let menu = null, jeu = null; const PREF = { contextIsolation: true, nodeIntegration: false, sandbox: true };
const etat = () => ({ nom: infos.nom, version: actif().v, installe: !!inst(), dossier: inst()?.dossier || path.join(base(), DOSSIER), auto: auto(), relie: !!infos.adresse, occupe, maj: maj?.neuve ? maj.version : '', lanceur: (maj?.lanceur || 0) > LANCEUR, nouveautes: maj?.nouveautes?.length ? maj.nouveautes : infos.nouveautes, ...E });
const envoie = () => { if (menu && !menu.isDestroyed()) menu.webContents.send('etat', etat()); };
const ferme = f => { f.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); f.webContents.on('will-navigate', (e, u) => { if (!u.startsWith('jeu://app/')) e.preventDefault(); }); };
function ouvreMenu() { if (menu) { menu.show(); return menu.focus(); } menu = new BrowserWindow({ width: 1080, height: 680, useContentSize: true, resizable: false, maximizable: false, title: NOM + ' Launcher', icon: path.join(__dirname, 'icone.ico'), backgroundColor: '#12382f', show: false, webPreferences: { ...PREF, preload: path.join(__dirname, 'pont.cjs') } }); ferme(menu); menu.loadFile(path.join(__dirname, 'index.html')); menu.once('ready-to-show', () => menu.show()); menu.on('closed', () => { menu = null; }); }
function joue() {
  if (jeu) { if (jeu.isMinimized()) jeu.restore(); return jeu.focus(); } racine = path.normalize(actif().racine); const avant = !!menu; jeu = new BrowserWindow({ width: 1280, height: 760, minWidth: 480, minHeight: 520, title: infos.nom, icon: path.join(__dirname, 'icone.ico'), backgroundColor: '#1d8fa6', show: false, webPreferences: PREF }); ferme(jeu);
  jeu.maximize(); jeu.show(); jeu.loadURL('jeu://app/index.html'); jeu.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && k.key === 'F11') { jeu.setFullScreen(!jeu.isFullScreen()); e.preventDefault(); } }); menu?.hide();
  jeu.on('closed', () => { jeu = null; if (avant && menu) { menu.show(); envoie(); } else app.quit(); });
}
app.on('second-instance', (e, v) => { if (direct(v) || jeu) joue(); else ouvreMenu(); });
app.on('window-all-closed', () => { if (pret) app.quit(); }); let pret = false;
const recoit = (n, f) => ipcMain.handle(n, (e, v) => { if (!menu || e.sender !== menu.webContents) return; return f(v); });
recoit('etat', etat); recoit('installer', installe); recoit('maj', () => metAJour(true)); recoit('jouer', () => { if (!occupe) joue(); }); recoit('desinstaller', enleve);
recoit('auto', v => { ecris(D('options.json'), { auto: !!v }); envoie(); if (v) metAJour(); }); recoit('page', () => { if (infos.page) shell.openExternal(infos.page); });
recoit('dossier', async () => { const r = await dialog.showOpenDialog(menu, { title: 'Où installer le jeu ?', defaultPath: base(), properties: ['openDirectory', 'createDirectory'] }); if (!r.canceled && r.filePaths[0]) { ecris(D('choix.json'), { base: r.filePaths[0] }); envoie(); } });
app.whenReady().then(async () => {
  protocol.handle('jeu', sert);
  if (direct(process.argv)) { // raccourci du jeu : mise à jour rapide si elle est activée, puis on joue
    if (auto() && infos.adresse) await Promise.race([metAJour(), new Promise(f => setTimeout(f, 6000))]); joue();
  } else { ouvreMenu(); metAJour(); } pret = true;
});
