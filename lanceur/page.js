const $ = i => document.getElementById(i), L = window.launcher; let s;
function peins(e) {
  s = e; $('n').textContent = e.nom; $('v').textContent = `Version ${e.version}`; $('u').replaceChildren(...e.nouveautes.map(x => Object.assign(document.createElement('li'), { textContent: x })));
  $('p').textContent = e.installe ? 'Jouer' : 'Installer'; $('p').disabled = e.occupe; $('m').textContent = e.lanceur ? 'Nouveau launcher' : e.maj ? `Mettre à jour (${e.maj})` : 'Mettre à jour'; $('m').className = e.maj || e.lanceur ? 'or' : ''; $('m').disabled = e.occupe;
  $('a').checked = e.auto; $('t').textContent = e.texte; $('t').className = e.erreur ? 'err' : ''; $('j').firstChild.style.width = e.part * 100 + '%'; $('j').style.visibility = e.part ? '' : 'hidden';
  $('o').textContent = e.installe ? '' : `Dossier : ${e.dossier}`; $('c').textContent = e.installe ? 'Désinstaller' : 'Changer'; $('c').disabled = e.occupe;
}
$('p').onclick = () => L.fais(s.installe ? 'jouer' : 'installer'); $('m').onclick = () => L.fais(s.lanceur && !s.maj ? 'page' : 'maj'); $('a').onchange = () => L.fais('auto', $('a').checked); $('c').onclick = () => L.fais(s.installe ? 'desinstaller' : 'dossier');
L.ecoute(peins); L.fais('etat').then(peins);
