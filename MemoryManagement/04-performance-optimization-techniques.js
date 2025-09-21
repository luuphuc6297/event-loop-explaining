/*
⚡ PERFORMANCE OPTIMIZATION TECHNIQUES
=====================================

Comprehensive guide về các kỹ thuật tối ưu hóa performance trong JavaScript
từ micro-optimizations đến architectural patterns.
*/

console.log("⚡ PERFORMANCE OPTIMIZATION TECHNIQUES");
console.log("======================================");

// ========== 1. ALGORITHM OPTIMIZATION ==========

function demonstrateAlgorithmOptimization() {
  console.log("\n🧮 ALGORITHM OPTIMIZATION:");

  // ❌ BAD: O(n²) nested loops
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

  // ✅ GOOD: O(n) with Set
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

  const testData = Array.from({ length: 1000 }, (_, i) =>
    Math.floor(Math.random() * 500)
  );

  console.time("  ❌ Bad algorithm O(n²)");
  findDuplicatesBad(testData);
  console.timeEnd("  ❌ Bad algorithm O(n²)");

  console.time("  ✅ Good algorithm O(n)");
  findDuplicatesGood(testData);
  console.timeEnd("  ✅ Good algorithm O(n)");

  console.log("  💡 Choose appropriate data structures and algorithms");
}

demonstrateAlgorithmOptimization();

// ========== 2. LOOP OPTIMIZATION ==========

function demonstrateLoopOptimization() {
  console.log("\n🔄 LOOP OPTIMIZATION:");

  const largeArray = new Array(1000000).fill(0).map((_, i) => i);

  // ❌ BAD: Inefficient loops
  function badLoopPractices(arr) {
    // Property lookup in condition
    for (let i = 0; i < arr.length; i++) {
      arr[i] = arr[i] * 2;
    }

    // forEach for simple operations
    arr.forEach((item, index) => {
      arr[index] = item + 1;
    });
  }

  // ✅ GOOD: Optimized loops
  function goodLoopPractices(arr) {
    // Cache length
    for (let i = 0, len = arr.length; i < len; i++) {
      arr[i] = arr[i] * 2;
    }

    // Traditional for loop for simple operations
    for (let i = 0, len = arr.length; i < len; i++) {
      arr[i] = arr[i] + 1;
    }
  }

  // ✅ BEST: Optimized patterns
  function bestLoopPractices(arr) {
    // Reverse iteration (sometimes faster)
    for (let i = arr.length - 1; i >= 0; i--) {
      arr[i] = arr[i] * 2;
    }

    // Unroll small loops
    const len = arr.length;
    let i = 0;

    // Process 4 items at a time
    for (; i < len - 3; i += 4) {
      arr[i] += 1;
      arr[i + 1] += 1;
      arr[i + 2] += 1;
      arr[i + 3] += 1;
    }

    // Handle remaining items
    for (; i < len; i++) {
      arr[i] += 1;
    }
  }

  console.log("  🔬 Testing loop performance:");

  let testArray1 = [...largeArray];
  console.time("  ❌ Bad loops");
  badLoopPractices(testArray1);
  console.timeEnd("  ❌ Bad loops");

  let testArray2 = [...largeArray];
  console.time("  ✅ Good loops");
  goodLoopPractices(testArray2);
  console.timeEnd("  ✅ Good loops");

  let testArray3 = [...largeArray];
  console.time("  🚀 Best loops");
  bestLoopPractices(testArray3);
  console.timeEnd("  🚀 Best loops");
}

demonstrateLoopOptimization();

// ========== 3. STRING OPTIMIZATION ==========

function demonstrateStringOptimization() {
  console.log("\n🔤 STRING OPTIMIZATION:");

  const words = new Array(10000).fill(0).map((_, i) => `word${i}`);

  // ❌ BAD: String concatenation in loop
  function badStringConcat(words) {
    let result = "";
    for (const word of words) {
      result += word + ", ";
    }
    return result;
  }

  // ✅ GOOD: Array join
  function goodStringConcat(words) {
    return words.join(", ");
  }

  // ✅ GOOD: Template literals for complex strings
  function createComplexString(user) {
    return `User: ${user.name} (${user.age} years old) - ${user.email}`;
  }

  // ✅ BEST: StringBuilder pattern for large operations
  class StringBuilder {
    constructor() {
      this.parts = [];
    }

    append(str) {
      this.parts.push(str);
      return this;
    }

    toString() {
      return this.parts.join("");
    }
  }

  function bestStringBuilding(words) {
    const sb = new StringBuilder();
    for (const word of words) {
      sb.append(word).append(", ");
    }
    return sb.toString();
  }

  console.log("  🔬 Testing string performance:");

  console.time("  ❌ Bad string concat");
  badStringConcat(words);
  console.timeEnd("  ❌ Bad string concat");

  console.time("  ✅ Good array join");
  goodStringConcat(words);
  console.timeEnd("  ✅ Good array join");

  console.time("  🚀 StringBuilder pattern");
  bestStringBuilding(words);
  console.timeEnd("  🚀 StringBuilder pattern");

  console.log("  💡 Use Array.join() for simple concatenation");
  console.log("  💡 Use StringBuilder for complex string building");
}

