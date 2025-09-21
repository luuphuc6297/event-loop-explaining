/*
💧 MEMORY LEAKS & PREVENTION STRATEGIES
=======================================

Memory Leak là tình trạng bộ nhớ được cấp phát nhưng không được giải phóng,
dẫn đến việc ứng dụng tiêu thụ ngày càng nhiều RAM.
*/

console.log("💧 MEMORY LEAKS PREVENTION");
console.log("===========================");

// ========== 1. GLOBAL VARIABLES LEAK ==========

function demonstrateGlobalVariableLeak() {
  console.log("\n🌍 GLOBAL VARIABLES MEMORY LEAK:");

  // ❌ BAD: Accidental global variables
  function badFunction() {
    // Forgot 'var', 'let', 'const' - creates global variable!
    accidentalGlobal = new Array(1000000).fill("leak data");

    // Another common mistake
    this.anotherGlobal = { massive: new Array(1000000).fill("more leak") };
  }

  // ✅ GOOD: Proper variable declaration
  function goodFunction() {
    const localVariable = new Array(1000000).fill("safe data");
    const properThis = { data: new Array(1000000).fill("also safe") };

    // These will be garbage collected when function ends
  }

  console.log("  ❌ accidentalGlobal created without declaration");
  console.log("  ❌ this.anotherGlobal creates global property");
  console.log("  ✅ Local variables are properly scoped");

  // Cleanup globals if they exist
  if (typeof accidentalGlobal !== "undefined") {
    accidentalGlobal = null;
  }
  if (typeof anotherGlobal !== "undefined") {
    anotherGlobal = null;
  }
}

demonstrateGlobalVariableLeak();

// ========== 2. EVENT LISTENERS LEAK ==========

function demonstrateEventListenerLeak() {
  console.log("\n🖱️ EVENT LISTENERS MEMORY LEAK:");

  // ❌ BAD: Event listeners not removed
  class BadComponent {
    constructor() {
      this.data = new Array(100000).fill("component data");
      this.handleClick = this.handleClick.bind(this);

      // Add event listener but never remove
      if (typeof document !== "undefined") {
        document.addEventListener("click", this.handleClick);
      }
    }

    handleClick() {
      console.log("Clicked!", this.data.length);
    }

    // Missing cleanup method!
  }

  // ✅ GOOD: Proper event listener management
  class GoodComponent {
    constructor() {
      this.data = new Array(100000).fill("component data");
      this.handleClick = this.handleClick.bind(this);

      if (typeof document !== "undefined") {
        document.addEventListener("click", this.handleClick);
      }
    }

    handleClick() {
      console.log("Clicked!", this.data.length);
    }

    // Proper cleanup
    destroy() {
      if (typeof document !== "undefined") {
        document.removeEventListener("click", this.handleClick);
      }
      this.data = null;
    }
  }

  console.log("  ❌ BadComponent: Event listener keeps component alive");
  console.log("  ✅ GoodComponent: Proper cleanup with destroy()");

  // Demonstrate the leak
  const components = [];
  for (let i = 0; i < 10; i++) {
    components.push(new GoodComponent());
  }

  // Cleanup
  components.forEach((comp) => comp.destroy());
  console.log("  🧹 All components properly cleaned up");
}

demonstrateEventListenerLeak();

// ========== 3. TIMERS & INTERVALS LEAK ==========

function demonstrateTimersLeak() {
  console.log("\n⏰ TIMERS & INTERVALS MEMORY LEAK:");

  // ❌ BAD: Timers not cleared
  class BadTimer {
    constructor() {
      this.data = new Array(100000).fill("timer data");

      // Set interval but never clear
      this.intervalId = setInterval(() => {
        console.log("Timer tick with data:", this.data.length);
      }, 1000);

      // Set timeout that references this
      this.timeoutId = setTimeout(() => {
        this.processData();
      }, 5000);
    }

    processData() {
      console.log("Processing large data:", this.data.length);
    }

    // Missing cleanup!
  }

  // ✅ GOOD: Proper timer management
  class GoodTimer {
    constructor() {
      this.data = new Array(100000).fill("timer data");
      this.isDestroyed = false;

      this.intervalId = setInterval(() => {
        if (!this.isDestroyed) {
          console.log("Timer tick with data:", this.data.length);
        }
      }, 1000);

      this.timeoutId = setTimeout(() => {
        if (!this.isDestroyed) {
          this.processData();
        }
      }, 5000);
    }

    processData() {
      console.log("Processing large data:", this.data.length);
    }

    destroy() {
      this.isDestroyed = true;

      if (this.intervalId) {
        clearInterval(this.intervalId);
        this.intervalId = null;
      }

      if (this.timeoutId) {
        clearTimeout(this.timeoutId);
        this.timeoutId = null;
      }

      this.data = null;
    }
  }

  console.log("  ❌ BadTimer: Timers keep object alive indefinitely");
  console.log("  ✅ GoodTimer: Proper timer cleanup");

  // Create and cleanup timer
  const timer = new GoodTimer();
  setTimeout(() => {
    timer.destroy();
    console.log("  🧹 Timer properly destroyed");
  }, 2000);
}

