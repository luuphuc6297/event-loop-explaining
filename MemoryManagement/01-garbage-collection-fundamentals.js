/*
🗑️ GARBAGE COLLECTION FUNDAMENTALS
===================================

Garbage Collection (GC) là cơ chế tự động giải phóng bộ nhớ của các object
không còn được tham chiếu trong JavaScript.
*/

console.log('🧠 GARBAGE COLLECTION CONCEPTS');
console.log('================================');

// ========== 1. REFERENCE COUNTING (Cơ chế cũ) ==========
/*
Reference Counting: Đếm số lượng reference đến object
❌ VẤN ĐỀ: Không xử lý được circular references
*/

function demonstrateCircularReference() {
  console.log('\n🔄 CIRCULAR REFERENCE PROBLEM:');
  
  function createCircularRef() {
    const objA = { name: 'Object A' };
    const objB = { name: 'Object B' };
    
    // Tạo circular reference
    objA.ref = objB;
    objB.ref = objA;
    
    console.log('  ✅ Created circular reference between objA and objB');
    console.log('  ⚠️  With old Reference Counting: Memory leak!');
    
    // Khi function kết thúc, objA và objB vẫn reference lẫn nhau
    // Reference counting sẽ không thu hồi được memory
  }
  
  createCircularRef();
  // objA và objB không accessible từ đây nhưng vẫn reference nhau
}

demonstrateCircularReference();

// ========== 2. MARK AND SWEEP (Cơ chế hiện tại) ==========
/*
Mark and Sweep Algorithm:
1. MARK: Đánh dấu tất cả objects có thể reach được từ root
2. SWEEP: Xóa tất cả objects không được đánh dấu
*/

function demonstrateMarkAndSweep() {
  console.log('\n🎯 MARK AND SWEEP ALGORITHM:');
  
  // Root references (global variables, stack variables)
  let rootObject = {
    name: 'Root Object',
    data: new Array(1000).fill('data')
  };
  
  let childObject = {
    name: 'Child Object',
    parent: rootObject
  };
  
  rootObject.child = childObject;
  
  console.log('  ✅ Objects created and referenced');
  
  // Simulate some work
  for (let i = 0; i < 1000; i++) {
    let tempObj = { id: i, data: rootObject };
    // tempObj sẽ bị GC sau mỗi iteration
  }
  
  console.log('  ✅ Temporary objects created and collected');
  
  // Clear references
  rootObject = null;
  childObject = null;
  
  console.log('  ✅ Root references cleared - objects eligible for GC');
  console.log('  🗑️  GC will collect both objects despite circular ref');
}

demonstrateMarkAndSweep();

// ========== 3. GENERATIONAL GARBAGE COLLECTION ==========
/*
Modern JS engines sử dụng Generational GC:
- Young Generation: Objects mới tạo (thu hồi thường xuyên)
- Old Generation: Objects tồn tại lâu (thu hồi ít hơn)
*/

function demonstrateGenerationalGC() {
  console.log('\n👶 GENERATIONAL GARBAGE COLLECTION:');
  
  // Young generation objects (short-lived)
  function createShortLivedObjects() {
    for (let i = 0; i < 10000; i++) {
      const tempObj = {
        id: i,
        data: new Array(100).fill(i),
        timestamp: Date.now()
      };
      // Các object này sẽ nhanh chóng vào young generation GC
    }
    console.log('  🚀 Created 10,000 short-lived objects (Young Generation)');
  }
  
  // Old generation objects (long-lived)
  const longLivedCache = new Map();
  
  function createLongLivedObjects() {
    for (let i = 0; i < 1000; i++) {
      longLivedCache.set(`key${i}`, {
        id: i,
        data: new Array(100).fill(i),
        createdAt: Date.now()
      });
    }
    console.log('  🏠 Created 1,000 long-lived objects (Old Generation)');
  }
  
  createShortLivedObjects();
  createLongLivedObjects();
  
  console.log('  📊 Young Generation GC: Frequent, fast');
  console.log('  📊 Old Generation GC: Less frequent, slower');
}

demonstrateGenerationalGC();

// ========== 4. GC TRIGGERS & MONITORING ==========

