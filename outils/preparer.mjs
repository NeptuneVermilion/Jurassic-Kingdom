// Lit reglages.json, prépare le jeu, le paquet de mise à jour et la configuration du launcher.
import { cpSync, readFileSync, writeFileSync, rmSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib'; import { createHash } from 'node:crypto';
const r = JSON.parse(readFileSync('reglages.json', 'utf8')), h = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
if (!/^\d+\.\d+\.\d+$/.test(r.version)) throw Error('Version invalide dans reglages.json : écris par exemple 1.0.1');
const depot = process.env.GITHUB_REPOSITORY || ''; if (depot && !/^[\w.-]+\/[\w.-]+$/.test(depot)) throw Error('Nom de projet GitHub invalide');
for (const d of ['www', 'publication']) rmSync(d, { recursive: true, force: true }); cpSync('jeu', 'www', { recursive: true }); mkdirSync('publication');
writeFileSync('www/index.html', readFileSync('jeu/index.html', 'utf8').replaceAll('{{NOM}}', () => h(r.nom)).replaceAll('{{TITRE}}', () => r.nom.split(' ').map(h).join('<br>')));
const F = {}, lis = d => { for (const n of readdirSync(d).sort()) { const c = d + '/' + n; if (statSync(c).isDirectory()) lis(c); else F[c.slice(4)] = readFileSync(c).toString('base64'); } }; lis('www');
const paquet = gzipSync(JSON.stringify({ version: r.version, fichiers: F }), { level: 9 }); writeFileSync('publication/jeu.paquet', paquet);
writeFileSync('publication/version.json', JSON.stringify({ version: r.version, lanceur: 1, taille: paquet.length, sha256: createHash('sha256').update(paquet).digest('hex'), nouveautes: r.nouveautes }, null, 2));
writeFileSync('lanceur/infos.json', JSON.stringify({ nom: r.nom, version: r.version, nouveautes: r.nouveautes, adresse: depot && `https://github.com/${depot}/releases/latest/download/`, page: depot && `https://github.com/${depot}/releases/latest` }));
writeFileSync('electron-builder.json', JSON.stringify({ appId: 'com.thomboy1911.parcdinos.launcher', productName: 'Jurassic Kingdom Launcher', extraMetadata: { version: r.version }, copyright: `© ${new Date().getFullYear()} ${r.auteur}`, directories: { output: 'sortie' }, files: ['www/**', 'lanceur/**', 'package.json', '!node_modules/**'], electronLanguages: ['fr'], win: { icon: 'lanceur/icone.ico' }, portable: { artifactName: 'Jurassic-Kingdom-Launcher.exe' } }, null, 2));
console.log(`Prêt : ${r.nom} ${r.version}, paquet de ${Math.round(paquet.length / 1024)} Ko, mises à jour : ${depot || 'pas encore reliées'}`);