demonstrateStringOptimization();

// ========== 4. OBJECT AND ARRAY OPTIMIZATION ==========

function demonstrateObjectArrayOptimization() {
  console.log("\n📦 OBJECT & ARRAY OPTIMIZATION:");

  // ❌ BAD: Inefficient object operations
  function badObjectOperations() {
    const obj = {};

    // Dynamic property access
    for (let i = 0; i < 10000; i++) {
      obj[`prop${i}`] = i;
    }

    // Delete properties (causes optimization issues)
    for (let i = 0; i < 5000; i++) {
      delete obj[`prop${i}`];
    }

    return obj;
  }

  // ✅ GOOD: Efficient object operations
  function goodObjectOperations() {
    // Pre-allocate with null instead of delete
    const obj = {};

    for (let i = 0; i < 10000; i++) {
      obj[`prop${i}`] = i;
    }

    // Set to null instead of delete
    for (let i = 0; i < 5000; i++) {
      obj[`prop${i}`] = null;
    }

    return obj;
  }

  // ✅ BEST: Use Map for dynamic keys
  function bestObjectOperations() {
    const map = new Map();

    for (let i = 0; i < 10000; i++) {
      map.set(`prop${i}`, i);
    }

    // Efficient deletion
    for (let i = 0; i < 5000; i++) {
      map.delete(`prop${i}`);
    }

    return map;
  }

  console.log("  🔬 Testing object performance:");

  console.time("  ❌ Bad object ops");
  badObjectOperations();
  console.timeEnd("  ❌ Bad object ops");

  console.time("  ✅ Good object ops");
  goodObjectOperations();
  console.timeEnd("  ✅ Good object ops");

  console.time("  🚀 Map operations");
  bestObjectOperations();
  console.timeEnd("  🚀 Map operations");

  // Array optimization
  console.log("\n  📊 Array Optimization:");

  // Pre-allocation vs dynamic growth
  function testArrayPreallocation() {
    const size = 100000;

    console.time("    Dynamic array growth");
    const dynamicArray = [];
    for (let i = 0; i < size; i++) {
      dynamicArray.push(i);
    }
    console.timeEnd("    Dynamic array growth");

    console.time("    Pre-allocated array");
    const preAllocArray = new Array(size);
    for (let i = 0; i < size; i++) {
      preAllocArray[i] = i;
    }
    console.timeEnd("    Pre-allocated array");
  }

  testArrayPreallocation();
}

demonstrateObjectArrayOptimization();

// ========== 5. FUNCTION OPTIMIZATION ==========

function demonstrateFunctionOptimization() {
  console.log("\n🔧 FUNCTION OPTIMIZATION:");

  // ❌ BAD: Function creation in loops
  function badFunctionPatterns() {
    const handlers = [];
    for (let i = 0; i < 1000; i++) {
      handlers.push(function (e) {
        console.log(`Handler ${i}:`, e);
      });
    }
    return handlers;
  }

  // ✅ GOOD: Reuse functions
  function goodFunctionPatterns() {
    function createHandler(index) {
      return function (e) {
        console.log(`Handler ${index}:`, e);
      };
    }

    const handlers = [];
    for (let i = 0; i < 1000; i++) {
      handlers.push(createHandler(i));
    }
    return handlers;
  }

  // ✅ BEST: Function pooling for hot paths
  class FunctionPool {
    constructor() {
      this.pool = [];
    }

    acquire(fn) {
      return this.pool.pop() || fn;
    }

    release(fn) {
      this.pool.push(fn);
    }
  }

  // Memoization for expensive computations
  function memoize(fn) {
    const cache = new Map();
    return function (...args) {
      const key = JSON.stringify(args);
      if (cache.has(key)) {
        return cache.get(key);
      }
      const result = fn.apply(this, args);
      cache.set(key, result);
      return result;
    };
  }

  // Example: Expensive fibonacci
  const fibonacci = memoize(function (n) {
    if (n < 2) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
  });

  console.log("  🔬 Testing memoization:");

  console.time("    First fibonacci(40)");
  console.log(`    Result: ${fibonacci(40)}`);
  console.timeEnd("    First fibonacci(40)");

  console.time("    Cached fibonacci(40)");
  console.log(`    Result: ${fibonacci(40)}`);
  console.timeEnd("    Cached fibonacci(40)");

  console.log("  💡 Use memoization for expensive pure functions");
}

