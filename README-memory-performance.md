# 🧠 JavaScript Memory Management & Performance Guide

## 📋 Mục lục

1. [Garbage Collection Fundamentals](#1-garbage-collection-fundamentals)
2. [Memory Leaks & Prevention](#2-memory-leaks--prevention)
3. [WeakMap & WeakSet](#3-weakmap--weakset)
4. [Performance Optimization Techniques](#4-performance-optimization-techniques)

---

## 🗑️ 1. Garbage Collection Fundamentals

### Khái niệm cơ bản
- **Garbage Collection (GC)**: Cơ chế tự động giải phóng bộ nhớ
- **Mark and Sweep**: Algorithm hiện tại (thay thế Reference Counting)
- **Generational GC**: Young Generation (thường xuyên) vs Old Generation (ít hơn)

### Các concepts quan trọng
```javascript
// ✅ Modern GC xử lý được circular references
const objA = { name: 'A' };
const objB = { name: 'B' };
objA.ref = objB;
objB.ref = objA;
// Cả hai sẽ được GC khi không có references từ root
```

### GC Triggers
- Heap size thresholds
- Allocation pressure
- Explicit calls (`global.gc()` với flag `--expose-gc`)

**📁 Demo code**: `01-garbage-collection-fundamentals.js`

---

## 💧 2. Memory Leaks & Prevention

### Các nguồn Memory Leaks phổ biến

#### 2.1 Global Variables
```javascript
// ❌ BAD
function leakyFunction() {
  accidentalGlobal = new Array(1000000); // Tạo global variable
}

// ✅ GOOD
function safeFunction() {
  const localVariable = new Array(1000000); // Local scope
}
```

#### 2.2 Event Listeners
```javascript
// ❌ BAD
class BadComponent {
  constructor() {
    this.data = new Array(100000);
    document.addEventListener('click', this.handleClick.bind(this));
    // Không remove listener!
  }
}

// ✅ GOOD
class GoodComponent {
  constructor() {
    this.data = new Array(100000);
    this.handleClick = this.handleClick.bind(this);
    document.addEventListener('click', this.handleClick);
  }
  
  destroy() {
    document.removeEventListener('click', this.handleClick);
    this.data = null;
  }
}
```

#### 2.3 Timers & Intervals
```javascript
// ❌ BAD
class BadTimer {
  constructor() {
    this.data = new Array(100000);
    setInterval(() => this.tick(), 1000); // Không clear!
  }
}

// ✅ GOOD
class GoodTimer {
  constructor() {
    this.data = new Array(100000);
    this.intervalId = setInterval(() => this.tick(), 1000);
  }
  
  destroy() {
    clearInterval(this.intervalId);
    this.data = null;
  }
}
```

#### 2.4 Closures
```javascript
// ❌ BAD - Closure giữ toàn bộ scope
function createLeakyClosure() {
  const largeData = new Array(1000000);
  const smallData = 'tiny';
  
  return function() {
    return smallData; // Chỉ dùng smallData nhưng giữ cả largeData!
  };
}

// ✅ GOOD - Minimize closure capture
function createOptimizedClosure() {
  const largeData = new Array(1000000);
  const smallData = 'tiny';
  
  // Process và clear
  const result = smallData.toUpperCase();
  largeData.length = 0; // Clear reference
  
  return function() {
    return result;
  };
}
```

#### 2.5 DOM References
```javascript
// ❌ BAD
const elementCache = new Map();
elementCache.set('myElement', document.getElementById('myElement'));
// Element bị remove khỏi DOM nhưng vẫn tồn tại trong cache!

// ✅ GOOD
const elementDataCache = new Map(); // Lưu data, không lưu element
elementDataCache.set('myElement', { data: 'some data' });
```

### Memory Leak Detection Tools
- **Browser**: Chrome DevTools Memory tab, heap snapshots
- **Node.js**: `process.memoryUsage()`, `--inspect` flag
- **Third-party**: clinic.js, memwatch-next

**📁 Demo code**: `02-memory-leaks-prevention.js`

---

## 💪 3. WeakMap & WeakSet

### WeakMap
- **Keys**: Chỉ accept objects
- **Values**: Bất kỳ type nào
- **Đặc điểm**: Không có size, iteration methods
- **GC**: Keys được GC khi không có references khác

```javascript
const privateData = new WeakMap();

class User {
  constructor(name, password) {
    this.name = name;
    // Store sensitive data in WeakMap
    privateData.set(this, { password });
  }
  
  getPassword() {
    return privateData.get(this)?.password;
  }
}

let user = new User('John', 'secret123');
console.log(user.password); // undefined (private!)
console.log(user.getPassword()); // 'secret123'

user = null; // Private data tự động bị GC
```

### WeakSet
- **Values**: Chỉ accept objects
- **Use cases**: Object state tracking, access control

```javascript
const processedObjects = new WeakSet();
const activeObjects = new WeakSet();

function processData(obj) {
  if (processedObjects.has(obj)) {
    return; // Already processed
  }
  
  activeObjects.add(obj);
  // Do processing...
  processedObjects.add(obj);
  activeObjects.delete(obj);
}

let data = { id: 1 };
processData(data);
console.log(processedObjects.has(data)); // true

data = null; // Tự động removed khỏi WeakSet
```

### Khi nào sử dụng?
**✅ Sử dụng WeakMap/WeakSet khi:**
- Cần automatic cleanup
- Temporary object associations
- Muốn tránh memory leaks
- Không cần iteration/size

**❌ Không sử dụng khi:**
- Cần iterate entries
- Cần biết collection size
- Keys/values là primitives

**📁 Demo code**: `03-weakmap-weakset-fundamentals.js`

---

## ⚡ 4. Performance Optimization Techniques

### 4.1 Algorithm Optimization
```javascript
// ❌ BAD: O(n²)
function findDuplicatesBad(arr) {
  const duplicates = [];
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[i] === arr[j] && !duplicates.includes(arr[i])) {
        duplicates.push(arr[i]);
      }
    }
  }
  return duplicates;
}

// ✅ GOOD: O(n)
function findDuplicatesGood(arr) {
  const seen = new Set();
  const duplicates = new Set();
  
  for (const item of arr) {
    if (seen.has(item)) {
      duplicates.add(item);
    } else {
      seen.add(item);
    }
  }
  
  return Array.from(duplicates);
}
```

### 4.2 Loop Optimization
```javascript
// ❌ BAD
for (let i = 0; i < arr.length; i++) { // Length lookup mỗi iteration
  arr[i] = arr[i] * 2;
}

// ✅ GOOD
for (let i = 0, len = arr.length; i < len; i++) { // Cache length
  arr[i] = arr[i] * 2;
}

// 🚀 BEST: Loop unrolling
for (let i = 0; i < len - 3; i += 4) {
  arr[i] *= 2;
  arr[i + 1] *= 2;
  arr[i + 2] *= 2;
  arr[i + 3] *= 2;
}
```

### 4.3 String Optimization
```javascript
// ❌ BAD
let result = '';
for (const word of words) {
  result += word + ', '; // Tạo string mới mỗi lần
}

// ✅ GOOD
const result = words.join(', '); // Efficient concatenation
```

### 4.4 Object & Array Optimization
```javascript
// ❌ BAD: delete operator gây deoptimization
const obj = { a: 1, b: 2 };
delete obj.b;

// ✅ GOOD: Set to null
const obj = { a: 1, b: 2 };
obj.b = null;

// 🚀 BEST: Use Map for dynamic keys
const map = new Map();
map.set('key', 'value');
map.delete('key'); // Efficient deletion
```

### 4.5 Function Optimization

#### Memoization
```javascript
function memoize(fn) {
  const cache = new Map();
  return function(...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key);
    }
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}

const fibonacci = memoize(function(n) {
  if (n < 2) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
});
```

#### Object Pooling
```javascript
class ObjectPool {
  constructor(createFn, resetFn, maxSize = 100) {
    this.createFn = createFn;
    this.resetFn = resetFn;
    this.pool = [];
    this.maxSize = maxSize;
  }
  
  acquire() {
    return this.pool.pop() || this.createFn();
  }
  
  release(obj) {
    if (this.pool.length < this.maxSize) {
      this.resetFn(obj);
      this.pool.push(obj);
    }
  }
}
```

### 4.6 DOM Optimization
```javascript
// ❌ BAD: Multiple DOM operations
for (let i = 0; i < 1000; i++) {
  const div = document.createElement('div');
  div.textContent = `Item ${i}`;
  container.appendChild(div); // 1000 DOM operations!
}

// ✅ GOOD: Use DocumentFragment
const fragment = document.createDocumentFragment();
for (let i = 0; i < 1000; i++) {
  const div = document.createElement('div');
  div.textContent = `Item ${i}`;
  fragment.appendChild(div);
}
container.appendChild(fragment); // 1 DOM operation
```

### 4.7 Async Optimization
```javascript
// ❌ BAD: Sequential
async function badAsync(urls) {
  const results = [];
  for (const url of urls) {
    const response = await fetch(url);
    results.push(await response.json());
  }
  return results;
}

// ✅ GOOD: Parallel
async function goodAsync(urls) {
  const promises = urls.map(async url => {
    const response = await fetch(url);
    return response.json();
  });
  return Promise.all(promises);
}

// 🚀 BEST: Controlled concurrency
async function bestAsync(urls, concurrencyLimit = 3) {
  const results = [];
  for (let i = 0; i < urls.length; i += concurrencyLimit) {
    const batch = urls.slice(i, i + concurrencyLimit);
    const batchResults = await Promise.all(
      batch.map(async url => {
        const response = await fetch(url);
        return response.json();
      })
    );
    results.push(...batchResults);
  }
  return results;
}
```

**📁 Demo code**: `04-performance-optimization-techniques.js`

---

## 🎯 Checklist & Best Practices

### Memory Management Checklist
- [ ] ✅ Null out references khi không dùng
- [ ] ✅ Remove event listeners
- [ ] ✅ Clear timers/intervals
- [ ] ✅ Implement destroy/cleanup methods
- [ ] ✅ Use WeakMap/WeakSet cho temporary associations
- [ ] ✅ Avoid global variables
- [ ] ✅ Minimize closure captures
- [ ] ✅ Use object pooling cho frequent allocations

### Performance Optimization Checklist
- [ ] ✅ Choose appropriate algorithms & data structures
- [ ] ✅ Cache array lengths trong loops
- [ ] ✅ Use Array.join() thay vì string concatenation
- [ ] ✅ Avoid delete operator (dùng null)
- [ ] ✅ Implement memoization cho expensive functions
- [ ] ✅ Batch DOM operations
- [ ] ✅ Use DocumentFragment cho bulk insertions
- [ ] ✅ Implement virtual scrolling cho large lists
- [ ] ✅ Use Promise.all() cho parallel operations
- [ ] ✅ Debounce/throttle high-frequency events

### Measurement Tools
- **Browser DevTools**: Memory tab, Performance tab
- **Node.js**: `process.memoryUsage()`, `--inspect`
- **Profiling**: console.time(), performance.mark()
- **Third-party**: clinic.js, memwatch-next

---

## 🚀 Testing Your Knowledge

Chạy các file demo để xem performance differences:

```bash
# Basic GC concepts
node 01-garbage-collection-fundamentals.js

# Memory leak patterns
node 02-memory-leaks-prevention.js

# WeakMap/WeakSet usage
node 03-weakmap-weakset-fundamentals.js

# Performance optimization
node 04-performance-optimization-techniques.js

# Memory monitoring with GC exposed
node --expose-gc 01-garbage-collection-fundamentals.js
```

## 📚 Further Reading

- [MDN: Memory Management](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Memory_Management)
- [V8 Blog: Garbage Collection](https://v8.dev/blog/trash-talk)
- [Node.js Performance Best Practices](https://nodejs.org/en/docs/guides/simple-profiling/)

---

**💡 Remember**: "Premature optimization is the root of all evil" - Donald Knuth

Luôn **measure first**, sau đó optimize những bottlenecks thực sự! 