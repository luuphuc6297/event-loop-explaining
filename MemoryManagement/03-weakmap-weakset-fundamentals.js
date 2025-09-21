/*
💪 WEAKMAP & WEAKSET FUNDAMENTALS
=================================

WeakMap và WeakSet là collections với "weak references" - không ngăn cản
garbage collection của keys/values. Chúng giúp tránh memory leaks hiệu quả.
*/

console.log('💪 WEAKMAP & WEAKSET CONCEPTS');
console.log('==============================');

// ========== 1. WEAKMAP BASICS ==========

function demonstrateWeakMapBasics() {
  console.log('\n🗺️ WEAKMAP FUNDAMENTALS:');
  
  // WeakMap chỉ accept objects làm keys
  const weakMap = new WeakMap();
  const regularMap = new Map();
  
  // Create objects to use as keys
  let obj1 = { name: 'Object 1' };
  let obj2 = { name: 'Object 2' };
  let obj3 = { name: 'Object 3' };
  
  // Set values
  weakMap.set(obj1, 'data for obj1');
  weakMap.set(obj2, 'data for obj2');
  
  regularMap.set(obj1, 'data for obj1');
  regularMap.set(obj2, 'data for obj2');
  
  console.log('  ✅ Both maps populated with object keys');
  console.log(`  📊 WeakMap has obj1: ${weakMap.has(obj1)}`);
  console.log(`  📊 RegularMap has obj1: ${regularMap.has(obj1)}`);
  
  // Remove reference to obj1
  obj1 = null;
  
  console.log('  🗑️ obj1 reference set to null');
  console.log('  💡 In WeakMap: obj1 can be garbage collected');
  console.log('  ⚠️  In RegularMap: obj1 is kept alive by map reference');
  
  // WeakMap properties
  console.log('\n  🔧 WeakMap characteristics:');
  console.log('     - Keys must be objects');
  console.log('     - No size property');
  console.log('     - No iteration methods (forEach, keys, values)');
  console.log('     - Keys are garbage collected when no other references exist');
  
  // Cleanup
  obj2 = null;
  obj3 = null;
  regularMap.clear();
}

demonstrateWeakMapBasics();

// ========== 2. WEAKMAP USE CASES ==========

function demonstrateWeakMapUseCases() {
  console.log('\n🎯 WEAKMAP USE CASES:');
  
  // Use Case 1: Private data storage
  console.log('  📦 Use Case 1: Private Data Storage');
  
  const privateData = new WeakMap();
  
  class User {
    constructor(name, email, password) {
      // Store sensitive data in WeakMap
      privateData.set(this, {
        password: password,
        internalId: Math.random(),
        metadata: { created: Date.now() }
      });
      
      // Public properties
      this.name = name;
      this.email = email;
    }
    
    getPassword() {
      return privateData.get(this)?.password;
    }
    
    updatePassword(newPassword) {
      const data = privateData.get(this);
      if (data) {
        data.password = newPassword;
      }
    }
  }
  
  let user = new User('John', 'john@email.com', 'secret123');
  console.log(`     User created: ${user.name}`);
  console.log(`     Password accessible: ${!!user.getPassword()}`);
  console.log(`     Direct access to password: ${user.password}`); // undefined
  
  // When user is destroyed, private data is automatically cleaned up
  user = null;
  console.log('     ✅ User destroyed, private data eligible for GC');
  
  // Use Case 2: DOM element metadata
  console.log('\n  🌐 Use Case 2: DOM Element Metadata');
  
  const elementMetadata = new WeakMap();
  
  function attachMetadata(element, data) {
    elementMetadata.set(element, {
      ...data,
      attachedAt: Date.now()
    });
  }
  
  function getMetadata(element) {
    return elementMetadata.get(element);
  }
  
  // Simulate DOM elements
  let mockElement1 = { tagName: 'DIV', id: 'element1' };
  let mockElement2 = { tagName: 'SPAN', id: 'element2' };
  
  attachMetadata(mockElement1, { component: 'Header', props: { title: 'Main' } });
  attachMetadata(mockElement2, { component: 'Button', props: { text: 'Click' } });
  
  console.log(`     Element1 metadata: ${JSON.stringify(getMetadata(mockElement1))}`);
  
  // When element is removed from DOM, metadata is automatically cleaned
  mockElement1 = null;
  console.log('     ✅ Element removed, metadata eligible for GC');
  
  // Use Case 3: Object tracking without interfering
  console.log('\n  📊 Use Case 3: Object Tracking');
  
  const objectStats = new WeakMap();
  
  function trackObject(obj, stats) {
    objectStats.set(obj, {
      accessCount: 0,
      lastAccessed: Date.now(),
      ...stats
    });
  }
  
  function incrementAccess(obj) {
    const stats = objectStats.get(obj);
    if (stats) {
      stats.accessCount++;
      stats.lastAccessed = Date.now();
    }
  }
  
  let trackedObj = { data: 'important data' };
  trackObject(trackedObj, { type: 'important' });
  incrementAccess(trackedObj);
  incrementAccess(trackedObj);
  
  console.log(`     Tracked object access count: ${objectStats.get(trackedObj)?.accessCount}`);
  
  trackedObj = null;
  console.log('     ✅ Tracked object destroyed, stats eligible for GC');
}

