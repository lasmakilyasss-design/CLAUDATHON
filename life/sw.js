/* Travailleur hors ligne. Au build, le nom du cache et la liste des fichiers sont écrits par vite.config.ts.
   Tout le jeu est mis en réserve à la première visite ; ensuite il s'ouvre sans réseau.
   Les cours de bourse en ligne viennent d'autres domaines : ils ne passent jamais par ce cache. */
const CACHE = "life-582f840de088", FILES = ["./","assets/gabarito-latin-wght-normal-CvFBG7FT.woff2","assets/hanken-grotesk-latin-wght-normal-BBq6WAQ2.woff2","assets/index-B0xyu8t4.js","assets/mr-dafoe-latin-400-normal-Br1bcRWa.woff2","assets/righteous-latin-400-normal-DLymebP-.woff2","assets/style-BajU-JgG.css","icon-180.png","icon-192.png","icon-512.png","icon-maskable.png","icon.svg","index.html","manifest.webmanifest"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(async c => {
  await c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
  /* l'hébergeur peut servir un instant l'ancienne page avec les nouveaux fichiers : on garde alors l'ancienne réserve et on réessaiera */
  const t = await (await c.match('./')).text(); if (!FILES.some(f => f.startsWith('assets/') && f.endsWith('.js') && t.includes(f))) { await caches.delete(CACHE); throw new Error('version incomplète'); }
})));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('life-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'maj') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(r, { ignoreSearch: true }) ?? (r.mode === 'navigate' ? await c.match('./') : undefined);
    return hit ?? fetch(r);
  }));
});