demonstrateTimersLeak();

// ========== 4. CLOSURES MEMORY LEAK ==========

function demonstrateClosuresLeak() {
  console.log("\n🔒 CLOSURES MEMORY LEAK:");

  // ❌ BAD: Closure captures unnecessary large objects
  function createLeakyClosure() {
    const largeData = new Array(1000000).fill("massive data");
    const smallData = "tiny";
    const config = { setting: "value" };

    // This closure captures ALL variables in scope
    return function leakyFunction() {
      return smallData; // Only uses smallData but keeps everything alive!
    };
  }

  // ✅ GOOD: Minimize closure capture
  function createOptimizedClosure() {
    const largeData = new Array(1000000).fill("massive data");
    const smallData = "tiny";
    const config = { setting: "value" };

    // Process and extract only what we need
    const processedData = smallData.toUpperCase();

    // Clear large references
    largeData.length = 0; // Clear array

    return function optimizedFunction() {
      return processedData; // Only captures what's needed
    };
  }

  // ✅ BETTER: Use parameters to limit capture
  function createParameterizedClosure(smallValue) {
    return function (input) {
      return smallValue + input;
    };
  }

  console.log("  ❌ Leaky closure captures all scope variables");
  console.log("  ✅ Optimized closure minimizes captures");
  console.log("  ✅ Parameterized closures are even safer");

  // Demonstrate
  const leakyFn = createLeakyClosure();
  const optimizedFn = createOptimizedClosure();
  const paramFn = createParameterizedClosure("prefix:");

  console.log("  📊 All closures created for comparison");
}

demonstrateClosuresLeak();

// ========== 5. DOM REFERENCES LEAK ==========

function demonstrateDOMReferencesLeak() {
  console.log("\n🌐 DOM REFERENCES MEMORY LEAK:");

  // ❌ BAD: Keeping DOM references
  class BadDOMManager {
    constructor() {
      this.elements = new Map();
      this.cache = new Map();
    }

    cacheElement(id) {
      if (typeof document !== "undefined") {
        const element = document.getElementById(id);
        if (element) {
          // Store direct DOM reference - LEAK!
          this.elements.set(id, element);

          // Store more data associated with element
          this.cache.set(element, {
            data: new Array(10000).fill("element data"),
            timestamp: Date.now(),
          });
        }
      }
    }

    // If element is removed from DOM but we keep reference,
    // the entire DOM subtree stays in memory!
  }

  // ✅ GOOD: Avoid direct DOM references
  class GoodDOMManager {
    constructor() {
      this.elementData = new Map(); // Use IDs, not elements
      this.observer = null;
    }

    cacheElementData(id, data) {
      // Store by ID, not element reference
      this.elementData.set(id, {
        data: data,
        timestamp: Date.now(),
      });
    }

    getElementData(id) {
      return this.elementData.get(id);
    }

    // Use MutationObserver to clean up when elements removed
    setupCleanup() {
      if (typeof MutationObserver !== "undefined") {
        this.observer = new MutationObserver((mutations) => {
          mutations.forEach((mutation) => {
            mutation.removedNodes.forEach((node) => {
              if (node.id && this.elementData.has(node.id)) {
                this.elementData.delete(node.id);
              }
            });
          });
        });

        if (typeof document !== "undefined") {
          this.observer.observe(document.body, {
            childList: true,
            subtree: true,
          });
        }
      }
    }

    destroy() {
      if (this.observer) {
        this.observer.disconnect();
      }
      this.elementData.clear();
    }
  }

  console.log("  ❌ BadDOMManager: Direct DOM references create leaks");
  console.log("  ✅ GoodDOMManager: Use IDs and MutationObserver");
}

demonstrateDOMReferencesLeak();

// ========== 6. CACHE WITHOUT LIMITS LEAK ==========