demonstrateWeakMapUseCases();

// ========== 3. WEAKSET BASICS ==========

function demonstrateWeakSetBasics() {
  console.log('\n🎭 WEAKSET FUNDAMENTALS:');
  
  const weakSet = new WeakSet();
  const regularSet = new Set();
  
  let obj1 = { name: 'Object 1' };
  let obj2 = { name: 'Object 2' };
  let obj3 = { name: 'Object 3' };
  
  // Add objects
  weakSet.add(obj1);
  weakSet.add(obj2);
  
  regularSet.add(obj1);
  regularSet.add(obj2);
  
  console.log('  ✅ Both sets populated with objects');
  console.log(`  📊 WeakSet has obj1: ${weakSet.has(obj1)}`);
  console.log(`  📊 RegularSet has obj1: ${regularSet.has(obj1)}`);
  console.log(`  📊 RegularSet size: ${regularSet.size}`);
  console.log('  📊 WeakSet size: No size property available');
  
  // Remove reference
  obj1 = null;
  
  console.log('\n  🗑️ obj1 reference set to null');
  console.log('  💡 In WeakSet: obj1 can be garbage collected');
  console.log('  ⚠️  In RegularSet: obj1 is kept alive');
  
  console.log('\n  🔧 WeakSet characteristics:');
  console.log('     - Only objects can be added');
  console.log('     - No size property');
  console.log('     - No iteration methods');
  console.log('     - Objects are GC when no other references exist');
  
  // Cleanup
  obj2 = null;
  obj3 = null;
  regularSet.clear();
}

demonstrateWeakSetBasics();

// ========== 4. WEAKSET USE CASES ==========

