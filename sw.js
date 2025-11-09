/*
 * Service Worker for BetaMissing Link
 * Provides offline functionality and caching
 */

const CACHE_NAME = 'betamissing-link-v1';
const STATIC_CACHE_NAME = 'betamissing-static-v1';
const DYNAMIC_CACHE_NAME = 'betamissing-dynamic-v1';

// Resources to cache on install
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/styles.css',
    '/script.js',
    '/manifest.json',
    '/assets/logo.jpg',
    '/assets/shop-building.jpg',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css',
    'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Playfair+Display:wght@400;500;600;700&display=swap',
    'https://cdnjs.cloudflare.com/ajax/libs/aos/2.3.4/aos.js'
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
    console.log('Service Worker installing...');
    
    event.waitUntil(
        caches.open(STATIC_CACHE_NAME)
            .then((cache) => {
                console.log('Caching static assets...');
                return cache.addAll(STATIC_ASSETS);
            })
            .catch((error) => {
                console.error('Error caching static assets:', error);
            })
    );
    
    // Force the waiting service worker to become the active service worker
    self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    console.log('Service Worker activating...');
    
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== STATIC_CACHE_NAME && cacheName !== DYNAMIC_CACHE_NAME) {
                        console.log('Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    
    // Take control of all pages immediately
    self.clients.claim();
});

// Fetch event - serve from cache with network fallback
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);
    
    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }
    
    // Handle different types of requests
    if (request.destination === 'document') {
        // HTML pages - cache first, then network
        event.respondWith(handleDocumentRequest(request));
    } else if (request.destination === 'image') {
        // Images - cache first
        event.respondWith(handleImageRequest(request));
    } else if (request.destination === 'script' || request.destination === 'style') {
        // JS/CSS - stale while revalidate
        event.respondWith(handleAssetRequest(request));
    } else {
        // Other requests - network first
        event.respondWith(handleOtherRequest(request));
    }
});

// Handle HTML document requests
async function handleDocumentRequest(request) {
    try {
        // Try network first for fresh content
        const networkResponse = await fetch(request);
        
        // Cache the response
        const cache = await caches.open(DYNAMIC_CACHE_NAME);
        cache.put(request, networkResponse.clone());
        
        return networkResponse;
    } catch (error) {
        // Fallback to cache
        const cachedResponse = await caches.match(request);
        return cachedResponse || await caches.match('/index.html');
    }
}

// Handle image requests
async function handleImageRequest(request) {
    try {
        // Try cache first
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // Fetch from network
        const networkResponse = await fetch(request);
        
        // Cache the image
        const cache = await caches.open(DYNAMIC_CACHE_NAME);
        cache.put(request, networkResponse.clone());
        
        return networkResponse;
    } catch (error) {
        // Return a placeholder or nothing
        return new Response('Image not available', { status: 404 });
    }
}

// Handle JS/CSS asset requests (stale while revalidate)
async function handleAssetRequest(request) {
    const cache = await caches.open(STATIC_CACHE_NAME);
    const cachedResponse = await cache.match(request);
    
    // Start network request immediately
    const networkPromise = fetch(request).then((response) => {
        // Update cache with new version
        cache.put(request, response.clone());
        return response;
    }).catch(() => null);
    
    // Return cached version immediately, update in background
    return cachedResponse || await networkPromise;
}

// Handle other requests
async function handleOtherRequest(request) {
    try {
        // Network first
        const networkResponse = await fetch(request);
        
        // Cache successful responses
        if (networkResponse.ok) {
            const cache = await caches.open(DYNAMIC_CACHE_NAME);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        // Fallback to cache
        return await caches.match(request);
    }
}

// Background sync for form submissions
self.addEventListener('sync', (event) => {
    if (event.tag === 'contact-form-sync') {
        event.waitUntil(syncContactForm());
    }
});

// Handle contact form sync
async function syncContactForm() {
    try {
        // Get pending form submissions from IndexedDB
        const submissions = await getPendingSubmissions();
        
        for (const submission of submissions) {
            try {
                await fetch('/api/contact', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(submission.data)
                });
                
                // Remove from pending queue
                await removeSubmission(submission.id);
            } catch (error) {
                console.error('Failed to sync submission:', error);
            }
        }
    } catch (error) {
        console.error('Background sync failed:', error);
    }
}

// Helper functions for IndexedDB operations
async function getPendingSubmissions() {
    // This would interact with IndexedDB to get pending submissions
    // Implementation depends on your data storage strategy
    return [];
}

async function removeSubmission(id) {
    // Remove submission from IndexedDB
    console.log('Removing submission:', id);
}

// Push notification handling
self.addEventListener('push', (event) => {
    console.log('Push event received');
    
    const options = {
        body: event.data ? event.data.text() : 'New notification from BetaMissing Link',
        icon: '/assets/logo.jpg',
        badge: '/assets/logo.jpg',
        vibrate: [200, 100, 200],
        actions: [
            {
                action: 'view',
                title: 'View',
                icon: '/assets/logo.jpg'
            },
            {
                action: 'dismiss',
                title: 'Dismiss'
            }
        ],
        tag: 'betamissing-notification',
        requireInteraction: true
    };
    
    event.waitUntil(
        self.registration.showNotification('BetaMissing Link', options)
    );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    
    if (event.action === 'view') {
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});

// Message handling for client communication
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
    
    if (event.data && event.data.type === 'GET_CACHE_SIZE') {
        getCacheSize().then(size => {
            event.ports[0].postMessage({ size });
        });
    }
});

// Get total cache size
async function getCacheSize() {
    const cacheNames = await caches.keys();
    let totalSize = 0;
    
    for (const cacheName of cacheNames) {
        const cache = await caches.open(cacheName);
        const keys = await cache.keys();
        
        for (const request of keys) {
            const response = await cache.match(request);
            if (response) {
                const blob = await response.blob();
                totalSize += blob.size;
            }
        }
    }
    
    return totalSize;
}
