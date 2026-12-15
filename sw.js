/* 일루민 홈 화면 앱용 서비스 워커
   - 같은 사이트 파일만 다룸 (Firebase 로그인·데이터 요청은 건드리지 않음)
   - 항상 인터넷에서 최신 파일을 먼저 받고, 끊겼을 때만 마지막 저장본을 보여 줌 */
const CACHE = 'illumine-v1';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (/\.json$/i.test(u.pathname) && !/manifest/.test(u.pathname)) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok && res.type === 'basic') { const c = res.clone(); caches.open(CACHE).then(cc => cc.put(r, c)); }
    return res;
  }).catch(() => caches.match(r).then(m => m || (r.mode === 'navigate' ? caches.match('./index.html').then(x => x || caches.match('./')) : undefined))));
});
