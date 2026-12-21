/* Clube do Livro — service worker: abre sem internet e deixa o app instalável.
   Arquivos do site: busca na rede primeiro (sempre a versão nova) e cai para a cópia guardada.
   Fontes e o livro embutido: cópia guardada primeiro. Supabase (login e dados): nunca guarda. */
const VERSION = 'cdl-v1';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'epub.js', 'formats.js', 'cloud.js', 'config.js', 'manifest.webmanifest',
  'vendor/jszip.min.js', 'vendor/supabase.js', 'img/logo.png', 'img/reader.png', 'img/capa-dom.jpg', 'img/icon-192.png',
  'img/bm-book.webp', 'img/bm-1.webp', 'img/bm-2.webp', 'img/bm-3.webp', 'img/bm-4.webp', 'img/bm-5.webp', 'img/bm-6.webp',
  'img/m1.jpg', 'img/m2.jpg', 'img/m3.jpg', 'img/m4.jpg', 'img/m5.jpg', 'img/m6.jpg', 'img/m7.jpg', 'img/m8.jpg', 'img/papai-noel-v2.webp', 'img/champanhe-2027.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => { })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const put = (req, res) => { if (res && res.ok && (res.type === 'basic' || res.type === 'cors')) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return res; };
const timeout = (ms, p) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('tempo')), ms))]);

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (/supabase\.(co|in)$/.test(url.hostname) || url.pathname.includes('/auth/v1/') || url.pathname.includes('/rest/v1/') || url.pathname.includes('/storage/v1/')) return;
  const sameOrigin = url.origin === self.location.origin;
  const fixed = /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname) || url.hostname === 'cdnjs.cloudflare.com' || (sameOrigin && /\/books\/.+\.json$/.test(url.pathname));
  if (fixed) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => put(req, res))));
    return;
  }
  if (!sameOrigin) return;
  if (req.mode === 'navigate') {
    e.respondWith(timeout(4000, fetch(req)).then(res => put(new Request('index.html'), res)).catch(() => caches.match('index.html').then(r => r || caches.match('./'))));
    return;
  }
  e.respondWith(timeout(4000, fetch(req)).then(res => put(req, res)).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || Response.error())));
});