function demonstrateGCMonitoring() {
  console.log('\n📊 GC MONITORING & TRIGGERS:');
  
  // Memory usage before
  if (typeof process !== 'undefined' && process.memoryUsage) {
    const memBefore = process.memoryUsage();
    console.log('  📈 Memory before allocation:');
    console.log(`     Heap Used: ${(memBefore.heapUsed / 1024 / 1024).toFixed(2)} MB`);
    console.log(`     Heap Total: ${(memBefore.heapTotal / 1024 / 1024).toFixed(2)} MB`);
  }
  
  // Allocate large objects
  const largeObjects = [];
  for (let i = 0; i < 1000; i++) {
    largeObjects.push({
      id: i,
      data: new Array(1000).fill('large data chunk'),
      buffer: new ArrayBuffer(10000)
    });
  }
  
  console.log('  🔥 Allocated large objects');
  
  // Force GC if available (Node.js với --expose-gc flag)
  if (typeof global !== 'undefined' && global.gc) {
    global.gc();
    console.log('  🗑️  Forced garbage collection');
  } else {
    console.log('  ⚠️  GC not exposed (run with --expose-gc for manual GC)');
  }
  
  // Memory usage after
  if (typeof process !== 'undefined' && process.memoryUsage) {
    const memAfter = process.memoryUsage();
    console.log('  📈 Memory after allocation:');
    console.log(`     Heap Used: ${(memAfter.heapUsed / 1024 / 1024).toFixed(2)} MB`);
    console.log(`     Heap Total: ${(memAfter.heapTotal / 1024 / 1024).toFixed(2)} MB`);
  }
  
  // Clear references
  largeObjects.length = 0;
  console.log('  ✅ Cleared large object references');
}

demonstrateGCMonitoring();

// ========== 5. GC OPTIMIZATION STRATEGIES ==========

function demonstrateGCOptimization() {
  console.log('\n⚡ GC OPTIMIZATION STRATEGIES:');
  
  // Strategy 1: Object pooling
  console.log('  🏊 Strategy 1: Object Pooling');
  class ObjectPool {
    constructor() {
      this.pool = [];
    }
    
    acquire() {
      return this.pool.pop() || { reset: () => {} };
    }
    
    release(obj) {
      obj.reset();
      this.pool.push(obj);
    }
  }
  
  const pool = new ObjectPool();
  console.log('     ✅ Object pool created to reduce GC pressure');
  
  // Strategy 2: Avoiding temporary objects
  console.log('  🎯 Strategy 2: Avoid Temporary Objects');
  
  // ❌ Bad: Creates many temporary objects
  function badStringConcat(arr) {
    let result = '';
    for (const item of arr) {
      result += item + ', '; // Creates new string each time
    }
    return result;
  }
  
  // ✅ Good: Uses array join
  function goodStringConcat(arr) {
    return arr.join(', ');
  }
  
  const testArray = new Array(1000).fill(0).map((_, i) => `item${i}`);
  
  console.time('     Bad concat (many temp objects)');
  badStringConcat(testArray);
  console.timeEnd('     Bad concat (many temp objects)');
  
  console.time('     Good concat (fewer temp objects)');
  goodStringConcat(testArray);
  console.timeEnd('     Good concat (fewer temp objects)');
  
  // Strategy 3: Appropriate data structures
  console.log('  📚 Strategy 3: Choose Appropriate Data Structures');
  console.log('     - Use typed arrays for numeric data');
  console.log('     - Use Map/Set instead of objects for dynamic keys');
  console.log('     - Use WeakMap/WeakSet for temporary associations');
}

demonstrateGCOptimization();

// ========== 6. COMMON GC SCENARIOS ==========

function demonstrateCommonScenarios() {
  console.log('\n🎪 COMMON GC SCENARIOS:');
  
  // Scenario 1: DOM event listeners
  console.log('  🖱️  Scenario 1: DOM Event Listeners');
  console.log('     ❌ Bad: element.onclick = handler (strong reference)');
  console.log('     ✅ Good: element.addEventListener + removeEventListener');
  
  // Scenario 2: Timers
  console.log('  ⏰ Scenario 2: Timers and Intervals');
  console.log('     ❌ Bad: Forgot to clear setTimeout/setInterval');
  console.log('     ✅ Good: Always clear timers when done');
  
  // Scenario 3: Closures
  console.log('  🔒 Scenario 3: Closures');
  console.log('     ⚠️  Closures keep outer scope variables alive');
  console.log('     💡 Tip: Be mindful of what closures capture');
  
  // Example of problematic closure
  function createProblematicClosure() {
    const largeData = new Array(1000000).fill('data'); // Large array
    const smallData = 'small';
    
    return function() {
      return smallData; // Only uses smallData but keeps largeData alive!
    };
  }
  
  // Better version
  function createOptimizedClosure() {
    const largeData = new Array(1000000).fill('data');
    const smallData = 'small';
    
    // Process and clear large data
    largeData.length = 0; // Clear reference
    
    return function() {
      return smallData;
    };
  }
  
  console.log('     📊 Closure example demonstrates memory retention');
}

demonstrateCommonScenarios();

/*
🎯 KEY TAKEAWAYS:
================

1. **Modern GC Algorithm**: Mark and Sweep (không bị circular reference)
2. **Generational GC**: Young generation (thường xuyên) vs Old generation (ít hơn)
3. **GC Triggers**: Heap size thresholds, allocation pressure
4. **Optimization**: Object pooling, avoid temps, appropriate data structures
5. **Common Issues**: DOM listeners, timers, closures holding large objects

🔧 BEST PRACTICES:
==================
- Null out references when done
- Use object pooling for frequent allocations
- Choose right data structures (Map vs Object)
- Clear event listeners and timers
- Be mindful of closure captures
- Use weak references when appropriate
*/ 