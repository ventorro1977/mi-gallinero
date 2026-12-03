// Guarda la app en el móvil para que abra rápido y con poca cobertura.
const CACHE = "gallinero-v4";
const SHELL = ["./", "index.html", "config.js?v=6", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "fb/firebase-app-compat.js", "fb/firebase-auth-compat.js", "fb/firebase-firestore-compat.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  const propio = u.origin === self.location.origin;
  const libreria = u.hostname === "www.gstatic.com" || u.hostname.endsWith("fonts.googleapis.com") || u.hostname.endsWith("fonts.gstatic.com");
  if (!propio && !libreria) return; // los datos de Firebase van por su cuenta
  // Primero la red (para recibir mejoras), y si no hay, lo guardado
  e.respondWith(fetch(e.request,{cache:"no-store"}).then(r => { if (r.ok || r.type === "opaque") { const c = r.clone(); caches.open(CACHE).then(ca => ca.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});
