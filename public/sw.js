const CACHE_NAME = 'leadaxis-shell-v1'

self.addEventListener('install', event => {
  self.skipWaiting()
  event.waitUntil(caches.open(CACHE_NAME))
})

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim())
})

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin || request.url.includes('/api/')) return
  event.respondWith(fetch(request).catch(() => caches.match(request).then(response => response || new Response('LeadAxis is unavailable offline.', { status: 503, headers: { 'Content-Type': 'text/plain' } }))))
})
