// Nome da versão do cache — mude o número quando quiser forçar limpeza de cache antigo
const CACHE_NAME = 'zangao-trick-v3';

// Arquivos principais do painel Zangão Trick
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './manifest.json'
];

// Instalação: pré-cacheia os arquivos base e ativa sem esperar
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(ASSETS_TO_CACHE))
            .catch(() => {})
    );
    self.skipWaiting();
});

// Ativação: remove caches antigos e assume o controle das abas/PWA aberto
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(
                keys.map((key) => (key !== CACHE_NAME ? caches.delete(key) : null))
            ))
            .then(() => self.clients.claim())
    );
});

// Permite que o painel dispare atualização imediata
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

// Estratégia Network-First: busca sempre a versão nova online e atualiza o cache
self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;

    event.respondWith(
        fetch(event.request)
            .then((networkResponse) => {
                if (networkResponse && networkResponse.status === 200) {
                    const responseClone = networkResponse.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, responseClone);
                    });
                }
                return networkResponse;
            })
            .catch(() => caches.match(event.request))
    );
});
