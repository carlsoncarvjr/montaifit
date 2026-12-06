// MontAI Fit: guarda uma cópia do app para abrir sem internet na academia.
// Rede primeiro (sempre pega a versão nova quando há sinal); sem sinal, usa a cópia guardada.
const CACHE = "montai-fit-20261205210417";
// A biblioteca do Firebase (vendor/) e a fonte Inter (fonts/) vêm junto com o site: já ficam guardadas na instalação.
const VENDOR = ["app", "auth", "firestore", "functions"].map(f => `./vendor/firebase-${f}-compat.js`);
const FONTES = [400, 500, 600, 700, 800].map(w => `./fonts/inter-latin-${w}-normal.woff2`);

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(["./", "./index.html", "./manifest.webmanifest", ...VENDOR, ...FONTES])).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("montai-fit-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (new URL(req.url).origin !== self.location.origin) return;   // tudo o que o app usa vem do próprio site
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match("./index.html")))
  );
});