function demonstrateWeakSetUseCases() {
  console.log('\n🎯 WEAKSET USE CASES:');
  
  // Use Case 1: Object state tracking
  console.log('  🏷️ Use Case 1: Object State Tracking');
  
  const processedObjects = new WeakSet();
  const activeObjects = new WeakSet();
  
  class DataProcessor {
    process(obj) {
      if (processedObjects.has(obj)) {
        console.log('     ⚠️  Object already processed');
        return;
      }
      
      // Mark as being processed
      activeObjects.add(obj);
      
      // Simulate processing
      console.log(`     🔄 Processing object: ${obj.id}`);
      
      // Mark as processed
      processedObjects.add(obj);
      activeObjects.delete(obj);
    }
    
    isProcessed(obj) {
      return processedObjects.has(obj);
    }
    
    isActive(obj) {
      return activeObjects.has(obj);
    }
  }
  
  const processor = new DataProcessor();
  let data1 = { id: 'data1', value: 100 };
  let data2 = { id: 'data2', value: 200 };
  
  processor.process(data1);
  processor.process(data2);
  processor.process(data1); // Already processed
  
  console.log(`     data1 processed: ${processor.isProcessed(data1)}`);
  console.log(`     data1 active: ${processor.isActive(data1)}`);
  
  // When objects are destroyed, they're automatically removed from WeakSet
  data1 = null;
  data2 = null;
  console.log('     ✅ Data objects destroyed, automatically removed from WeakSet');
  
  // Use Case 2: Access control
  console.log('\n  🔐 Use Case 2: Access Control');
  
  const authorizedUsers = new WeakSet();
  const adminUsers = new WeakSet();
  
  class SecurityManager {
    authorize(user) {
      authorizedUsers.add(user);
      console.log(`     ✅ User ${user.name} authorized`);
    }
    
    grantAdmin(user) {
      if (!authorizedUsers.has(user)) {
        throw new Error('User must be authorized first');
      }
      adminUsers.add(user);
      console.log(`     👑 User ${user.name} granted admin`);
    }
    
    isAuthorized(user) {
      return authorizedUsers.has(user);
    }
    
    isAdmin(user) {
      return adminUsers.has(user);
    }
    
    revoke(user) {
      authorizedUsers.delete(user);
      adminUsers.delete(user);
      console.log(`     ❌ User ${user.name} access revoked`);
    }
  }
  
  const security = new SecurityManager();
  let user1 = { name: 'Alice', id: 1 };
  let user2 = { name: 'Bob', id: 2 };
  
  security.authorize(user1);
  security.authorize(user2);
  security.grantAdmin(user1);
  
  console.log(`     Alice is admin: ${security.isAdmin(user1)}`);
  console.log(`     Bob is admin: ${security.isAdmin(user2)}`);
  
  user1 = null; // User object destroyed
  console.log('     ✅ Alice object destroyed, automatically removed from access control');
  
  // Use Case 3: Visited/Seen objects tracking
  console.log('\n  👁️  Use Case 3: Visited Objects Tracking');
  
  const visitedNodes = new WeakSet();
  
  function traverseGraph(node, callback) {
    if (visitedNodes.has(node)) {
      return; // Avoid cycles
    }
    
    visitedNodes.add(node);
    callback(node);
    
    if (node.children) {
      node.children.forEach(child => traverseGraph(child, callback));
    }
  }
  
  // Create a graph structure
  let root = { name: 'root', children: [] };
  let child1 = { name: 'child1', children: [] };
  let child2 = { name: 'child2', children: [] };
  
  root.children.push(child1, child2);
  child1.children.push(child2); // Create potential cycle
  
  console.log('     🌳 Traversing graph:');
  traverseGraph(root, (node) => {
    console.log(`       Visited: ${node.name}`);
  });
  
  // Cleanup
  root = null;
  child1 = null;
  child2 = null;
  console.log('     ✅ Graph destroyed, visited tracking cleaned up');
}

demonstrateWeakSetUseCases();

// ========== 5. WEAK VS STRONG REFERENCES COMPARISON ==========

