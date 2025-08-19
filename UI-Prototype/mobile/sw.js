// Service Worker for 健康档案 PWA

const CACHE_NAME = 'health-app-v1.0.0';
const STATIC_CACHE_NAME = 'health-app-static-v1.0.0';
const DYNAMIC_CACHE_NAME = 'health-app-dynamic-v1.0.0';

// 需要缓存的核心文件
const CORE_CACHE_FILES = [
    './',
    './index.html',
    './basic-info.html',
    './health-info.html', 
    './checkup-records.html',
    './health-plan.html',
    './offline.html',
    './css/mobile.css',
    './css/mobile-pages.css',
    './js/mobile-main.js',
    './js/basic-info.js',
    './js/health-info.js',
    './js/checkup-records.js',
    './js/health-plan.js',
    './js/pwa.js',
    './static/vendor/bootstrap/css/bootstrap.min.css',
    './static/vendor/bootstrap/js/bootstrap.bundle.min.js',
    './static/vendor/font-awesome/css/all.min.css',
    './static/css/fonts.css',
    './static/js/config.js',
    './static/js/utils.js',
    './static/js/sample-data.js',
    './favicon.svg'
];

// 需要网络优先的资源
const NETWORK_FIRST_URLS = [
    '/api/',
    '/mobile/api/'
];

// 需要缓存优先的资源
const CACHE_FIRST_URLS = [
    '/static/vendor/',
    '/mobile/images/',
    '/mobile/assets/'
];

// Service Worker安装事件
self.addEventListener('install', (event) => {
    console.log('Service Worker: 安装中...');
    
    event.waitUntil(
        caches.open(STATIC_CACHE_NAME)
            .then((cache) => {
                console.log('Service Worker: 缓存核心文件');
                return cache.addAll(CORE_CACHE_FILES);
            })
            .then(() => {
                console.log('Service Worker: 安装完成');
                // 强制激活新的service worker
                return self.skipWaiting();
            })
            .catch((error) => {
                console.error('Service Worker: 安装失败', error);
            })
    );
});

// Service Worker激活事件
self.addEventListener('activate', (event) => {
    console.log('Service Worker: 激活中...');
    
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    // 删除旧版本的缓存
                    if (cacheName !== STATIC_CACHE_NAME && 
                        cacheName !== DYNAMIC_CACHE_NAME && 
                        cacheName.startsWith('health-app-')) {
                        console.log('Service Worker: 删除旧缓存', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => {
            console.log('Service Worker: 激活完成');
            // 立即控制所有页面
            return self.clients.claim();
        })
    );
});

// 请求拦截事件
self.addEventListener('fetch', (event) => {
    const requestUrl = new URL(event.request.url);
    
    // 只处理同源请求
    if (requestUrl.origin !== location.origin) {
        return;
    }

    // 根据URL类型选择缓存策略
    if (isNetworkFirst(event.request.url)) {
        event.respondWith(networkFirst(event.request));
    } else if (isCacheFirst(event.request.url)) {
        event.respondWith(cacheFirst(event.request));
    } else {
        event.respondWith(staleWhileRevalidate(event.request));
    }
});

// 网络优先策略
function networkFirst(request) {
    return fetch(request)
        .then((response) => {
            // 如果网络请求成功，更新缓存
            if (response.status === 200) {
                const responseClone = response.clone();
                caches.open(DYNAMIC_CACHE_NAME)
                    .then((cache) => {
                        cache.put(request, responseClone);
                    });
            }
            return response;
        })
        .catch(() => {
            // 网络失败时从缓存中获取
            return caches.match(request)
                .then((response) => {
                    if (response) {
                        return response;
                    }
                    // 如果缓存中也没有，返回离线页面
                    if (request.destination === 'document') {
                        return caches.match('./offline.html');
                    }
                });
        });
}

// 缓存优先策略
function cacheFirst(request) {
    return caches.match(request)
        .then((response) => {
            if (response) {
                return response;
            }
            
            // 缓存中没有，从网络获取
            return fetch(request)
                .then((response) => {
                    if (response.status === 200) {
                        const responseClone = response.clone();
                        caches.open(STATIC_CACHE_NAME)
                            .then((cache) => {
                                cache.put(request, responseClone);
                            });
                    }
                    return response;
                });
        });
}