demonstrateFunctionOptimization();

// ========== 6. DOM OPTIMIZATION ==========

function demonstrateDOMOptimization() {
  console.log("\n🌐 DOM OPTIMIZATION:");

  console.log("  🎯 Key DOM Performance Principles:");

  // ❌ BAD: Multiple DOM queries and updates
  function badDOMPractices() {
    // Repeated queries
    for (let i = 0; i < 100; i++) {
      const element = document.getElementById("myElement");
      if (element) {
        element.style.left = i + "px";
      }
    }

    // Force layout thrashing
    const elements = document.querySelectorAll(".item");
    elements.forEach((el) => {
      el.style.width = "200px"; // Write
      console.log(el.offsetWidth); // Read (forces layout)
    });
  }

  // ✅ GOOD: Optimize DOM operations
  function goodDOMPractices() {
    // Cache DOM queries
    const element = document.getElementById("myElement");
    if (element) {
      for (let i = 0; i < 100; i++) {
        element.style.left = i + "px";
      }
    }

    // Batch DOM updates
    const elements = document.querySelectorAll(".item");

    // Read phase
    const widths = Array.from(elements).map((el) => el.offsetWidth);

    // Write phase
    elements.forEach((el, index) => {
      el.style.width = widths[index] + 50 + "px";
    });
  }

  // ✅ BEST: Use DocumentFragment for bulk operations
  function bestDOMPractices() {
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < 1000; i++) {
      const div = document.createElement("div");
      div.textContent = `Item ${i}`;
      fragment.appendChild(div);
    }

    // Single DOM operation
    const container = document.getElementById("container");
    if (container) {
      container.appendChild(fragment);
    }
  }

  console.log("     ❌ Multiple DOM queries and layout thrashing");
  console.log("     ✅ Cache queries and batch read/write operations");
  console.log("     🚀 Use DocumentFragment for bulk insertions");
  console.log("     💡 Minimize layout, paint, and composite operations");

  // Virtual scrolling concept
  console.log("\n  📜 Virtual Scrolling Pattern:");

  class VirtualList {
    constructor(container, itemHeight, items) {
      this.container = container;
      this.itemHeight = itemHeight;
      this.items = items;
      this.visibleStart = 0;
      this.visibleEnd = 0;
      this.setup();
    }

    setup() {
      const containerHeight = this.container.clientHeight;
      const visibleItems = Math.ceil(containerHeight / this.itemHeight);

      // Only render visible items + buffer
      this.renderVisibleItems(0, visibleItems + 5);
    }

    renderVisibleItems(start, end) {
      // Clear existing content
      this.container.innerHTML = "";

      // Add spacer for scroll position
      const topSpacer = document.createElement("div");
      topSpacer.style.height = start * this.itemHeight + "px";

      // Render visible items
      for (let i = start; i < Math.min(end, this.items.length); i++) {
        const item = document.createElement("div");
        item.style.height = this.itemHeight + "px";
        item.textContent = this.items[i];
        this.container.appendChild(item);
      }

      // Add bottom spacer
      const bottomSpacer = document.createElement("div");
      const remainingItems = Math.max(0, this.items.length - end);
      bottomSpacer.style.height = remainingItems * this.itemHeight + "px";
    }
  }

  console.log("     🚀 Virtual scrolling: Only render visible items");
  console.log("     💡 Essential for large lists (1000+ items)");
}

demonstrateDOMOptimization();

// ========== 7. MEMORY-EFFICIENT PATTERNS ==========

