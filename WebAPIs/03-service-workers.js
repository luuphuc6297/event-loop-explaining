/*
⚙️ SERVICE WORKERS COMPREHENSIVE GUIDE
======================================

Deep dive về Service Workers: registration, lifecycle, caching strategies,
background sync, push notifications và offline-first applications.
*/

console.log('⚙️ SERVICE WORKERS COMPREHENSIVE GUIDE');
console.log('======================================');

// ========== 1. SERVICE WORKER BASICS ==========

function demonstrateServiceWorkerBasics() {
  console.log('\n🔧 SERVICE WORKER BASICS:');
  
  // ========== Registration & Support Check ==========
  console.log('  📝 Registration & Support Check:');
  
  class ServiceWorkerManager {
    constructor() {
      this.isSupported = 'serviceWorker' in navigator;
      this.registration = null;
    }
    
    // Check support
    checkSupport() {
      if (!this.isSupported) {
        console.log('     ❌ Service Workers not supported');
        return false;
      }
      console.log('     ✅ Service Workers supported');
      return true;
    }
    
    // Register service worker
    async register(scriptPath = '/sw.js', options = {}) {
      if (!this.checkSupport()) return null;
      
      try {
        const registration = await navigator.serviceWorker.register(scriptPath, {
          scope: options.scope || '/',
          type: options.type || 'classic',
          updateViaCache: options.updateViaCache || 'imports'
        });
        
        this.registration = registration;
        console.log('     ✅ Service Worker registered:', registration.scope);
        
        // Listen for updates
        this.setupUpdateListeners(registration);
        
        return registration;
        
      } catch (error) {
        console.error('     ❌ Service Worker registration failed:', error);
        return null;
      }
    }
    
    // Setup update listeners
    setupUpdateListeners(registration) {
      // Listen for new service worker installing
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        console.log('     🔄 New Service Worker found');
        
        newWorker.addEventListener('statechange', () => {
          console.log(`     📊 Service Worker state: ${newWorker.state}`);
          
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            console.log('     🆕 New Service Worker available');
            this.notifyUserOfUpdate();
          }
        });
      });
      
      // Listen for service worker taking control
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        console.log('     🎛️ Service Worker controller changed');
        window.location.reload();
      });
    }
    
    // Notify user of available update
    notifyUserOfUpdate() {
      if (confirm('New version available! Update now?')) {
        this.skipWaiting();
      }
    }
    
    // Skip waiting and activate new service worker
    async skipWaiting() {
      if (this.registration && this.registration.waiting) {
        this.registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      }
    }
    
    // Unregister service worker
    async unregister() {
      if (!this.registration) return false;
      
      try {
        const success = await this.registration.unregister();
        console.log('     🗑️ Service Worker unregistered:', success);
        return success;
      } catch (error) {
        console.error('     ❌ Service Worker unregistration failed:', error);
        return false;
      }
    }
    
    // Get registration state
    getRegistrationState() {
      if (!this.registration) return null;
      
      return {
        scope: this.registration.scope,
        installing: !!this.registration.installing,
        waiting: !!this.registration.waiting,
        active: !!this.registration.active,
        updateViaCache: this.registration.updateViaCache
      };
    }
  }
  
  // ========== Service Worker Communication ==========
  console.log('\n  📡 Service Worker Communication:');
  
  class ServiceWorkerMessenger {
    constructor(registration) {
      this.registration = registration;
      this.setupMessageListener();
    }
    
    setupMessageListener() {
      navigator.serviceWorker.addEventListener('message', (event) => {
        console.log('     📨 Message from Service Worker:', event.data);
        this.handleMessage(event.data);
      });
    }
    
    handleMessage(data) {
      switch (data.type) {
        case 'CACHE_UPDATED':
          console.log('     💾 Cache updated:', data.cacheName);
          break;
        case 'BACKGROUND_SYNC':
          console.log('     🔄 Background sync completed:', data.tag);
          break;
        case 'PUSH_RECEIVED':
          console.log('     📬 Push notification received:', data.payload);
          break;
        default:
          console.log('     ❓ Unknown message type:', data.type);
      }
    }
    
    // Send message to service worker
    async sendMessage(message) {
      if (!this.registration || !this.registration.active) {
        console.log('     ❌ No active service worker');
        return;
      }
      
      this.registration.active.postMessage(message);
      console.log('     📤 Message sent to Service Worker:', message);
    }
    
    // Request cache status
    async getCacheStatus() {
      await this.sendMessage({ type: 'GET_CACHE_STATUS' });
    }
    
    // Clear specific cache
    async clearCache(cacheName) {
      await this.sendMessage({ type: 'CLEAR_CACHE', cacheName });
    }
  }
  
  console.log('     📝 Registration: Install and manage service worker');
  console.log('     🔄 Lifecycle: Handle install, activate, update states');
  console.log('     📡 Communication: Message passing between main and worker');
  console.log('     🎛️ Control: Skip waiting, unregister, state monitoring');
}

