const CACHE_NAME = 'keirin-kai-x-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  // アイコンファイルがある場合はここに追加
  // './icon-192.png',
  // './icon-512.png'
];

// インストール時: キャッシュの作成
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
});

// 有効化時: 古いキャッシュの削除
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(
        keyList.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
});

// フェッチ時: ネットワーク優先、失敗したらキャッシュ (Network First)
self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // 正常なレスポンスならキャッシュを更新して返す
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }
        const responseToCache = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });
        return response;
      })
      .catch(() => {
        // オフラインならキャッシュを返す
        return caches.match(event.request);
      })
  );
});