function demonstrateMemoryEfficientPatterns() {
  console.log("\n🧠 MEMORY-EFFICIENT PATTERNS:");

  // Object pooling pattern
  console.log("  🏊 Object Pooling Pattern:");

  class ObjectPool {
    constructor(createFn, resetFn, maxSize = 100) {
      this.createFn = createFn;
      this.resetFn = resetFn;
      this.pool = [];
      this.maxSize = maxSize;
    }

    acquire() {
      if (this.pool.length > 0) {
        return this.pool.pop();
      }
      return this.createFn();
    }

    release(obj) {
      if (this.pool.length < this.maxSize) {
        this.resetFn(obj);
        this.pool.push(obj);
      }
    }
  }

  // Example: Vector2D pool
  const vector2DPool = new ObjectPool(
    () => ({ x: 0, y: 0 }),
    (vec) => {
      vec.x = 0;
      vec.y = 0;
    }
  );

  function useVectorPool() {
    const vectors = [];

    // Acquire vectors from pool
    for (let i = 0; i < 1000; i++) {
      const vec = vector2DPool.acquire();
      vec.x = Math.random() * 100;
      vec.y = Math.random() * 100;
      vectors.push(vec);
    }

    // Use vectors...

    // Release back to pool
    vectors.forEach((vec) => vector2DPool.release(vec));
  }

  console.log("     ✅ Object pooling reduces GC pressure");

  // Flyweight pattern for sharing data
  console.log("\n  🪶 Flyweight Pattern:");

  class CharacterFlyweight {
    constructor(char, font, size) {
      this.char = char;
      this.font = font;
      this.size = size;
    }

    render(x, y, color) {
      // Render character at position with color
      console.log(`Render '${this.char}' at (${x},${y}) in ${color}`);
    }
  }

  class CharacterFactory {
    constructor() {
      this.flyweights = new Map();
    }

    getFlyweight(char, font, size) {
      const key = `${char}-${font}-${size}`;
      if (!this.flyweights.has(key)) {
        this.flyweights.set(key, new CharacterFlyweight(char, font, size));
      }
      return this.flyweights.get(key);
    }
  }

  const charFactory = new CharacterFactory();

  // Share flyweights instead of creating new objects
  function renderText(text) {
    for (let i = 0; i < text.length; i++) {
      const flyweight = charFactory.getFlyweight(text[i], "Arial", 12);
      flyweight.render(i * 10, 0, "black");
    }
  }

  console.log("     ✅ Flyweight pattern shares immutable data");

  // Lazy loading pattern
  console.log("\n  😴 Lazy Loading Pattern:");

  class LazyResource {
    constructor(resourceLoader) {
      this.resourceLoader = resourceLoader;
      this._resource = null;
      this._loaded = false;
    }

    get resource() {
      if (!this._loaded) {
        this._resource = this.resourceLoader();
        this._loaded = true;
      }
      return this._resource;
    }
  }

  const lazyData = new LazyResource(() => {
    console.log("     Loading expensive resource...");
    return new Array(1000000).fill("data");
  });

  console.log("     📦 Lazy resource created (not loaded yet)");
  // Resource only loads when first accessed
  // const data = lazyData.resource;
}

demonstrateMemoryEfficientPatterns();

// ========== 8. ASYNC PERFORMANCE OPTIMIZATION ==========