demonstrateServiceWorkerBasics();

// ========== 2. CACHING STRATEGIES ==========

function demonstrateCachingStrategies() {
  console.log('\n💾 CACHING STRATEGIES:');
  
  // ========== Cache API Helper ==========
  console.log('  🗃️ Cache API Helper:');
  
  class CacheManager {
    constructor(cacheName = 'app-cache-v1') {
      this.cacheName = cacheName;
    }
    
    // Open cache
    async openCache() {
      return await caches.open(this.cacheName);
    }
    
    // Add resources to cache
    async addResources(urls) {
      const cache = await this.openCache();
      await cache.addAll(urls);
      console.log(`     ✅ Added ${urls.length} resources to cache`);
    }
    
    // Cache response
    async cacheResponse(request, response) {
      const cache = await this.openCache();
      await cache.put(request, response.clone());
      console.log('     💾 Response cached:', request.url);
    }
    
    // Get cached response
    async getCachedResponse(request) {
      const cache = await this.openCache();
      const response = await cache.match(request);
      
      if (response) {
        console.log('     ✅ Cache hit:', request.url);
      } else {
        console.log('     ❌ Cache miss:', request.url);
      }
      
      return response;
    }
    
    // Delete from cache
    async deleteFromCache(request) {
      const cache = await this.openCache();
      const success = await cache.delete(request);
      console.log('     🗑️ Deleted from cache:', request.url, success);
      return success;
    }
    
    // Clear entire cache
    async clearCache() {
      const success = await caches.delete(this.cacheName);
      console.log('     🧹 Cache cleared:', this.cacheName, success);
      return success;
    }
    
    // Get cache keys
    async getCacheKeys() {
      const cache = await this.openCache();
      const keys = await cache.keys();
      return keys.map(request => request.url);
    }
  }
  
  // ========== Caching Strategy Implementations ==========
  console.log('\n  🎯 Caching Strategy Implementations:');
  
  class CachingStrategies {
    constructor(cacheName) {
      this.cacheManager = new CacheManager(cacheName);
    }
    
    // 1. Cache First (offline-first)
    async cacheFirst(request) {
      // Try cache first
      const cachedResponse = await this.cacheManager.getCachedResponse(request);
      if (cachedResponse) {
        return cachedResponse;
      }
      
      // Fallback to network
      try {
        const networkResponse = await fetch(request);
        await this.cacheManager.cacheResponse(request, networkResponse);
        return networkResponse;
      } catch (error) {
        console.log('     🌐 Network failed, no cache available');
        return new Response('Offline', { status: 503 });
      }
    }
    
    // 2. Network First (online-first)
    async networkFirst(request, timeout = 3000) {
      try {
        // Try network with timeout
        const networkResponse = await this.fetchWithTimeout(request, timeout);
        await this.cacheManager.cacheResponse(request, networkResponse);
        return networkResponse;
      } catch (error) {
        console.log('     🌐 Network failed, trying cache');
        
        // Fallback to cache
        const cachedResponse = await this.cacheManager.getCachedResponse(request);
        if (cachedResponse) {
          return cachedResponse;
        }
        
        return new Response('Offline and not cached', { status: 503 });
      }
    }
    
    // 3. Stale While Revalidate
    async staleWhileRevalidate(request) {
      const cachedResponse = await this.cacheManager.getCachedResponse(request);
      
      // Start network request (don't await)
      const networkPromise = fetch(request).then(async (networkResponse) => {
        await this.cacheManager.cacheResponse(request, networkResponse);
        return networkResponse;
      }).catch(error => {
        console.log('     🌐 Background network request failed');
      });
      
      // Return cached response immediately if available
      if (cachedResponse) {
        console.log('     ⚡ Serving stale while revalidating');
        return cachedResponse;
      }
      
      // If no cache, wait for network
      return await networkPromise;
    }
    
    // 4. Cache Only
    async cacheOnly(request) {
      const cachedResponse = await this.cacheManager.getCachedResponse(request);
      
      if (cachedResponse) {
        return cachedResponse;
      }
      
      return new Response('Not in cache', { status: 404 });
    }
    
    // 5. Network Only
    async networkOnly(request) {
      try {
        return await fetch(request);
      } catch (error) {
        return new Response('Network failed', { status: 503 });
      }
    }
    
    // Helper: Fetch with timeout
    async fetchWithTimeout(request, timeout) {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), timeout);
      
      try {
        const response = await fetch(request, {
          signal: controller.signal
        });
        return response;
      } finally {
        clearTimeout(id);
      }
    }
  }
  
  // ========== Route-based Strategy Router ==========
  console.log('\n  🛣️ Route-based Strategy Router:');
  
  class CacheStrategyRouter {
    constructor() {
      this.routes = [];
      this.defaultStrategy = 'networkFirst';
      this.strategies = new CachingStrategies('app-cache-v1');
    }
    
    // Add route with strategy
    addRoute(pattern, strategy, options = {}) {
      this.routes.push({
        pattern: new RegExp(pattern),
        strategy,
        options
      });
      console.log(`     ➕ Route added: ${pattern} -> ${strategy}`);
    }
    
    // Handle request with appropriate strategy
    async handleRequest(request) {
      const url = new URL(request.url);
      
      // Find matching route
      const route = this.routes.find(r => r.pattern.test(url.pathname));
      
      const strategy = route ? route.strategy : this.defaultStrategy;
      const options = route ? route.options : {};
      
      console.log(`     🎯 Using strategy: ${strategy} for ${url.pathname}`);
      
      switch (strategy) {
        case 'cacheFirst':
          return await this.strategies.cacheFirst(request);
        case 'networkFirst':
          return await this.strategies.networkFirst(request, options.timeout);
        case 'staleWhileRevalidate':
          return await this.strategies.staleWhileRevalidate(request);
        case 'cacheOnly':
          return await this.strategies.cacheOnly(request);
        case 'networkOnly':
          return await this.strategies.networkOnly(request);
        default:
          return await this.strategies.networkFirst(request);
      }
    }
  }
  
  // Example setup
  const router = new CacheStrategyRouter();
  
  // Static assets - cache first
  router.addRoute('\\.(css|js|png|jpg|jpeg|gif|svg|woff|woff2)$', 'cacheFirst');
  
  // API calls - network first with short timeout
  router.addRoute('/api/', 'networkFirst', { timeout: 2000 });
  
  // HTML pages - stale while revalidate
  router.addRoute('\\.(html?)$', 'staleWhileRevalidate');
  
  // Offline page - cache only
  router.addRoute('/offline.html', 'cacheOnly');
  
  console.log('     💾 Cache First: Static assets (CSS, JS, images)');
  console.log('     🌐 Network First: API calls with fallback');
  console.log('     ⚡ Stale While Revalidate: HTML pages');
  console.log('     🎯 Route-based: Different strategies per URL pattern');
}

