// Phục vụ các gói bài tập đã giải nén trong bộ nhớ trình duyệt (chỉ các địa chỉ /run/...)
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), goc = new URL('run/', self.registration.scope.replace(/run\/$/, ''));
  if (u.origin !== goc.origin || !u.pathname.startsWith(goc.pathname)) return;
  e.respondWith((async () => {
    const goi = u.pathname.slice(goc.pathname.length).split('/')[0], c = await caches.open('goi-' + goi);
    let r = await c.match(u.origin + u.pathname);
    if (!r && u.pathname.endsWith('/')) r = await c.match(u.origin + u.pathname + 'index.html');
    if (!r) return new Response('Không có file này trong gói bài tập.', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    const g = /^bytes=(\d*)-(\d*)$/.exec(e.request.headers.get('range') || '');
    if (!g) return r;
    const b = await r.blob(), n = b.size;
    let a = g[1] === '' ? Math.max(0, n - +g[2]) : +g[1], z = g[1] === '' || g[2] === '' ? n - 1 : Math.min(+g[2], n - 1);
    if (a >= n) return new Response('', { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
    return new Response(b.slice(a, z + 1, b.type), { status: 206, headers: { 'Content-Type': b.type, 'Content-Range': `bytes ${a}-${z}/${n}`, 'Content-Length': String(z - a + 1), 'Accept-Ranges': 'bytes' } });
  })());
});