// 陈旧时重新验证策略
function staleWhileRevalidate(request) {
    return caches.match(request)
        .then((cachedResponse) => {
            // 异步更新缓存
            const fetchPromise = fetch(request)
                .then((response) => {
                    if (response.status === 200) {
                        const responseClone = response.clone();
                        caches.open(DYNAMIC_CACHE_NAME)
                            .then((cache) => {
                                cache.put(request, responseClone);
                            });
                    }
                    return response;
                });

            // 如果有缓存就返回缓存，否则等待网络请求
            return cachedResponse || fetchPromise;
        });
}

// 判断是否使用网络优先策略
function isNetworkFirst(url) {
    return NETWORK_FIRST_URLS.some(pattern => url.includes(pattern));
}

// 判断是否使用缓存优先策略
function isCacheFirst(url) {
    return CACHE_FIRST_URLS.some(pattern => url.includes(pattern));
}

// 监听消息事件
self.addEventListener('message', (event) => {
    if (event.data && event.data.action === 'skipWaiting') {
        self.skipWaiting();
    }
});

// 后台同步事件
self.addEventListener('sync', (event) => {
    if (event.tag === 'background-sync') {
        event.waitUntil(doBackgroundSync());
    }
});

// 执行后台同步
function doBackgroundSync() {
    return new Promise((resolve, reject) => {
        // 这里可以实现后台数据同步逻辑
        console.log('Service Worker: 执行后台同步');
        
        // 模拟同步操作
        setTimeout(() => {
            console.log('Service Worker: 后台同步完成');
            resolve();
        }, 1000);
    });
}

// 推送通知事件
self.addEventListener('push', (event) => {
    if (!event.data) {
        return;
    }

    const data = event.data.json();
    const options = {
        body: data.body,
        icon: './favicon.svg',
        badge: '../favicon.svg',
        vibrate: [200, 100, 200],
        data: data.data || {},
        actions: [
            {
                action: 'open',
                title: '查看详情',
                icon: './favicon.svg'
            },
            {
                action: 'close',
                title: '关闭',
                icon: './favicon.svg'
            }
        ]
    };

    event.waitUntil(
        self.registration.showNotification(data.title, options)
    );
});

// 通知点击事件
self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    if (event.action === 'open') {
        // 打开应用
        event.waitUntil(
            clients.matchAll().then((clientList) => {
                // 如果应用已打开，聚焦到该窗口
                for (const client of clientList) {
                    if (client.url.includes('/mobile/') && 'focus' in client) {
                        return client.focus();
                    }
                }
                
                // 如果应用未打开，打开新窗口
                if (clients.openWindow) {
                    return clients.openWindow('./');
                }
            })
        );
    }
});

// 缓存管理：定期清理旧缓存
function cleanupOldCaches() {
    const MAX_CACHE_SIZE = 50; // 最大缓存条目数
    const MAX_CACHE_AGE = 7 * 24 * 60 * 60 * 1000; // 7天

    return caches.open(DYNAMIC_CACHE_NAME)
        .then((cache) => {
            return cache.keys().then((requests) => {
                if (requests.length > MAX_CACHE_SIZE) {
                    // 删除最旧的缓存条目
                    const oldestRequests = requests.slice(0, requests.length - MAX_CACHE_SIZE);
                    return Promise.all(
                        oldestRequests.map(request => cache.delete(request))
                    );
                }
            });
        });
}

// 定期执行缓存清理
setInterval(cleanupOldCaches, 60 * 60 * 1000); // 每小时执行一次

// 获取缓存大小
function getCacheSize() {
    return caches.keys().then((cacheNames) => {
        return Promise.all(
            cacheNames.map((cacheName) => {
                return caches.open(cacheName).then((cache) => {
                    return cache.keys().then((requests) => {
                        return {
                            name: cacheName,
                            size: requests.length
                        };
                    });
                });
            })
        );
    });
}

// 预缓存字体文件
function precacheFonts() {
    const fontUrls = [
        '/static/vendor/font-awesome/webfonts/fa-solid-900.woff2',
        '/static/vendor/font-awesome/webfonts/fa-regular-400.woff2',
        '/static/vendor/font-awesome/webfonts/fa-brands-400.woff2'
    ];

    return caches.open(STATIC_CACHE_NAME)
        .then((cache) => {
            return cache.addAll(fontUrls);
        })
        .catch((error) => {
            console.log('字体预缓存失败:', error);
        });
}

// 在安装时预缓存字体
self.addEventListener('install', (event) => {
    event.waitUntil(
        Promise.all([
            // 原有的缓存逻辑
            caches.open(STATIC_CACHE_NAME).then(cache => cache.addAll(CORE_CACHE_FILES)),
            // 预缓存字体
            precacheFonts()
        ])
    );
});
