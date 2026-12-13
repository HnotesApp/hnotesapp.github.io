const CACHE = 'hn-shell-v5';
const SHELL = new URL('./', self.location.href).href;
const openDb = () => new Promise(res => {
  try {
    const r = indexedDB.open('hn-shell');
    r.onupgradeneeded = () => { r.transaction.abort(); };
    r.onerror = () => res(null);
    r.onblocked = () => res(null);
    r.onsuccess = () => res(r.result);
  } catch (e) { res(null); }
});
const cfgGet = key => new Promise(async res => {
  const db = await openDb();
  if (!db) { res(null); return; }
  try {
    if (!db.objectStoreNames.contains('cfg')) { db.close(); res(null); return; }
    const q = db.transaction('cfg').objectStore('cfg').get(key);
    q.onsuccess = () => { db.close(); res(q.result || null); };
    q.onerror = () => { db.close(); res(null); };
  } catch (e) { try { db.close(); } catch (x) {} res(null); }
});
const cfgPut = (key, val) => new Promise(async res => {
  const db = await openDb();
  if (!db) { res(false); return; }
  try {
    if (!db.objectStoreNames.contains('cfg')) { db.close(); res(false); return; }
    const t = db.transaction('cfg', 'readwrite');
    t.objectStore('cfg').put(val, key);
    t.oncomplete = () => { db.close(); res(true); };
    t.onerror = t.onabort = () => { db.close(); res(false); };
  } catch (e) { try { db.close(); } catch (x) {} res(false); }
});
const readCfg = () => cfgGet('main');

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

// ---- study reminders as notifications (Android Chrome, installed app, periodic background sync).
// Same rules as the in-app reminder card in dash.js: quiet hours, daily goal, 1 per day, 5 per week, 6h apart.
const DAYMS = 86400000, HOURMS = 3600000, GOAL = 15, QUIET_HOURS = 8;
const dayKeyOf = ts => {
  const d = new Date(ts - 4 * HOURMS);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
const circ = (a, b) => Math.min((a - b + 24) % 24, (b - a + 24) % 24);
const usualHour = (ev, now) => {
  const recent = ev.filter(t => now - t < 30 * DAYMS);
  if (recent.length < 4) return null;
  const hist = new Array(24).fill(0);
  recent.forEach(t => { hist[new Date(t).getHours()]++; });
  let best = -1, top = 0;
  for (let x = 0; x < 24; x++) {
    const v = hist[(x + 23) % 24] + 2 * hist[x] + hist[(x + 1) % 24];
    if (v > top) { top = v; best = x; }
  }
  return top >= 4 ? best : null;
};
const REM_TEXT = {
  ar: { habit: 'هذا وقت مذاكرتك المعتاد! خطوة صغيرة تكفي.', lapsed: 'اشتقنا لك! دقائق قليلة اليوم تحفظ ما تعلمته.' },
  en: { habit: 'This is your usual study time! One small step is enough.', lapsed: 'We miss you! A few minutes today keep what you learned.' }
};
const remindOnce = async () => {
  const rem = await cfgGet('rem');
  if (!rem || rem.on !== true || !Array.isArray(rem.ev)) return;
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  const now = Date.now(), hr = new Date(now).getHours(), bed = Number.isFinite(rem.bed) ? rem.bed : 23;
  if ((Number(rem.pause) || 0) > now) return;
  if (((hr - bed + 24) % 24) < QUIET_HOURS) return;
  const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  if (wins.some(w => w.visibilityState === 'visible')) return;
  const days = await cfgGet('days'), today = dayKeyOf(now);
  if (days && days.c && (Number(days.c[today]) || 0) >= GOAL) return;
  const sw = await cfgGet('remsw'), mine = sw && Array.isArray(sw.shown) ? sw.shown : [];
  const shown = (Array.isArray(rem.shown) ? rem.shown : []).concat(mine).filter(Number.isFinite).sort((a, b) => a - b);
  if (shown.filter(t => dayKeyOf(t) === today).length >= 1) return;
  if (shown.filter(t => now - t < 7 * DAYMS).length >= 5) return;
  if (shown.length && now - shown[shown.length - 1] < 6 * HOURMS) return;
  let why = null;
  const u = usualHour(rem.ev, now);
  if (u !== null) { if (circ(hr, u) <= 2) why = 'habit'; }
  else {
    const last = rem.ev.length ? rem.ev[rem.ev.length - 1] : 0;
    if (now - last > DAYMS && hr >= 9 && ((bed - hr + 24) % 24) > 3) why = 'lapsed';
  }
  if (!why) return;
  const lang = rem.lang === 'en' ? 'en' : 'ar', p = new URL('icons/gold-192.png', SHELL).href;
  await self.registration.showNotification('HNotes', { body: REM_TEXT[lang][why], tag: 'hn-remind', icon: p, badge: p, lang, dir: lang === 'ar' ? 'rtl' : 'ltr', data: { url: SHELL } });
  await cfgPut('remsw', { shown: mine.concat(now).filter(t => now - t < 14 * DAYMS) });
};

self.addEventListener('periodicsync', e => {
  if (e.tag === 'hn-remind') e.waitUntil(remindOnce().catch(() => {}));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || SHELL;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of wins) { if ('focus' in w) { try { return await w.focus(); } catch (x) {} } }
    if (self.clients.openWindow) return self.clients.openWindow(url);
  })());
});