demonstrateCachingStrategies();

// ========== 3. BACKGROUND SYNC & PUSH NOTIFICATIONS ==========

function demonstrateBackgroundFeatures() {
  console.log('\n🔄 BACKGROUND SYNC & PUSH NOTIFICATIONS:');
  
  // ========== Background Sync ==========
  console.log('  🔄 Background Sync:');
  
  class BackgroundSyncManager {
    constructor(registration) {
      this.registration = registration;
      this.isSupported = 'sync' in window.ServiceWorkerRegistration.prototype;
    }
    
    checkSupport() {
      if (!this.isSupported) {
        console.log('     ❌ Background Sync not supported');
        return false;
      }
      console.log('     ✅ Background Sync supported');
      return true;
    }
    
    // Register background sync
    async registerSync(tag, options = {}) {
      if (!this.checkSupport() || !this.registration) {
        return false;
      }
      
      try {
        await this.registration.sync.register(tag);
        console.log(`     ✅ Background sync registered: ${tag}`);
        
        // Store sync data in IndexedDB for service worker
        await this.storeSyncData(tag, options.data);
        
        return true;
      } catch (error) {
        console.error('     ❌ Background sync registration failed:', error);
        return false;
      }
    }
    
    // Store sync data for service worker
    async storeSyncData(tag, data) {
      if (!data) return;
      
      const dbName = 'SyncData';
      const storeName = 'syncQueue';
      
      const request = indexedDB.open(dbName, 1);
      
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(storeName)) {
          db.createObjectStore(storeName, { keyPath: 'tag' });
        }
      };
      
      request.onsuccess = (event) => {
        const db = event.target.result;
        const transaction = db.transaction([storeName], 'readwrite');
        const store = transaction.objectStore(storeName);
        
        store.put({
          tag: tag,
          data: data,
          timestamp: Date.now()
        });
        
        console.log(`     💾 Sync data stored for tag: ${tag}`);
      };
    }
    
    // Get pending sync tags
    async getPendingSyncs() {
      if (!this.registration || !this.registration.sync) {
        return [];
      }
      
      try {
        const tags = await this.registration.sync.getTags();
        console.log('     📋 Pending sync tags:', tags);
        return tags;
      } catch (error) {
        console.error('     ❌ Failed to get pending syncs:', error);
        return [];
      }
    }
  }
  
  // ========== Push Notifications ==========
  console.log('\n  📬 Push Notifications:');
  
  class PushNotificationManager {
    constructor(registration) {
      this.registration = registration;
      this.isSupported = 'PushManager' in window;
      this.vapidPublicKey = null; // Set your VAPID public key
    }
    
    checkSupport() {
      if (!this.isSupported) {
        console.log('     ❌ Push Notifications not supported');
        return false;
      }
      console.log('     ✅ Push Notifications supported');
      return true;
    }
    
    // Request notification permission
    async requestPermission() {
      if (!('Notification' in window)) {
        console.log('     ❌ Notifications not supported');
        return false;
      }
      
      const permission = await Notification.requestPermission();
      console.log('     🔔 Notification permission:', permission);
      
      return permission === 'granted';
    }
    
    // Subscribe to push notifications
    async subscribe(vapidPublicKey) {
      if (!this.checkSupport() || !this.registration) {
        return null;
      }
      
      try {
        const subscription = await this.registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: this.urlBase64ToUint8Array(vapidPublicKey)
        });
        
        console.log('     ✅ Push subscription created');
        
        // Send subscription to server
        await this.sendSubscriptionToServer(subscription);
        
        return subscription;
        
      } catch (error) {
        console.error('     ❌ Push subscription failed:', error);
        return null;
      }
    }
    
    // Get existing subscription
    async getSubscription() {
      if (!this.registration) return null;
      
      const subscription = await this.registration.pushManager.getSubscription();
      console.log('     📋 Existing subscription:', !!subscription);
      return subscription;
    }
    
    // Unsubscribe from push notifications
    async unsubscribe() {
      const subscription = await this.getSubscription();
      
      if (subscription) {
        await subscription.unsubscribe();
        console.log('     🗑️ Push subscription removed');
        return true;
      }
      
      return false;
    }
    
    // Send subscription to server
    async sendSubscriptionToServer(subscription) {
      try {
        // In real implementation, send to your server
        console.log('     📤 Subscription sent to server:', {
          endpoint: subscription.endpoint,
          keys: subscription.getKey ? {
            p256dh: subscription.getKey('p256dh'),
            auth: subscription.getKey('auth')
          } : null
        });
        
        // Mock server call
        // await fetch('/api/push/subscribe', {
        //   method: 'POST',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify(subscription)
        // });
        
      } catch (error) {
        console.error('     ❌ Failed to send subscription to server:', error);
      }
    }
    
    // Helper: Convert VAPID key
    urlBase64ToUint8Array(base64String) {
      const padding = '='.repeat((4 - base64String.length % 4) % 4);
      const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
      
      const rawData = window.atob(base64);
      const outputArray = new Uint8Array(rawData.length);
      
      for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
      }
      
      return outputArray;
    }
    
    // Show local notification (for testing)
    showLocalNotification(title, options = {}) {
      if ('Notification' in window && Notification.permission === 'granted') {
        const notification = new Notification(title, {
          body: options.body || 'Test notification',
          icon: options.icon || '/icon-192x192.png',
          badge: options.badge || '/badge-72x72.png',
          tag: options.tag || 'default',
          requireInteraction: options.requireInteraction || false,
          actions: options.actions || []
        });
        
        notification.onclick = (event) => {
          console.log('     👆 Notification clicked');
          notification.close();
          if (options.url) {
            window.open(options.url);
          }
        };
        
        console.log('     🔔 Local notification shown:', title);
      }
    }
  }
  
  console.log('     🔄 Background Sync: Queue operations for later execution');
  console.log('     📬 Push Notifications: Server-triggered notifications');
  console.log('     🔔 Permission handling: Request user consent');
  console.log('     📤 Subscription management: Register/unregister devices');
}

