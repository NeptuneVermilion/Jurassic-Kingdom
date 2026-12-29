const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('launcher', { fais: (n, v) => ['etat', 'installer', 'maj', 'jouer', 'desinstaller', 'auto', 'page', 'dossier'].includes(n) ? ipcRenderer.invoke(n, v) : undefined, ecoute: f => ipcRenderer.on('etat', (e, s) => f(s)) });
