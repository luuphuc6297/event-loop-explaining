# 🌐 Web APIs & Browser Environment - Complete Guide

Comprehensive guide về các Web APIs quan trọng trong Browser Environment: Fetch API, Storage APIs, Service Workers và Web Workers.

## 📋 Table of Contents

1. [🌐 Fetch API](#-fetch-api)
2. [💾 Storage APIs](#-storage-apis)
3. [⚙️ Service Workers](#️-service-workers)
4. [⚡ Web Workers](#-web-workers)
5. [🎯 Best Practices](#-best-practices)
6. [📊 Performance Guidelines](#-performance-guidelines)
7. [🔍 Browser Support](#-browser-support)

---

## 🌐 Fetch API

Modern promise-based HTTP client thay thế XMLHttpRequest.

### 🎯 Key Features

- **Promise-based**: Async/await support
- **Request/Response objects**: Flexible configuration
- **Streaming**: Handle large responses efficiently
- **CORS support**: Cross-origin requests
- **Interceptors**: Request/response middleware

### 💡 Common Patterns

```javascript
// Basic usage
const response = await fetch('/api/data');
const data = await response.json();

// With configuration
const response = await fetch('/api/users', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer token'
  },
  body: JSON.stringify({ name: 'John' })
});

// Error handling
try {
  const response = await fetch('/api/data');
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  const data = await response.json();
} catch (error) {
  console.error('Fetch failed:', error);
}
```

### 🚀 Advanced Patterns

- **Timeout handling**: AbortController for request cancellation
- **Retry mechanisms**: Exponential backoff for failures
- **Caching strategies**: Response caching and validation
- **Parallel requests**: Promise.all for multiple requests
- **Interceptors**: Centralized request/response handling

### 📁 File: `01-fetch-api.js`
Covers comprehensive Fetch API patterns, error handling, and real-world implementations.

---

## 💾 Storage APIs

Client-side storage solutions cho web applications.

### 🗃️ Storage Types

| Storage Type | Capacity | Persistence | Scope | Use Case |
|--------------|----------|-------------|-------|----------|
| **Local Storage** | ~5-10MB | Persistent | Origin | User preferences, settings |
| **Session Storage** | ~5-10MB | Session only | Tab | Temporary data, form state |
| **IndexedDB** | Large (GB+) | Persistent | Origin | Complex data, offline apps |

### 💡 Local Storage

```javascript
// Set with expiration
localStorage.setItem('user', JSON.stringify({
  name: 'John',
  timestamp: Date.now(),
  expiration: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
}));

// Get with expiration check
const userData = JSON.parse(localStorage.getItem('user'));
if (userData.expiration < Date.now()) {
  localStorage.removeItem('user');
}
```

### 🗄️ IndexedDB

```javascript
// Open database
const request = indexedDB.open('MyApp', 1);

request.onupgradeneeded = (event) => {
  const db = event.target.result;
  const store = db.createObjectStore('users', { keyPath: 'id', autoIncrement: true });
  store.createIndex('email', 'email', { unique: true });
};

// Add data
const transaction = db.transaction(['users'], 'readwrite');
const store = transaction.objectStore('users');
store.add({ name: 'John', email: 'john@example.com' });
```

### 🔄 Storage Strategies

- **Multi-layer approach**: Combine different storage types
- **Data migration**: Handle schema changes
- **Offline sync**: Queue operations for later
- **Compression**: Optimize storage usage

### 📁 File: `02-storage-apis.js`
Complete implementation của storage managers, migration patterns và offline strategies.

---

## ⚙️ Service Workers

Programmable network proxy cho offline-first applications.

### 🔄 Lifecycle

1. **Install**: Cache essential resources
2. **Activate**: Clean up old caches
3. **Fetch**: Intercept network requests
4. **Update**: Handle service worker updates

### 💾 Caching Strategies

```javascript
// Cache First (offline-first)
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
  );
});

// Network First (online-first)
self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request)
      .catch(() => caches.match(event.request))
  );
});

// Stale While Revalidate
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then(cachedResponse => {
        const fetchPromise = fetch(event.request).then(networkResponse => {
          const cache = caches.open('cache-v1');
          cache.put(event.request, networkResponse.clone());
          return networkResponse;
        });
        return cachedResponse || fetchPromise;
      })
  );
});
```

### 🔄 Background Sync

```javascript
// Register sync
navigator.serviceWorker.ready.then(registration => {
  return registration.sync.register('background-sync');
});

// Handle sync in service worker
self.addEventListener('sync', event => {
  if (event.tag === 'background-sync') {
    event.waitUntil(doBackgroundSync());
  }
});
```

### 📬 Push Notifications

```javascript
// Subscribe to push
const subscription = await registration.pushManager.subscribe({
  userVisibleOnly: true,
  applicationServerKey: vapidPublicKey
});

// Handle push in service worker
self.addEventListener('push', event => {
  const data = event.data.json();
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: data.icon
    })
  );
});
```

### 📁 File: `03-service-workers.js`
Complete service worker implementation với caching strategies, background sync và push notifications.

---

## ⚡ Web Workers

Background threads cho computational tasks và parallel processing.

### 🧵 Worker Types

- **Dedicated Workers**: One-to-one với main thread
- **Shared Workers**: Shared across multiple contexts
- **Service Workers**: Network proxy và background tasks

### 💡 Basic Usage

```javascript
// Create worker
const worker = new Worker('worker.js');

// Send message
worker.postMessage({ command: 'process', data: largeDataset });

// Receive message
worker.addEventListener('message', (event) => {
  console.log('Result:', event.data);
});

// Terminate worker
worker.terminate();
```

### 🏊 Worker Pool

```javascript
class WorkerPool {
  constructor(scriptPath, poolSize = 4) {
    this.workers = [];
    this.taskQueue = [];
    this.init(scriptPath, poolSize);
  }
  
  async execute(task, data) {
    return new Promise((resolve, reject) => {
      const worker = this.getAvailableWorker();
      if (worker) {
        this.runTask(worker, task, data, resolve, reject);
      } else {
        this.taskQueue.push({ task, data, resolve, reject });
      }
    });
  }
}
```

### 📊 Use Cases

- **Image processing**: Filters, transformations
- **Data analysis**: Statistics, machine learning
- **Cryptography**: Hashing, encryption
- **Background tasks**: Data synchronization

### 📁 File: `04-web-workers.js`
Comprehensive worker patterns, pools, communication hubs và real-world applications.

---

## 🎯 Best Practices

### 🌐 Fetch API Best Practices

```javascript
✅ DO:
- Always check response.ok status
- Implement proper error handling
- Use AbortController for timeouts
- Cache responses appropriately
- Validate response data

❌ DON'T:
- Ignore network errors
- Skip response status checks
- Make unnecessary requests
- Store sensitive data in responses
```

### 💾 Storage Best Practices

```javascript
✅ DO:
- Check storage availability
- Implement data validation
- Handle storage quota limits
- Use appropriate storage type
- Plan for data migration

❌ DON'T:
- Store sensitive data unencrypted
- Ignore storage exceptions
- Over-use localStorage
- Skip data cleanup
- Forget browser policies
```

### ⚙️ Service Worker Best Practices

```javascript
✅ DO:
- Cache essential resources on install
- Clean up old caches on activate
- Use appropriate caching strategies
- Handle updates gracefully
- Implement offline fallbacks

❌ DON'T:
- Cache everything
- Ignore cache management
- Skip error handling
- Forget to claim clients
- Over-complicate strategies
```

### ⚡ Web Worker Best Practices

```javascript
✅ DO:
- Use transferable objects for large data
- Implement proper error handling
- Terminate workers when done
- Use worker pools for repetitive tasks
- Monitor worker performance

❌ DON'T:
- Create too many workers
- Forget error handling
- Share mutable objects
- Ignore browser support
- Skip worker cleanup
```

---

## 📊 Performance Guidelines

### 🚀 Optimization Strategies

#### Network Performance
- **Request optimization**: Minimize requests, use HTTP/2
- **Response compression**: Enable gzip/brotli
- **Caching headers**: Proper cache control
- **CDN usage**: Distribute static assets

#### Storage Performance
- **Data structure**: Optimize for access patterns
- **Compression**: Reduce storage footprint
- **Indexing**: Use appropriate indexes
- **Cleanup**: Regular maintenance

#### Worker Performance
- **Task granularity**: Balance between overhead and parallelization
- **Data transfer**: Minimize serialization costs
- **Pool sizing**: Match to CPU cores
- **Memory management**: Avoid memory leaks

### 📈 Performance Monitoring

```javascript
// Fetch performance
console.time('API Request');
const response = await fetch('/api/data');
console.timeEnd('API Request');

// Storage performance
console.time('Storage Write');
localStorage.setItem('key', JSON.stringify(data));
console.timeEnd('Storage Write');

// Worker performance
const startTime = performance.now();
const result = await workerPool.execute('task', data);
const duration = performance.now() - startTime;
console.log(`Task completed in ${duration}ms`);
```

---

## 🔍 Browser Support

### 📱 Compatibility Matrix

| Feature | Chrome | Firefox | Safari | Edge | Support Level |
|---------|--------|---------|--------|------|---------------|
| **Fetch API** | 42+ | 39+ | 10.1+ | 14+ | ✅ Universal |
| **Local Storage** | 4+ | 3.5+ | 4+ | 8+ | ✅ Universal |
| **IndexedDB** | 24+ | 16+ | 7+ | 12+ | ✅ Universal |
| **Service Workers** | 40+ | 44+ | 11.1+ | 17+ | ✅ Modern |
| **Web Workers** | 4+ | 3.5+ | 4+ | 10+ | ✅ Universal |
| **Shared Workers** | 4+ | 29+ | ❌ | 79+ | ⚠️ Limited |

### 🛡️ Feature Detection

```javascript
// Check Fetch API support
if ('fetch' in window) {
  // Use Fetch API
} else {
  // Fallback to XMLHttpRequest
}

// Check Storage support
if ('localStorage' in window) {
  try {
    localStorage.setItem('test', 'test');
    localStorage.removeItem('test');
    // localStorage available
  } catch (e) {
    // localStorage blocked or unavailable
  }
}

// Check Service Worker support
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js');
}

// Check Web Worker support
if (typeof Worker !== 'undefined') {
  const worker = new Worker('worker.js');
}
```

---

## 🧪 Testing Strategies

### 🔬 Unit Testing

```javascript
// Mock Fetch API
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve({ data: 'test' })
  })
);

// Mock Storage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn()
};
global.localStorage = localStorageMock;

// Mock Worker
global.Worker = jest.fn(() => ({
  postMessage: jest.fn(),
  terminate: jest.fn(),
  addEventListener: jest.fn()
}));
```

### 🧪 Integration Testing

```javascript
// Test offline functionality
navigator.serviceWorker.controller.postMessage({
  command: 'SIMULATE_OFFLINE'
});

// Test storage quota
try {
  await navigator.storage.estimate();
} catch (error) {
  // Handle quota exceeded
}

// Test worker communication
const worker = new Worker('test-worker.js');
const result = await new Promise(resolve => {
  worker.postMessage({ type: 'test' });
  worker.onmessage = (e) => resolve(e.data);
});
```

---

## 📚 Learning Path

### 🎓 Beginner Level
1. **Fetch API basics**: Simple GET/POST requests
2. **Local Storage**: Store simple key-value data
3. **Basic Service Workers**: Simple caching
4. **Web Worker basics**: Offload simple calculations

### 🚀 Intermediate Level
1. **Advanced Fetch**: Error handling, interceptors
2. **IndexedDB**: Complex data storage
3. **Caching strategies**: Different SW patterns
4. **Worker pools**: Manage multiple workers

### 🏆 Advanced Level
1. **Performance optimization**: All APIs
2. **Offline-first architecture**: Complete implementation
3. **Cross-platform compatibility**: Handle all browsers
4. **Real-world applications**: Production-ready solutions

---

## 🛠️ Development Tools

### 📊 Chrome DevTools
- **Application tab**: Storage inspection
- **Network tab**: Request monitoring
- **Service Workers**: Registration and debugging
- **Performance tab**: Worker performance

### 🔧 Useful Libraries

```javascript
// Fetch enhancements
- axios: Feature-rich HTTP client
- ky: Lightweight fetch wrapper

// Storage utilities
- idb: IndexedDB wrapper
- localforage: Unified storage API

// Service Worker tools
- workbox: PWA toolkit
- sw-precache: Cache management

// Worker utilities
- comlink: RPC for workers
- worker-timers: Timer APIs for workers
```

---

## 🎯 Checklist

### ✅ Implementation Checklist

#### Fetch API
- [ ] Error handling implemented
- [ ] Timeout configuration
- [ ] Request/response interceptors
- [ ] Proper content-type headers
- [ ] CORS handling

#### Storage APIs
- [ ] Feature detection
- [ ] Error handling
- [ ] Data validation
- [ ] Storage quota monitoring
- [ ] Cleanup mechanisms

#### Service Workers
- [ ] Proper registration
- [ ] Cache strategies implemented
- [ ] Update handling
- [ ] Offline fallbacks
- [ ] Background sync

#### Web Workers
- [ ] Error handling
- [ ] Proper termination
- [ ] Data validation
- [ ] Performance monitoring
- [ ] Browser support checks

### 🔐 Security Checklist

- [ ] HTTPS enforcement for Service Workers
- [ ] Input validation for all APIs
- [ ] No sensitive data in storage
- [ ] Proper CORS configuration
- [ ] CSP headers for worker scripts

### 📈 Performance Checklist

- [ ] Request optimization
- [ ] Appropriate caching
- [ ] Storage cleanup
- [ ] Worker pool sizing
- [ ] Memory leak prevention

---

## 📖 Additional Resources

### 📚 Documentation
- [MDN Web APIs](https://developer.mozilla.org/en-US/docs/Web/API)
- [Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [Web Workers API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API)

### 🎥 Learning Materials
- [Web Workers Explained](https://web.dev/workers-overview/)
- [Service Worker Fundamentals](https://web.dev/service-worker-mindset/)
- [Storage for the Web](https://web.dev/storage-for-the-web/)

### 🛠️ Tools & Libraries
- [Workbox](https://developers.google.com/web/tools/workbox)
- [idb](https://github.com/jakearchibald/idb)
- [Comlink](https://github.com/GoogleChromeLabs/comlink)

---

**Tổng kết**: Web APIs cung cấp powerful capabilities cho modern web applications. Understanding và proper implementation của các APIs này sẽ giúp bạn build robust, performant và user-friendly applications với offline support, efficient data management và parallel processing capabilities. 