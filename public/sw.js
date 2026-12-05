/*
 * Service worker de retiro.
 *
 * Aquí vivía el service worker de LukApp cuando la app se servía desde este
 * dominio (scope "/"). LukApp se mudó a lukapp.app, pero los navegadores que lo
 * instalaron lo conservan y siguen pidiendo /sw.js para actualizarlo. Este
 * archivo es esa actualización: borra las cachés de LukApp, se desregistra y
 * recarga las pestañas que controlaba para que carguen el portafolio sin él.
 *
 * No toca /app-sw.js (panel de la tablet, scope /app): es otro registro y sus
 * cachés no empiezan por «ecosistema-». Dejar este archivo publicado un buen
 * tiempo: si se borra, la URL devuelve el index.html y el worker viejo se queda.
 */

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    (async () => {
      const claves = await caches.keys();
      await Promise.all(claves.filter((c) => c.startsWith('ecosistema-')).map((c) => caches.delete(c)));
      await self.registration.unregister();
      const ventanas = await self.clients.matchAll({ type: 'window' });
      for (const ventana of ventanas) ventana.navigate(ventana.url);
    })(),
  );
});
