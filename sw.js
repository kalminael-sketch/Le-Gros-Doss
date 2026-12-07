const CACHE_NAME = 'legrosdoss-v2.14';

const CORE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './manifest.json',
  './assets/icon_app.png',
  './assets/logo_title.png',
  './assets/intro_bg.jpg',
  './assets/home_bg.jpg',
  './assets/desk_bg.jpg',
  './assets/map_career.jpg',
  './assets/career_brief_window.jpg',
  './assets/icon_player_map.png',
  './assets/icon_sound_on.png',
  './assets/icon_sound_off.png',
  './assets/icon_settings.png',
  './assets/icon_gerard_on.png',
  './assets/icon_gerard_off.png',
  './assets/icon_deck.png',
  './assets/icon_trash.png',
  './assets/dossier_ai_1.png',
  './assets/dossier_ai_2.png',
  './assets/dossier_ai_3.png',
  './assets/dossier_pl_1.png',
  './assets/dossier_pl_2.png',
  './assets/dossier_pl_3.png',
  './assets/card_frame_wood.png',
  './assets/card_frame_gold.png',
  './assets/arrow_up.png',
  './assets/arrow_down.png',
  './assets/vs_arcade.png',
  './assets/avosdossiers_arcade.png',
  './assets/commencez_arcade.png',
  './assets/victoire_arcade.png',
  './assets/defaite_arcade.png',
  './assets/theme_accueil.mp3',
  './assets/theme_jeu.mp3',
  './assets/theme_stagiaires.mp3'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        CORE_ASSETS.map((url) =>
          cache.add(url).catch(() => null)
        )
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // Navigation HTML : réseau d'abord avec repli immédiat sur index.html en cache hors-ligne
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', clone));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Assets locaux & Google Fonts : Cache-First + mise en cache dynamique de tous les sprites/décors visités
  if (url.origin === self.location.origin || url.hostname.includes('googleapis.com') || url.hostname.includes('gstatic.com')) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        }).catch(() => cached);
      })
    );
  }
});