demonstrateBackgroundFeatures();

// ========== 4. COMPLETE SERVICE WORKER IMPLEMENTATION ==========

function demonstrateCompleteImplementation() {
  console.log('\n🚀 COMPLETE SERVICE WORKER IMPLEMENTATION:');
  
  // ========== Main Thread Integration ==========
  console.log('  🎛️ Main Thread Integration:');
  
  class AdvancedServiceWorkerManager {
    constructor() {
      this.registration = null;
      this.messenger = null;
      this.backgroundSync = null;
      this.pushManager = null;
      this.updateAvailable = false;
    }
    
    async initialize() {
      try {
        // Register service worker
        this.registration = await navigator.serviceWorker.register('/advanced-sw.js', {
          scope: '/',
          updateViaCache: 'none'
        });
        
        console.log('     ✅ Advanced Service Worker registered');
        
        // Initialize managers
        this.messenger = new ServiceWorkerMessenger(this.registration);
        this.backgroundSync = new BackgroundSyncManager(this.registration);
        this.pushManager = new PushNotificationManager(this.registration);
        
        // Setup update handling
        this.setupUpdateHandling();
        
        // Setup offline/online detection
        this.setupConnectionHandling();
        
        return true;
        
      } catch (error) {
        console.error('     ❌ Service Worker initialization failed:', error);
        return false;
      }
    }
    
    setupUpdateHandling() {
      this.registration.addEventListener('updatefound', () => {
        const newWorker = this.registration.installing;
        
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            this.updateAvailable = true;
            this.notifyUpdateAvailable();
          }
        });
      });
    }
    
    notifyUpdateAvailable() {
      // Show user-friendly update notification
      this.showUpdateNotification();
    }
    
    showUpdateNotification() {
      const updateBanner = document.createElement('div');
      updateBanner.id = 'update-banner';
      updateBanner.innerHTML = `
        <div style="background: #2196F3; color: white; padding: 16px; text-align: center;">
          <span>New version available!</span>
          <button onclick="this.parentElement.parentElement.acceptUpdate()" style="margin-left: 16px; padding: 8px 16px; border: none; background: white; color: #2196F3; border-radius: 4px; cursor: pointer;">
            Update Now
          </button>
          <button onclick="this.parentElement.parentElement.dismissUpdate()" style="margin-left: 8px; padding: 8px 16px; border: 1px solid white; background: transparent; color: white; border-radius: 4px; cursor: pointer;">
            Later
          </button>
        </div>
      `;
      
      updateBanner.acceptUpdate = () => {
        this.applyUpdate();
        document.body.removeChild(updateBanner);
      };
      
      updateBanner.dismissUpdate = () => {
        document.body.removeChild(updateBanner);
      };
      
      document.body.prepend(updateBanner);
      console.log('     🔔 Update notification shown');
    }
    
    async applyUpdate() {
      if (this.registration.waiting) {
        this.registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      }
    }
    
    setupConnectionHandling() {
      window.addEventListener('online', () => {
        console.log('     🌐 Back online');
        this.messenger.sendMessage({ type: 'ONLINE' });
      });
      
      window.addEventListener('offline', () => {
        console.log('     📴 Gone offline');
        this.messenger.sendMessage({ type: 'OFFLINE' });
      });
    }
    
    // Queue action for background sync
    async queueAction(action, data) {
      // Store action locally
      await this.storeOfflineAction(action, data);
      
      // Register background sync
      await this.backgroundSync.registerSync(`action-${Date.now()}`, { data: { action, data } });
      
      console.log(`     📋 Action queued: ${action}`);
    }
    
    async storeOfflineAction(action, data) {
      const actions = JSON.parse(localStorage.getItem('offlineActions') || '[]');
      actions.push({
        action,
        data,
        timestamp: Date.now(),
        id: Date.now().toString()
      });
      localStorage.setItem('offlineActions', JSON.stringify(actions));
    }
    
    // Setup push notifications
    async setupPushNotifications(vapidPublicKey) {
      const hasPermission = await this.pushManager.requestPermission();
      
      if (hasPermission) {
        const subscription = await this.pushManager.subscribe(vapidPublicKey);
        console.log('     📬 Push notifications setup complete');
        return subscription;
      }
      
      return null;
    }
    
    // Get app status
    async getAppStatus() {
      return {
        serviceWorker: {
          registered: !!this.registration,
          active: !!(this.registration && this.registration.active),
          updateAvailable: this.updateAvailable
        },
        features: {
          backgroundSync: this.backgroundSync ? this.backgroundSync.isSupported : false,
          pushNotifications: this.pushManager ? this.pushManager.isSupported : false
        },
        connection: {
          online: navigator.onLine,
          effectiveType: navigator.connection ? navigator.connection.effectiveType : 'unknown'
        }
      };
    }
  }
  
  // ========== Service Worker Script Template ==========
  console.log('\n  📝 Service Worker Script Template:');
  
  const serviceWorkerScript = `
// Service Worker Script (advanced-sw.js)
const CACHE_NAME = 'app-v1';
const OFFLINE_PAGE = '/offline.html';

// Resources to cache immediately
const STATIC_RESOURCES = [
  '/',
  '/offline.html',
  '/css/app.css',
  '/js/app.js',
  '/images/icon-192x192.png'
];

// Install event
self.addEventListener('install', (event) => {
  console.log('Service Worker installing');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(STATIC_RESOURCES))
      .then(() => self.skipWaiting())
  );
});

// Activate event
self.addEventListener('activate', (event) => {
  console.log('Service Worker activating');
  
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames
          .filter(cacheName => cacheName !== CACHE_NAME)
          .map(cacheName => caches.delete(cacheName))
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event with caching strategies
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Skip non-GET requests
  if (request.method !== 'GET') return;
  
  // API requests - Network first
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirst(request));
    return;
  }
  
  // Static assets - Cache first
  if (isStaticAsset(request.url)) {
    event.respondWith(cacheFirst(request));
    return;
  }
  
  // HTML pages - Stale while revalidate
  if (request.headers.get('accept').includes('text/html')) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }
  
  // Default - Network first
  event.respondWith(networkFirst(request));
});

// Background sync
self.addEventListener('sync', (event) => {
  console.log('Background sync triggered:', event.tag);
  
  if (event.tag.startsWith('action-')) {
    event.waitUntil(handleBackgroundSync(event.tag));
  }
});

// Push event
self.addEventListener('push', (event) => {
  console.log('Push received:', event.data?.text());
  
  const data = event.data ? event.data.json() : {};
  
  event.waitUntil(
    self.registration.showNotification(data.title || 'Notification', {
      body: data.body || 'You have a new message',
      icon: data.icon || '/icon-192x192.png',
      badge: '/badge-72x72.png',
      tag: data.tag || 'default',
      data: data.url || '/'
    })
  );
});

// Notification click
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  event.waitUntil(
    clients.openWindow(event.notification.data || '/')
  );
});

// Message handling
self.addEventListener('message', (event) => {
  const { type, data } = event.data;
  
  switch (type) {
    case 'SKIP_WAITING':
      self.skipWaiting();
      break;
    case 'GET_CACHE_STATUS':
      getCacheStatus().then(status => {
        event.ports[0].postMessage({ type: 'CACHE_STATUS', data: status });
      });
      break;
    case 'CLEAR_CACHE':
      clearCache(data.cacheName);
      break;
  }
});

// Caching strategy implementations
async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  
  try {
    const response = await fetch(request);
    const cache = await caches.open(CACHE_NAME);
    cache.put(request, response.clone());
    return response;
  } catch (error) {
    return new Response('Offline', { status: 503 });
  }
}

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    const cache = await caches.open(CACHE_NAME);
    cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await caches.match(request);
    return cached || new Response('Offline', { status: 503 });
  }
}

async function staleWhileRevalidate(request) {
  const cached = await caches.match(request);
  
  const networkPromise = fetch(request).then(async (response) => {
    const cache = await caches.open(CACHE_NAME);
    cache.put(request, response.clone());
    return response;
  }).catch(() => cached);
  
  return cached || await networkPromise;
}

function isStaticAsset(url) {
  return /\\.(css|js|png|jpg|jpeg|gif|svg|woff|woff2)$/.test(url);
}

async function handleBackgroundSync(tag) {
  // Get sync data from IndexedDB
  const syncData = await getSyncData(tag);
  
  if (syncData && syncData.action) {
    try {
      await performAction(syncData.action, syncData.data);
      await deleteSyncData(tag);
      console.log('Background sync completed:', tag);
    } catch (error) {
      console.error('Background sync failed:', error);
      throw error; // Retry
    }
  }
}
`;
  
  // Example usage
  async function implementationExample() {
    try {
      const swManager = new AdvancedServiceWorkerManager();
      const initialized = await swManager.initialize();
      
      if (initialized) {
        // Setup push notifications (with your VAPID key)
        // await swManager.setupPushNotifications('YOUR_VAPID_PUBLIC_KEY');
        
        // Get app status
        const status = await swManager.getAppStatus();
        console.log('     📊 App status:', status);
        
        // Queue an action for background sync
        await swManager.queueAction('sendMessage', {
          to: 'user@example.com',
          subject: 'Hello',
          body: 'This is a test message'
        });
      }
      
    } catch (error) {
      console.error('     ❌ Implementation example failed:', error);
    }
  }
  
  setTimeout(implementationExample, 1000);
  
  console.log('     🎛️ Complete integration: Registration, caching, sync, push');
  console.log('     🔄 Update management: User-friendly update notifications');
  console.log('     📴 Offline handling: Queue actions for later execution');
  console.log('     📊 Status monitoring: App and feature availability');
}

