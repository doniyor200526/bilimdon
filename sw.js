// Bilimdon: ilovani internetsiz ishlatish uchun fayllarni telefonda saqlaydi.
// Yangi versiya chiqarganda VERSIYA raqamini oshiring.
const VERSIYA = "bilimdon-v12";
const FAYLLAR = ["./", "./index.html", "./karta.js", "./manifest.json",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-192.png", "./icons/maskable-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSIYA).then(c => c.addAll(FAYLLAR)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(x => x !== VERSIYA).map(x => caches.delete(x))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  // Sahifaning o'zi: avval internetdan (yangi versiya uchun), bo'lmasa saqlangani
  // Karta ma'lumoti: avval internetdan (yangilansa darhol ko'rinadi), bo'lmasa saqlangani
  if (url.origin === location.origin && url.pathname.endsWith("/karta.js")) {
    e.respondWith(fetch(e.request).then(r => {
      const nusxa = r.clone(); caches.open(VERSIYA).then(c => c.put(e.request, nusxa)); return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true })));
    return;
  }
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).then(r => {
      const nusxa = r.clone(); caches.open(VERSIYA).then(c => c.put("./index.html", nusxa)); return r;
    }).catch(() => caches.match("./index.html")));
    return;
  }
  // Ikonkalar va Google shriftlari: avval saqlangani, bo'lmasa internetdan olib saqlaymiz
  if (url.origin === location.origin || url.host.endsWith("fonts.googleapis.com") || url.host.endsWith("fonts.gstatic.com")) {
    e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(r => {
      if (r.ok || r.type === "opaque") { const nusxa = r.clone(); caches.open(VERSIYA).then(c => c.put(e.request, nusxa)); }
      return r;
    })));
  }
});