function demonstrateWeakVsStrongReferences() {
  console.log('\n⚖️ WEAK vs STRONG REFERENCES:');
  
  // Memory leak demonstration with strong references
  console.log('  🔴 Strong References (Map/Set):');
  
  const strongMap = new Map();
  const strongSet = new Set();
  
  function createStrongReferenceLeaks() {
    for (let i = 0; i < 1000; i++) {
      const obj = { id: i, data: new Array(1000).fill('data') };
      strongMap.set(obj, `metadata for ${i}`);
      strongSet.add(obj);
    }
    // Objects remain in memory because Map/Set keep strong references
  }
  
  createStrongReferenceLeaks();
  console.log(`     Map size: ${strongMap.size}`);
  console.log(`     Set size: ${strongSet.size}`);
  console.log('     ⚠️  Objects cannot be garbage collected!');
  
  // No leak with weak references
  console.log('\n  🟢 Weak References (WeakMap/WeakSet):');
  
  const weakMap = new WeakMap();
  const weakSet = new WeakSet();
  
  function createWeakReferences() {
    for (let i = 0; i < 1000; i++) {
      const obj = { id: i, data: new Array(1000).fill('data') };
      weakMap.set(obj, `metadata for ${i}`);
      weakSet.add(obj);
      // obj goes out of scope at end of iteration
      // Objects are eligible for GC immediately
    }
  }
  
  createWeakReferences();
  console.log('     WeakMap/WeakSet populated with 1000 objects');
  console.log('     ✅ Objects eligible for garbage collection immediately');
  
  // Manual cleanup of strong references
  strongMap.clear();
  strongSet.clear();
  console.log('     🧹 Strong references manually cleared');
}

demonstrateWeakVsStrongReferences();

// ========== 6. PERFORMANCE IMPLICATIONS ==========

function demonstratePerformanceImplications() {
  console.log('\n⚡ PERFORMANCE IMPLICATIONS:');
  
  console.log('  📊 WeakMap/WeakSet Performance:');
  console.log('     ✅ No memory leaks');
  console.log('     ✅ Automatic cleanup');
  console.log('     ❌ No iteration capabilities');
  console.log('     ❌ No size property');
  console.log('     ❌ Keys must be objects');
  
  console.log('\n  📊 Map/Set Performance:');
  console.log('     ✅ Full iteration support');
  console.log('     ✅ Size property available');
  console.log('     ✅ Primitive keys allowed (Map)');
  console.log('     ❌ Strong references (potential leaks)');
  console.log('     ❌ Manual cleanup required');
  
  // Performance test
  console.log('\n  🏃 Performance Test:');
  
  const objects = [];
  for (let i = 0; i < 10000; i++) {
    objects.push({ id: i });
  }
  
  // WeakMap performance
  console.time('  WeakMap operations');
  const wm = new WeakMap();
  objects.forEach(obj => wm.set(obj, `data-${obj.id}`));
  objects.forEach(obj => wm.get(obj));
  console.timeEnd('  WeakMap operations');
  
  // Map performance
  console.time('  Map operations');
  const m = new Map();
  objects.forEach(obj => m.set(obj, `data-${obj.id}`));
  objects.forEach(obj => m.get(obj));
  console.timeEnd('  Map operations');
  
  m.clear();
  console.log('     💡 Similar performance, different memory characteristics');
}

demonstratePerformanceImplications();

/*
🎯 WEAKMAP & WEAKSET SUMMARY:
=============================

📋 **WeakMap**:
   - Keys: Objects only
   - Values: Any type
   - Use cases: Private data, metadata, caching
   - GC: Keys are GC'd when no other references exist

📋 **WeakSet**:
   - Values: Objects only
   - Use cases: Object state tracking, access control, visited tracking
   - GC: Values are GC'd when no other references exist

🔧 **When to Use**:
==================
✅ **Use WeakMap/WeakSet when**:
   - Need automatic cleanup
   - Working with temporary object associations
   - Want to avoid memory leaks
   - Don't need iteration/size

❌ **Don't use WeakMap/WeakSet when**:
   - Need to iterate over entries
   - Need to know collection size
   - Keys/values are primitives
   - Need to enumerate all entries

💡 **Best Practices**:
=====================
- Use WeakMap for private instance data
- Use WeakSet for object state flags
- Prefer weak references for temporary associations
- Use regular Map/Set when you need iteration
- Consider WeakMap for DOM element metadata
- Use WeakSet for preventing cycles in traversal

🚨 **Common Patterns**:
======================
- Private class data: WeakMap
- DOM element tracking: WeakMap
- Object state flags: WeakSet
- Visited nodes in graphs: WeakSet
- Temporary object metadata: WeakMap
- Access control lists: WeakSet
*/ 