demonstrateCompleteImplementation();

/*
🎯 SERVICE WORKERS SUMMARY:
===========================

⚙️ **Basics**:
   - Registration and lifecycle management
   - Browser support detection
   - Message passing between main and worker threads
   - Update handling and version control

💾 **Caching Strategies**:
   - Cache First: Static assets, offline-first
   - Network First: API calls with fallback
   - Stale While Revalidate: Fresh data with instant response
   - Route-based routing for different strategies

🔄 **Background Features**:
   - Background Sync: Queue operations for later
   - Push Notifications: Server-triggered messages
   - Offline detection and handling
   - Permission management

🚀 **Advanced Implementation**:
   - Complete offline-first application
   - Strategic caching by resource type
   - User-friendly update notifications
   - Background sync with IndexedDB
   - Push notification subscription management

📋 **Best Practices**:
   - Always check browser support
   - Implement proper error handling
   - Use appropriate caching strategies
   - Handle service worker updates gracefully
   - Cache essential resources during install
   - Clean up old caches during activate

🚨 **Common Pitfalls**:
   - Not handling service worker updates
   - Over-caching or under-caching resources
   - Missing offline fallbacks
   - Poor error handling in fetch events
   - Not cleaning up old caches
   - Forgetting to claim clients on activate
   - Missing permission checks for push notifications
*/ 