function demonstrateAsyncOptimization() {
  console.log("\n⚡ ASYNC PERFORMANCE OPTIMIZATION:");

  // ❌ BAD: Sequential async operations
  async function badAsyncPattern() {
    const results = [];
    const urls = ["url1", "url2", "url3", "url4", "url5"];

    for (const url of urls) {
      const response = await fetch(url); // Sequential - slow!
      results.push(await response.json());
    }

    return results;
  }

  // ✅ GOOD: Parallel async operations
  async function goodAsyncPattern() {
    const urls = ["url1", "url2", "url3", "url4", "url5"];

    const promises = urls.map(async (url) => {
      const response = await fetch(url);
      return response.json();
    });

    return Promise.all(promises);
  }

  // ✅ BEST: Controlled concurrency
  async function bestAsyncPattern() {
    const urls = ["url1", "url2", "url3", "url4", "url5"];
    const concurrencyLimit = 3;

    async function processBatch(batch) {
      return Promise.all(
        batch.map(async (url) => {
          const response = await fetch(url);
          return response.json();
        })
      );
    }

    const results = [];
    for (let i = 0; i < urls.length; i += concurrencyLimit) {
      const batch = urls.slice(i, i + concurrencyLimit);
      const batchResults = await processBatch(batch);
      results.push(...batchResults);
    }

    return results;
  }

  console.log("  🔬 Async Optimization Patterns:");
  console.log("     ❌ Sequential: Slow, blocks on each operation");
  console.log("     ✅ Parallel: Fast, but may overwhelm server");
  console.log("     🚀 Controlled: Balanced concurrency");

  // Debouncing and throttling
  console.log("\n  ⏱️ Debouncing & Throttling:");

  function debounce(func, delay) {
    let timeoutId;
    return function (...args) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
  }

  function throttle(func, limit) {
    let inThrottle;
    return function (...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  }

  // Example usage
  const debouncedSearch = debounce((query) => {
    console.log(`Searching for: ${query}`);
  }, 300);

  const throttledScroll = throttle(() => {
    console.log("Scroll event handled");
  }, 100);

  console.log("     💡 Debounce: Wait for pause in events");
  console.log("     💡 Throttle: Limit event frequency");

  // Request batching
  console.log("\n  📦 Request Batching:");

  class RequestBatcher {
    constructor(batchProcessor, batchSize = 10, maxWait = 100) {
      this.batchProcessor = batchProcessor;
      this.batchSize = batchSize;
      this.maxWait = maxWait;
      this.queue = [];
      this.timeoutId = null;
    }

    add(request) {
      return new Promise((resolve, reject) => {
        this.queue.push({ request, resolve, reject });

        if (this.queue.length >= this.batchSize) {
          this.processBatch();
        } else if (!this.timeoutId) {
          this.timeoutId = setTimeout(() => this.processBatch(), this.maxWait);
        }
      });
    }

    async processBatch() {
      if (this.queue.length === 0) return;

      const currentBatch = this.queue.splice(0, this.batchSize);
      clearTimeout(this.timeoutId);
      this.timeoutId = null;

      try {
        const requests = currentBatch.map((item) => item.request);
        const results = await this.batchProcessor(requests);

        currentBatch.forEach((item, index) => {
          item.resolve(results[index]);
        });
      } catch (error) {
        currentBatch.forEach((item) => item.reject(error));
      }
    }
  }

  console.log("     ✅ Batch small requests into larger ones");
  console.log("     💡 Reduces network overhead and server load");
}

demonstrateAsyncOptimization();

/*
🎯 PERFORMANCE OPTIMIZATION SUMMARY:
====================================

🧮 **Algorithm Optimization**:
   - Choose appropriate data structures (Map vs Object)
   - Optimize time complexity (avoid O(n²) when possible)
   - Use efficient search and sort algorithms

🔄 **Loop Optimization**:
   - Cache array length
   - Use appropriate loop types
   - Consider loop unrolling for hot paths
   - Prefer for loops over forEach for simple operations

🔤 **String Optimization**:
   - Use Array.join() over string concatenation
   - Use template literals for complex strings
   - Implement StringBuilder for heavy string building

📦 **Object & Array Optimization**:
   - Pre-allocate arrays when size is known
   - Use Map for dynamic keys
   - Avoid delete operator (use null instead)
   - Consider typed arrays for numeric data

🔧 **Function Optimization**:
   - Implement memoization for expensive pure functions
   - Use function pooling for hot paths
   - Avoid function creation in loops

🌐 **DOM Optimization**:
   - Cache DOM queries
   - Batch read/write operations
   - Use DocumentFragment for bulk operations
   - Implement virtual scrolling for large lists

🧠 **Memory Patterns**:
   - Object pooling for frequent allocations
   - Flyweight pattern for shared data
   - Lazy loading for expensive resources
   - WeakMap/WeakSet for temporary associations

⚡ **Async Optimization**:
   - Use Promise.all() for parallel operations
   - Implement controlled concurrency
   - Debounce/throttle high-frequency events
   - Batch small requests

📊 **Measurement & Monitoring**:
   - Use console.time() for quick benchmarks
   - Profile with browser DevTools
   - Monitor memory usage in production
   - Set up performance budgets

🚀 **Best Practices**:
======================
1. Measure before optimizing (avoid premature optimization)
2. Focus on algorithmic improvements first
3. Optimize the critical path
4. Consider user-perceived performance
5. Use appropriate data structures
6. Minimize garbage collection pressure
7. Batch DOM operations
8. Implement efficient caching strategies
9. Use Web Workers for CPU-intensive tasks
10. Monitor real-world performance metrics
*/