function demonstrateUnlimitedCacheLeak() {
  console.log("\n💾 UNLIMITED CACHE MEMORY LEAK:");

  // ❌ BAD: Cache without size limits
  class BadCache {
    constructor() {
      this.cache = new Map();
    }

    set(key, value) {
      // Never removes old entries - grows forever!
      this.cache.set(key, {
        value: value,
        data: new Array(1000).fill("cache data"),
        timestamp: Date.now(),
      });
    }

    get(key) {
      return this.cache.get(key);
    }
  }

  // ✅ GOOD: LRU Cache with size limits
  class GoodLRUCache {
    constructor(maxSize = 100) {
      this.maxSize = maxSize;
      this.cache = new Map();
    }

    set(key, value) {
      // Remove oldest if at capacity
      if (this.cache.size >= this.maxSize) {
        const firstKey = this.cache.keys().next().value;
        this.cache.delete(firstKey);
      }

      // Remove if exists (to update position)
      if (this.cache.has(key)) {
        this.cache.delete(key);
      }

      this.cache.set(key, {
        value: value,
        data: new Array(1000).fill("cache data"),
        timestamp: Date.now(),
      });
    }

    get(key) {
      if (this.cache.has(key)) {
        // Move to end (most recently used)
        const value = this.cache.get(key);
        this.cache.delete(key);
        this.cache.set(key, value);
        return value;
      }
      return undefined;
    }

    clear() {
      this.cache.clear();
    }
  }

  console.log("  ❌ BadCache: Grows without bounds");
  console.log("  ✅ GoodLRUCache: Self-limiting with LRU eviction");

  // Demonstrate the difference
  const badCache = new BadCache();
  const goodCache = new GoodLRUCache(10);

  // Fill caches
  for (let i = 0; i < 20; i++) {
    badCache.set(`key${i}`, `value${i}`);
    goodCache.set(`key${i}`, `value${i}`);
  }

  console.log(`  📊 BadCache size: ${badCache.cache.size} (keeps growing)`);
  console.log(`  📊 GoodCache size: ${goodCache.cache.size} (limited to 10)`);

  goodCache.clear();
}

demonstrateUnlimitedCacheLeak();

// ========== 7. MEMORY LEAK DETECTION TOOLS ==========

function demonstrateLeakDetection() {
  console.log("\n🔍 MEMORY LEAK DETECTION TOOLS:");

  console.log("  🛠️ Browser Tools:");
  console.log("     - Chrome DevTools → Memory tab");
  console.log("     - Firefox DevTools → Memory tab");
  console.log("     - Take heap snapshots");
  console.log("     - Record allocation timeline");

  console.log("  🛠️ Node.js Tools:");
  console.log("     - process.memoryUsage()");
  console.log("     - --inspect flag for DevTools");
  console.log("     - clinic.js for performance analysis");
  console.log("     - memwatch-next for monitoring");

  // Simple memory monitoring
  if (typeof process !== "undefined" && process.memoryUsage) {
    const usage = process.memoryUsage();
    console.log("  📊 Current memory usage:");
    console.log(`     RSS: ${(usage.rss / 1024 / 1024).toFixed(2)} MB`);
    console.log(
      `     Heap Used: ${(usage.heapUsed / 1024 / 1024).toFixed(2)} MB`
    );
    console.log(
      `     Heap Total: ${(usage.heapTotal / 1024 / 1024).toFixed(2)} MB`
    );
    console.log(
      `     External: ${(usage.external / 1024 / 1024).toFixed(2)} MB`
    );
  }

  console.log("  💡 Detection Strategies:");
  console.log("     - Monitor memory usage over time");
  console.log("     - Look for consistently growing heap");
  console.log("     - Compare heap snapshots");
  console.log("     - Profile object allocations");
}

demonstrateLeakDetection();

/*
🎯 MEMORY LEAK PREVENTION CHECKLIST:
====================================

✅ **Global Variables**:
   - Use 'use strict' mode
   - Declare all variables properly
   - Avoid accidental globals

✅ **Event Listeners**:
   - Always removeEventListener
   - Use AbortController for complex cleanup
   - Consider WeakMap for temporary associations

✅ **Timers**:
   - Clear all setTimeout/setInterval
   - Set flags to prevent callback execution
   - Use cleanup methods in classes

✅ **Closures**:
   - Minimize variable capture
   - Clear large objects in outer scope
   - Use parameters instead of closure capture when possible

✅ **DOM References**:
   - Don't store direct DOM element references
   - Use element IDs instead
   - Implement MutationObserver for cleanup

✅ **Caches**:
   - Implement size limits
   - Use LRU or TTL eviction strategies
   - Provide manual clear methods

✅ **General Best Practices**:
   - Null out references when done
   - Implement destroy/cleanup methods
   - Use WeakMap/WeakSet for temporary associations
   - Monitor memory usage in production
   - Regular heap snapshot analysis

🚨 **Common Leak Patterns to Avoid**:
=====================================
- Forgotten event listeners
- Unceared timers/intervals
- Closures capturing large objects
- DOM element references
- Unbounded caches
- Global variable accumulation
- Circular references (old browsers)
*/
