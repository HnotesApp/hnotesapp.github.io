const CACHE = 'hn-shell-v3';
const SHELL = new URL('./', self.location.href).href;
const readCfg = () => new Promise(res => {
  try {
    const r = indexedDB.open('hn-shell');
    r.onupgradeneeded = () => { r.transaction.abort(); };
    r.onerror = () => res(null);
    r.onsuccess = () => {
      const db = r.result;
      try {
        if (!db.objectStoreNames.contains('cfg')) { db.close(); res(null); return; }
        const q = db.transaction('cfg').objectStore('cfg').get('main');
        q.onsuccess = () => { db.close(); res(q.result || null); };
        q.onerror = () => { db.close(); res(null); };
      } catch (e) { db.close(); res(null); }
    };
  } catch (e) { res(null); }
});

const dynamicManifest = async () => {
  const cfg = await readCfg();
  if (!cfg || !cfg.pal || typeof cfg.pal.id !== 'string' || !/^[a-z]{3,12}$/.test(cfg.pal.id)) return null;
  const name = typeof cfg.label === 'string' && cfg.label ? cfg.label : 'HNotes', p = cfg.pal.id;
  return {
    id: './',
    name,
    short_name: name,
    start_url: './',
    scope: './',
    display: 'standalone',
    background_color: '#065A7E',
    theme_color: '#065A7E',
    lang: 'ar',
    dir: 'rtl',
    icons: [
      { src: 'icons/' + p + '-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: 'icons/' + p + '-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: 'icons/' + p + '-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
    ],
    related_applications: [{ platform: 'webapp', url: 'manifest.webmanifest' }]
  };
};

const ASSETS = ['calc.js', 'dash.js', 'engine.html', 'manifest.webmanifest', 'icons/gold-192.png', 'icons/gold-512.png', 'icons/gold-maskable.png', 'icons/gold-apple.png'];

const asPage = async res => new Response(await res.clone().blob(), { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } });

const refreshShell = async () => {
  const res = await fetch(SHELL, { cache: 'no-cache' });
  if (res && res.ok && !res.redirected) {
    const c = await caches.open(CACHE);
    await c.put(SHELL, await asPage(res));
  }
};

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(ASSETS.map(async a => {
      const res = await fetch(a, { cache: 'reload' });
      if (!res.ok) throw new Error(a);
      await c.put(a, res);
    }));
    await refreshShell();
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/ping.txt')) return;

  if (req.mode === 'navigate') {
    e.waitUntil(refreshShell().catch(() => {}));
    e.respondWith((async () => {
      const hit = await caches.match(SHELL);
      if (hit) return hit;
      try { return await fetch(req); } catch (x) { return new Response('offline', { status: 503 }); }
    })());
    return;
  }

  if (url.pathname.endsWith('/manifest.webmanifest')) {
    e.respondWith((async () => {
      const m = await dynamicManifest();
      if (m) return new Response(JSON.stringify(m), { headers: { 'Content-Type': 'application/manifest+json', 'Cache-Control': 'no-store' } });
      const c = await caches.open(CACHE);
      const hit = await c.match(new Request(new URL('manifest.webmanifest', SHELL).href));
      if (hit) return hit;
      try { return await fetch(req); } catch (x) { return new Response('{}', { status: 504 }); }
    })());
    return;
  }

  if (url.pathname.endsWith('/engine.html')) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const fresh = req.cache === 'no-cache' || req.cache === 'reload';
      if (!fresh) {
        const hit = await c.match(req);
        if (hit) return hit;
      }
      try {
        const res = await fetch(req);
        if (res && res.ok && !res.redirected) await c.put(req, res.clone());
        return res;
      } catch (x) {
        const hit = await c.match(req);
        return hit || new Response('', { status: 504 });
      }
    })());
    return;
  }

  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(req);
    const net = fetch(req, { cache: 'no-cache' }).then(res => {
      if (res && res.ok && !res.redirected) c.put(req, res.clone());
      return res;
    }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    const res = await net;
    return res || new Response('', { status: 504 });
  })());
});
