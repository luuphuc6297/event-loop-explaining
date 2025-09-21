/*
⚡ WEB WORKERS COMPREHENSIVE GUIDE
=================================

Deep dive về Web Workers: dedicated workers, shared workers,
worker pools, parallel processing và performance optimization.
*/

console.log('⚡ WEB WORKERS COMPREHENSIVE GUIDE');
console.log('=================================');

// ========== 1. WEB WORKER BASICS ==========

function demonstrateWebWorkerBasics() {
  console.log('\n🔧 WEB WORKER BASICS:');
  
  // ========== Support Check & Worker Creation ==========
  console.log('  📝 Support Check & Worker Creation:');
  
  class WebWorkerManager {
    constructor() {
      this.isSupported = typeof Worker !== 'undefined';
      this.workers = new Map();
    }
    
    checkSupport() {
      if (!this.isSupported) {
        console.log('     ❌ Web Workers not supported');
        return false;
      }
      console.log('     ✅ Web Workers supported');
      return true;
    }
    
    // Create worker from script file
    createWorker(scriptPath, workerName = null) {
      if (!this.checkSupport()) return null;
      
      try {
        const worker = new Worker(scriptPath);
        const name = workerName || `worker-${Date.now()}`;
        
        this.workers.set(name, worker);
        this.setupWorkerListeners(worker, name);
        
        console.log(`     ✅ Worker created: ${name}`);
        return { worker, name };
        
      } catch (error) {
        console.error('     ❌ Worker creation failed:', error);
        return null;
      }
    }
    
    // Create worker from inline code
    createInlineWorker(code, workerName = null) {
      if (!this.checkSupport()) return null;
      
      try {
        const blob = new Blob([code], { type: 'application/javascript' });
        const workerUrl = URL.createObjectURL(blob);
        const worker = new Worker(workerUrl);
        const name = workerName || `inline-worker-${Date.now()}`;
        
        this.workers.set(name, worker);
        this.setupWorkerListeners(worker, name);
        
        // Clean up blob URL when worker terminates
        worker.addEventListener('error', () => URL.revokeObjectURL(workerUrl));
        
        console.log(`     ✅ Inline worker created: ${name}`);
        return { worker, name };
        
      } catch (error) {
        console.error('     ❌ Inline worker creation failed:', error);
        return null;
      }
    }
    
    setupWorkerListeners(worker, name) {
      worker.addEventListener('message', (event) => {
        console.log(`     📨 Message from ${name}:`, event.data);
        this.handleWorkerMessage(name, event.data);
      });
      
      worker.addEventListener('error', (error) => {
        console.error(`     ❌ Error in ${name}:`, error);
      });
      
      worker.addEventListener('messageerror', (error) => {
        console.error(`     ❌ Message error in ${name}:`, error);
      });
    }
    
    handleWorkerMessage(workerName, data) {
      // Override this method to handle specific message types
      if (data.type === 'log') {
        console.log(`     [${workerName}] ${data.message}`);
      } else if (data.type === 'result') {
        console.log(`     [${workerName}] Result:`, data.value);
      }
    }
    
    // Send message to worker
    sendMessage(workerName, message) {
      const worker = this.workers.get(workerName);
      if (worker) {
        worker.postMessage(message);
        console.log(`     📤 Message sent to ${workerName}:`, message);
      } else {
        console.error(`     ❌ Worker not found: ${workerName}`);
      }
    }
    
    // Terminate worker
    terminateWorker(workerName) {
      const worker = this.workers.get(workerName);
      if (worker) {
        worker.terminate();
        this.workers.delete(workerName);
        console.log(`     🗑️ Worker terminated: ${workerName}`);
        return true;
      }
      return false;
    }
    
    // Terminate all workers
    terminateAllWorkers() {
      this.workers.forEach((worker, name) => {
        worker.terminate();
        console.log(`     🗑️ Worker terminated: ${name}`);
      });
      this.workers.clear();
    }
    
    getWorkerCount() {
      return this.workers.size;
    }
  }
  
  // ========== Message Passing Patterns ==========
  console.log('\n  📡 Message Passing Patterns:');
  
  class WorkerMessenger {
    constructor(worker) {
      this.worker = worker;
      this.pendingRequests = new Map();
      this.requestId = 0;
      this.setupResponseHandler();
    }
    
    setupResponseHandler() {
      this.worker.addEventListener('message', (event) => {
        const { id, type, result, error } = event.data;
        
        if (type === 'response' && this.pendingRequests.has(id)) {
          const { resolve, reject } = this.pendingRequests.get(id);
          this.pendingRequests.delete(id);
          
          if (error) {
            reject(new Error(error));
          } else {
            resolve(result);
          }
        }
      });
    }
    
    // Send request and wait for response
    async sendRequest(command, data = null, timeout = 10000) {
      const id = ++this.requestId;
      
      return new Promise((resolve, reject) => {
        // Store request handlers
        this.pendingRequests.set(id, { resolve, reject });
        
        // Setup timeout
        const timeoutId = setTimeout(() => {
          if (this.pendingRequests.has(id)) {
            this.pendingRequests.delete(id);
            reject(new Error(`Request timeout: ${command}`));
          }
        }, timeout);
        
        // Clear timeout when resolved
        const originalResolve = resolve;
        const originalReject = reject;
        
        resolve = (value) => {
          clearTimeout(timeoutId);
          originalResolve(value);
        };
        
        reject = (error) => {
          clearTimeout(timeoutId);
          originalReject(error);
        };
        
        this.pendingRequests.set(id, { resolve, reject });
        
        // Send request
        this.worker.postMessage({
          id,
          type: 'request',
          command,
          data
        });
      });
    }
    
    // Send one-way message (no response expected)
    sendMessage(type, data) {
      this.worker.postMessage({ type, data });
    }
  }
  
  console.log('     📝 Worker creation: From files or inline code');
  console.log('     📡 Message passing: Bidirectional communication');
  console.log('     🎯 Request/response: Promise-based messaging');
  console.log('     🗑️ Lifecycle management: Proper worker cleanup');
}

demonstrateWebWorkerBasics();

// ========== 2. PARALLEL PROCESSING PATTERNS ==========

function demonstrateParallelProcessing() {
  console.log('\n⚡ PARALLEL PROCESSING PATTERNS:');
  
  // ========== Worker Pool Implementation ==========
  console.log('  🏊 Worker Pool Implementation:');
  
  class WorkerPool {
    constructor(workerScript, poolSize = navigator.hardwareConcurrency || 4) {
      this.workerScript = workerScript;
      this.poolSize = poolSize;
      this.workers = [];
      this.availableWorkers = [];
      this.taskQueue = [];
      this.isInitialized = false;
      this.taskId = 0;
    }
    
    async initialize() {
      if (this.isInitialized) return;
      
      console.log(`     🏗️ Initializing worker pool with ${this.poolSize} workers`);
      
      for (let i = 0; i < this.poolSize; i++) {
        try {
          const worker = new Worker(this.workerScript);
          const workerId = `worker-${i}`;
          
          worker.workerId = workerId;
          worker.isAvailable = true;
          
          this.setupWorkerListeners(worker);
          this.workers.push(worker);
          this.availableWorkers.push(worker);
          
        } catch (error) {
          console.error(`     ❌ Failed to create worker ${i}:`, error);
        }
      }
      
      this.isInitialized = true;
      console.log(`     ✅ Worker pool initialized with ${this.workers.length} workers`);
    }
    
    setupWorkerListeners(worker) {
      worker.addEventListener('message', (event) => {
        this.handleWorkerResponse(worker, event.data);
      });
      
      worker.addEventListener('error', (error) => {
        console.error(`     ❌ Worker ${worker.workerId} error:`, error);
        this.handleWorkerError(worker, error);
      });
    }
    
    handleWorkerResponse(worker, data) {
      const { taskId, result, error } = data;
      
      // Mark worker as available
      worker.isAvailable = true;
      this.availableWorkers.push(worker);
      
      // Find and resolve the task promise
      const taskIndex = this.taskQueue.findIndex(task => task.id === taskId);
      if (taskIndex !== -1) {
        const task = this.taskQueue.splice(taskIndex, 1)[0];
        
        if (error) {
          task.reject(new Error(error));
        } else {
          task.resolve(result);
        }
      }
      
      // Process next queued task
      this.processNextTask();
    }
    
    handleWorkerError(worker, error) {
      // Remove failed worker from available list
      const index = this.availableWorkers.indexOf(worker);
      if (index !== -1) {
        this.availableWorkers.splice(index, 1);
      }
      
      // Mark worker as unavailable
      worker.isAvailable = false;
      
      // Optionally recreate worker
      this.recreateWorker(worker);
    }
    
    async recreateWorker(failedWorker) {
      try {
        const newWorker = new Worker(this.workerScript);
        newWorker.workerId = failedWorker.workerId;
        newWorker.isAvailable = true;
        
        this.setupWorkerListeners(newWorker);
        
        // Replace failed worker
        const index = this.workers.indexOf(failedWorker);
        if (index !== -1) {
          this.workers[index] = newWorker;
          this.availableWorkers.push(newWorker);
        }
        
        failedWorker.terminate();
        console.log(`     🔄 Worker ${failedWorker.workerId} recreated`);
        
      } catch (error) {
        console.error(`     ❌ Failed to recreate worker:`, error);
      }
    }
    
    async execute(task, data, timeout = 30000) {
      if (!this.isInitialized) {
        await this.initialize();
      }
      
      const taskId = ++this.taskId;
      
      return new Promise((resolve, reject) => {
        const taskPromise = { id: taskId, task, data, resolve, reject, timeout };
        
        // Setup timeout
        const timeoutId = setTimeout(() => {
          const index = this.taskQueue.findIndex(t => t.id === taskId);
          if (index !== -1) {
            this.taskQueue.splice(index, 1);
            reject(new Error(`Task timeout: ${task}`));
          }
        }, timeout);
        
        // Clear timeout when resolved
        const originalResolve = resolve;
        const originalReject = reject;
        
        taskPromise.resolve = (value) => {
          clearTimeout(timeoutId);
          originalResolve(value);
        };
        
        taskPromise.reject = (error) => {
          clearTimeout(timeoutId);
          originalReject(error);
        };
        
        this.taskQueue.push(taskPromise);
        this.processNextTask();
      });
    }
    
    processNextTask() {
      if (this.availableWorkers.length === 0 || this.taskQueue.length === 0) {
        return;
      }
      
      const worker = this.availableWorkers.pop();
      const task = this.taskQueue.find(t => !t.processing);
      
      if (task) {
        task.processing = true;
        worker.isAvailable = false;
        
        worker.postMessage({
          taskId: task.id,
          task: task.task,
          data: task.data
        });
        
        console.log(`     🔄 Task ${task.task} assigned to ${worker.workerId}`);
      } else {
        // Put worker back if no tasks available
        this.availableWorkers.push(worker);
      }
    }
    
    // Execute tasks in parallel
    async executeParallel(tasks) {
      const promises = tasks.map(({ task, data }) => this.execute(task, data));
      return await Promise.all(promises);
    }
    
    // Execute tasks in batches
    async executeBatch(tasks, batchSize = this.poolSize) {
      const results = [];
      
      for (let i = 0; i < tasks.length; i += batchSize) {
        const batch = tasks.slice(i, i + batchSize);
        const batchResults = await this.executeParallel(batch);
        results.push(...batchResults);
        
        console.log(`     📊 Batch ${Math.floor(i / batchSize) + 1} completed`);
      }
      
      return results;
    }
    
    getPoolStatus() {
      return {
        totalWorkers: this.workers.length,
        availableWorkers: this.availableWorkers.length,
        busyWorkers: this.workers.length - this.availableWorkers.length,
        queuedTasks: this.taskQueue.length
      };
    }
    
    terminate() {
      this.workers.forEach(worker => worker.terminate());
      this.workers = [];
      this.availableWorkers = [];
      this.taskQueue = [];
      this.isInitialized = false;
      console.log('     🗑️ Worker pool terminated');
    }
  }
  
  // ========== Data Processing Examples ==========
  console.log('\n  📊 Data Processing Examples:');
  
  // Sample worker script for mathematical operations
  const mathWorkerScript = `
    self.addEventListener('message', (event) => {
      const { taskId, task, data } = event.data;
      
      try {
        let result;
        
        switch (task) {
          case 'prime-check':
            result = isPrime(data.number);
            break;
          case 'factorial':
            result = factorial(data.number);
            break;
          case 'fibonacci':
            result = fibonacci(data.number);
            break;
          case 'sort-array':
            result = data.array.sort((a, b) => a - b);
            break;
          case 'matrix-multiply':
            result = multiplyMatrices(data.matrix1, data.matrix2);
            break;
          default:
            throw new Error('Unknown task: ' + task);
        }
        
        self.postMessage({ taskId, result });
        
      } catch (error) {
        self.postMessage({ taskId, error: error.message });
      }
    });
    
    function isPrime(n) {
      if (n <= 1) return false;
      if (n <= 3) return true;
      if (n % 2 === 0 || n % 3 === 0) return false;
      
      for (let i = 5; i * i <= n; i += 6) {
        if (n % i === 0 || n % (i + 2) === 0) return false;
      }
      return true;
    }
    
    function factorial(n) {
      if (n <= 1) return 1;
      let result = 1;
      for (let i = 2; i <= n; i++) {
        result *= i;
      }
      return result;
    }
    
    function fibonacci(n) {
      if (n <= 1) return n;
      let a = 0, b = 1;
      for (let i = 2; i <= n; i++) {
        [a, b] = [b, a + b];
      }
      return b;
    }
    
    function multiplyMatrices(a, b) {
      const result = [];
      for (let i = 0; i < a.length; i++) {
        result[i] = [];
        for (let j = 0; j < b[0].length; j++) {
          let sum = 0;
          for (let k = 0; k < b.length; k++) {
            sum += a[i][k] * b[k][j];
          }
          result[i][j] = sum;
        }
      }
      return result;
    }
  `;
  
  // Data processing examples
  class ParallelDataProcessor {
    constructor() {
      this.workerPool = null;
    }
    
    async initialize() {
      // Create worker script as blob URL
      const blob = new Blob([mathWorkerScript], { type: 'application/javascript' });
      const workerUrl = URL.createObjectURL(blob);
      
      this.workerPool = new WorkerPool(workerUrl, 4);
      await this.workerPool.initialize();
      
      console.log('     ✅ Parallel data processor initialized');
    }
    
    // Find prime numbers in range
    async findPrimesInRange(start, end) {
      if (!this.workerPool) await this.initialize();
      
      const numbers = [];
      for (let i = start; i <= end; i++) {
        numbers.push({ task: 'prime-check', data: { number: i } });
      }
      
      console.time('     Prime search');
      const results = await this.workerPool.executeBatch(numbers, 10);
      console.timeEnd('     Prime search');
      
      const primes = [];
      results.forEach((isPrime, index) => {
        if (isPrime) primes.push(start + index);
      });
      
      return primes;
    }
    
    // Calculate factorials in parallel
    async calculateFactorials(numbers) {
      if (!this.workerPool) await this.initialize();
      
      const tasks = numbers.map(num => ({
        task: 'factorial',
        data: { number: num }
      }));
      
      console.time('     Factorial calculation');
      const results = await this.workerPool.executeParallel(tasks);
      console.timeEnd('     Factorial calculation');
      
      return results;
    }
    
    // Sort multiple arrays in parallel
    async sortArrays(arrays) {
      if (!this.workerPool) await this.initialize();
      
      const tasks = arrays.map(array => ({
        task: 'sort-array',
        data: { array: [...array] } // Clone array
      }));
      
      console.time('     Array sorting');
      const results = await this.workerPool.executeParallel(tasks);
      console.timeEnd('     Array sorting');
      
      return results;
    }
    
    getStatus() {
      return this.workerPool ? this.workerPool.getPoolStatus() : null;
    }
    
    terminate() {
      if (this.workerPool) {
        this.workerPool.terminate();
        this.workerPool = null;
      }
    }
  }
  
  console.log('     🏊 Worker Pool: Manage multiple workers efficiently');
  console.log('     ⚡ Parallel execution: Distribute tasks across workers');
  console.log('     📊 Batch processing: Handle large datasets');
  console.log('     🔄 Task queuing: Automatic load balancing');
}

demonstrateParallelProcessing();

// ========== 3. SHARED WORKERS & ADVANCED PATTERNS ==========

function demonstrateAdvancedPatterns() {
  console.log('\n🔗 SHARED WORKERS & ADVANCED PATTERNS:');
  
  // ========== Shared Worker Implementation ==========
  console.log('  🤝 Shared Worker Implementation:');
  
  class SharedWorkerManager {
    constructor() {
      this.isSupported = typeof SharedWorker !== 'undefined';
      this.sharedWorkers = new Map();
    }
    
    checkSupport() {
      if (!this.isSupported) {
        console.log('     ❌ Shared Workers not supported');
        return false;
      }
      console.log('     ✅ Shared Workers supported');
      return true;
    }
    
    createSharedWorker(scriptPath, name) {
      if (!this.checkSupport()) return null;
      
      try {
        const sharedWorker = new SharedWorker(scriptPath, name);
        const port = sharedWorker.port;
        
        this.setupSharedWorkerListeners(port, name);
        port.start();
        
        this.sharedWorkers.set(name, { sharedWorker, port });
        console.log(`     ✅ Shared Worker created: ${name}`);
        
        return { sharedWorker, port };
        
      } catch (error) {
        console.error('     ❌ Shared Worker creation failed:', error);
        return null;
      }
    }
    
    setupSharedWorkerListeners(port, name) {
      port.addEventListener('message', (event) => {
        console.log(`     📨 Message from shared worker ${name}:`, event.data);
      });
      
      port.addEventListener('messageerror', (error) => {
        console.error(`     ❌ Message error in shared worker ${name}:`, error);
      });
    }
    
    sendMessage(workerName, message) {
      const worker = this.sharedWorkers.get(workerName);
      if (worker) {
        worker.port.postMessage(message);
        console.log(`     📤 Message sent to shared worker ${workerName}:`, message);
      } else {
        console.error(`     ❌ Shared Worker not found: ${workerName}`);
      }
    }
    
    getSharedWorker(name) {
      return this.sharedWorkers.get(name);
    }
  }
  
  // ========== Worker Communication Hub ==========
  console.log('\n  📡 Worker Communication Hub:');
  
  class WorkerCommunicationHub {
    constructor() {
      this.workers = new Map();
      this.messageRoutes = new Map();
      this.broadcastChannels = new Map();
    }
    
    // Register worker with the hub
    registerWorker(name, worker) {
      this.workers.set(name, worker);
      
      worker.addEventListener('message', (event) => {
        this.handleWorkerMessage(name, event.data);
      });
      
      console.log(`     ✅ Worker registered: ${name}`);
    }
    
    // Handle messages from workers
    handleWorkerMessage(workerName, data) {
      const { type, target, payload } = data;
      
      switch (type) {
        case 'broadcast':
          this.broadcastMessage(workerName, payload);
          break;
        case 'direct':
          this.sendDirectMessage(target, payload);
          break;
        case 'subscribe':
          this.subscribeToChannel(workerName, payload.channel);
          break;
        case 'publish':
          this.publishToChannel(payload.channel, payload.data);
          break;
        default:
          console.log(`     📨 Message from ${workerName}:`, data);
      }
    }
    
    // Broadcast message to all workers
    broadcastMessage(sender, message) {
      this.workers.forEach((worker, name) => {
        if (name !== sender) {
          worker.postMessage({
            type: 'broadcast',
            sender,
            message
          });
        }
      });
      console.log(`     📢 Broadcast from ${sender}:`, message);
    }
    
    // Send direct message to specific worker
    sendDirectMessage(target, message) {
      const worker = this.workers.get(target);
      if (worker) {
        worker.postMessage({
          type: 'direct',
          message
        });
        console.log(`     📤 Direct message to ${target}:`, message);
      } else {
        console.error(`     ❌ Target worker not found: ${target}`);
      }
    }
    
    // Subscribe worker to broadcast channel
    subscribeToChannel(workerName, channelName) {
      if (!this.broadcastChannels.has(channelName)) {
        this.broadcastChannels.set(channelName, new Set());
      }
      
      this.broadcastChannels.get(channelName).add(workerName);
      console.log(`     📺 ${workerName} subscribed to channel: ${channelName}`);
    }
    
    // Publish message to broadcast channel
    publishToChannel(channelName, message) {
      const subscribers = this.broadcastChannels.get(channelName);
      
      if (subscribers) {
        subscribers.forEach(workerName => {
          const worker = this.workers.get(workerName);
          if (worker) {
            worker.postMessage({
              type: 'channel',
              channel: channelName,
              message
            });
          }
        });
        console.log(`     📡 Published to channel ${channelName}:`, message);
      }
    }
    
    // Create communication bridge between workers
    createBridge(worker1Name, worker2Name, bidirectional = true) {
      const routeKey = `${worker1Name}->${worker2Name}`;
      this.messageRoutes.set(routeKey, worker2Name);
      
      if (bidirectional) {
        const reverseRouteKey = `${worker2Name}->${worker1Name}`;
        this.messageRoutes.set(reverseRouteKey, worker1Name);
      }
      
      console.log(`     🌉 Bridge created: ${worker1Name} <-> ${worker2Name}`);
    }
  }
  
  // ========== Performance Monitoring ==========
  console.log('\n  📊 Performance Monitoring:');
  
  class WorkerPerformanceMonitor {
    constructor() {
      this.metrics = new Map();
      this.isMonitoring = false;
    }
    
    startMonitoring(workerName, worker) {
      if (this.metrics.has(workerName)) {
        console.log(`     ⚠️ Already monitoring worker: ${workerName}`);
        return;
      }
      
      const metrics = {
        name: workerName,
        startTime: performance.now(),
        messagesSent: 0,
        messagesReceived: 0,
        errors: 0,
        taskCompletions: [],
        memoryUsage: []
      };
      
      this.metrics.set(workerName, metrics);
      
      // Wrap worker postMessage to count sent messages
      const originalPostMessage = worker.postMessage.bind(worker);
      worker.postMessage = (message) => {
        metrics.messagesSent++;
        metrics.lastMessageSent = performance.now();
        originalPostMessage(message);
      };
      
      // Listen for worker messages
      worker.addEventListener('message', (event) => {
        metrics.messagesReceived++;
        metrics.lastMessageReceived = performance.now();
        
        if (event.data.type === 'task-complete') {
          metrics.taskCompletions.push({
            timestamp: performance.now(),
            duration: event.data.duration
          });
        }
      });
      
      // Listen for worker errors
      worker.addEventListener('error', () => {
        metrics.errors++;
      });
      
      console.log(`     📊 Performance monitoring started for: ${workerName}`);
    }
    
    // Record memory usage (if available)
    recordMemoryUsage(workerName) {
      if ('memory' in performance) {
        const metrics = this.metrics.get(workerName);
        if (metrics) {
          metrics.memoryUsage.push({
            timestamp: performance.now(),
            usedJSHeapSize: performance.memory.usedJSHeapSize,
            totalJSHeapSize: performance.memory.totalJSHeapSize
          });
        }
      }
    }
    
    // Get performance report
    getPerformanceReport(workerName) {
      const metrics = this.metrics.get(workerName);
      if (!metrics) return null;
      
      const now = performance.now();
      const runtime = now - metrics.startTime;
      
      const avgTaskDuration = metrics.taskCompletions.length > 0
        ? metrics.taskCompletions.reduce((sum, task) => sum + task.duration, 0) / metrics.taskCompletions.length
        : 0;
      
      const messageRate = metrics.messagesReceived / (runtime / 1000); // messages per second
      
      return {
        workerName,
        runtime: runtime.toFixed(2),
        messagesSent: metrics.messagesSent,
        messagesReceived: metrics.messagesReceived,
        messageRate: messageRate.toFixed(2),
        errors: metrics.errors,
        tasksCompleted: metrics.taskCompletions.length,
        avgTaskDuration: avgTaskDuration.toFixed(2),
        lastActivity: metrics.lastMessageReceived
          ? (now - metrics.lastMessageReceived).toFixed(2)
          : 'N/A'
      };
    }
    
    // Get all reports
    getAllReports() {
      const reports = {};
      this.metrics.forEach((_, workerName) => {
        reports[workerName] = this.getPerformanceReport(workerName);
      });
      return reports;
    }
    
    stopMonitoring(workerName) {
      this.metrics.delete(workerName);
      console.log(`     📊 Performance monitoring stopped for: ${workerName}`);
    }
  }
  
  console.log('     🤝 Shared Workers: Cross-tab/window communication');
  console.log('     📡 Communication Hub: Central message routing');
  console.log('     🌉 Worker Bridges: Direct worker-to-worker communication');
  console.log('     📊 Performance monitoring: Track worker efficiency');
}

demonstrateAdvancedPatterns();

// ========== 4. REAL-WORLD APPLICATIONS ==========

function demonstrateRealWorldApplications() {
  console.log('\n🌍 REAL-WORLD APPLICATIONS:');
  
  // ========== Image Processing Application ==========
  console.log('  🖼️ Image Processing Application:');
  
  class ImageProcessingApp {
    constructor() {
      this.workerPool = null;
      this.isInitialized = false;
    }
    
    async initialize() {
      if (this.isInitialized) return;
      
      const imageWorkerScript = `
        self.addEventListener('message', (event) => {
          const { taskId, operation, imageData, options } = event.data;
          
          try {
            let result;
            
            switch (operation) {
              case 'grayscale':
                result = applyGrayscale(imageData);
                break;
              case 'blur':
                result = applyBlur(imageData, options.radius || 1);
                break;
              case 'brightness':
                result = adjustBrightness(imageData, options.factor || 1);
                break;
              case 'contrast':
                result = adjustContrast(imageData, options.factor || 1);
                break;
              case 'crop':
                result = cropImage(imageData, options);
                break;
              default:
                throw new Error('Unknown operation: ' + operation);
            }
            
            self.postMessage({ taskId, result });
            
          } catch (error) {
            self.postMessage({ taskId, error: error.message });
          }
        });
        
        function applyGrayscale(imageData) {
          const data = new Uint8ClampedArray(imageData.data);
          
          for (let i = 0; i < data.length; i += 4) {
            const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            data[i] = gray;
            data[i + 1] = gray;
            data[i + 2] = gray;
          }
          
          return { data, width: imageData.width, height: imageData.height };
        }
        
        function adjustBrightness(imageData, factor) {
          const data = new Uint8ClampedArray(imageData.data);
          
          for (let i = 0; i < data.length; i += 4) {
            data[i] = Math.min(255, data[i] * factor);
            data[i + 1] = Math.min(255, data[i + 1] * factor);
            data[i + 2] = Math.min(255, data[i + 2] * factor);
          }
          
          return { data, width: imageData.width, height: imageData.height };
        }
        
        function adjustContrast(imageData, factor) {
          const data = new Uint8ClampedArray(imageData.data);
          const intercept = 128 * (1 - factor);
          
          for (let i = 0; i < data.length; i += 4) {
            data[i] = Math.max(0, Math.min(255, data[i] * factor + intercept));
            data[i + 1] = Math.max(0, Math.min(255, data[i + 1] * factor + intercept));
            data[i + 2] = Math.max(0, Math.min(255, data[i + 2] * factor + intercept));
          }
          
          return { data, width: imageData.width, height: imageData.height };
        }
      `;
      
      const blob = new Blob([imageWorkerScript], { type: 'application/javascript' });
      const workerUrl = URL.createObjectURL(blob);
      
      this.workerPool = new WorkerPool(workerUrl, 2);
      await this.workerPool.initialize();
      
      this.isInitialized = true;
      console.log('     ✅ Image processing app initialized');
    }
    
    async processImage(operation, imageData, options = {}) {
      if (!this.isInitialized) await this.initialize();
      
      console.time(`     ${operation} processing`);
      const result = await this.workerPool.execute(operation, { imageData, options });
      console.timeEnd(`     ${operation} processing`);
      
      return result;
    }
    
    async batchProcessImages(images, operations) {
      if (!this.isInitialized) await this.initialize();
      
      const tasks = [];
      
      images.forEach((imageData, imageIndex) => {
        operations.forEach(({ operation, options }) => {
          tasks.push({
            task: operation,
            data: { imageData, options }
          });
        });
      });
      
      console.time('     Batch image processing');
      const results = await this.workerPool.executeBatch(tasks);
      console.timeEnd('     Batch image processing');
      
      return results;
    }
    
    terminate() {
      if (this.workerPool) {
        this.workerPool.terminate();
        this.isInitialized = false;
      }
    }
  }
  
  // ========== Data Analysis Application ==========
  console.log('\n  📈 Data Analysis Application:');
  
  class DataAnalysisApp {
    constructor() {
      this.analysisWorkers = new Map();
      this.results = new Map();
    }
    
    async createAnalysisWorker(name) {
      const analysisWorkerScript = `
        self.addEventListener('message', (event) => {
          const { taskId, analysis, dataset, options } = event.data;
          
          try {
            let result;
            
            switch (analysis) {
              case 'statistics':
                result = calculateStatistics(dataset);
                break;
              case 'correlation':
                result = calculateCorrelation(dataset.x, dataset.y);
                break;
              case 'regression':
                result = linearRegression(dataset.x, dataset.y);
                break;
              case 'clustering':
                result = kMeansClustering(dataset, options.k || 3);
                break;
              default:
                throw new Error('Unknown analysis: ' + analysis);
            }
            
            self.postMessage({ taskId, result });
            
          } catch (error) {
            self.postMessage({ taskId, error: error.message });
          }
        });
        
        function calculateStatistics(data) {
          const sorted = [...data].sort((a, b) => a - b);
          const sum = data.reduce((a, b) => a + b, 0);
          const mean = sum / data.length;
          const variance = data.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / data.length;
          
          return {
            count: data.length,
            min: sorted[0],
            max: sorted[sorted.length - 1],
            mean: mean,
            median: sorted[Math.floor(sorted.length / 2)],
            variance: variance,
            stdDev: Math.sqrt(variance)
          };
        }
        
        function calculateCorrelation(x, y) {
          const n = x.length;
          const sumX = x.reduce((a, b) => a + b, 0);
          const sumY = y.reduce((a, b) => a + b, 0);
          const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
          const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
          const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);
          
          const numerator = n * sumXY - sumX * sumY;
          const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
          
          return denominator === 0 ? 0 : numerator / denominator;
        }
        
        function linearRegression(x, y) {
          const n = x.length;
          const sumX = x.reduce((a, b) => a + b, 0);
          const sumY = y.reduce((a, b) => a + b, 0);
          const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
          const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
          
          const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
          const intercept = (sumY - slope * sumX) / n;
          
          return { slope, intercept };
        }
      `;
      
      const blob = new Blob([analysisWorkerScript], { type: 'application/javascript' });
      const workerUrl = URL.createObjectURL(blob);
      const worker = new Worker(workerUrl);
      
      const messenger = new WorkerMessenger(worker);
      this.analysisWorkers.set(name, messenger);
      
      console.log(`     ✅ Analysis worker created: ${name}`);
      return messenger;
    }
    
    async analyzeData(workerName, analysis, dataset, options = {}) {
      let worker = this.analysisWorkers.get(workerName);
      
      if (!worker) {
        worker = await this.createAnalysisWorker(workerName);
      }
      
      console.time(`     ${analysis} analysis`);
      const result = await worker.sendRequest('analyze', { analysis, dataset, options });
      console.timeEnd(`     ${analysis} analysis`);
      
      this.results.set(`${workerName}-${analysis}`, result);
      return result;
    }
    
    async parallelAnalysis(datasets, analyses) {
      const tasks = [];
      
      datasets.forEach((dataset, index) => {
        analyses.forEach(analysis => {
          tasks.push(
            this.analyzeData(`worker-${index}`, analysis, dataset)
          );
        });
      });
      
      console.time('     Parallel analysis');
      const results = await Promise.all(tasks);
      console.timeEnd('     Parallel analysis');
      
      return results;
    }
    
    getResults() {
      return Object.fromEntries(this.results);
    }
    
    terminate() {
      this.analysisWorkers.forEach((worker, name) => {
        worker.worker.terminate();
        console.log(`     🗑️ Terminated worker: ${name}`);
      });
      this.analysisWorkers.clear();
    }
  }
  
  // Example usage
  async function demonstrateApplications() {
    try {
      // Image processing example
      const imageApp = new ImageProcessingApp();
      console.log('     🖼️ Image processing application ready');
      
      // Data analysis example
      const dataApp = new DataAnalysisApp();
      console.log('     📈 Data analysis application ready');
      
      // Sample data analysis
      const sampleData = Array.from({ length: 1000 }, () => Math.random() * 100);
      const worker = await dataApp.createAnalysisWorker('stats-worker');
      
      // This would work with actual image data
      // const stats = await dataApp.analyzeData('stats-worker', 'statistics', sampleData);
      // console.log('     📊 Statistics calculated:', stats);
      
    } catch (error) {
      console.error('     ❌ Application demo failed:', error);
    }
  }
  
  setTimeout(demonstrateApplications, 1000);
  
  console.log('     🖼️ Image Processing: Parallel filter and transformation operations');
  console.log('     📈 Data Analysis: Statistical computing and machine learning');
  console.log('     🎯 Real-time processing: Continuous data stream handling');
  console.log('     🚀 Performance gains: Utilizing multiple CPU cores');
}

demonstrateRealWorldApplications();

/*
🎯 WEB WORKERS SUMMARY:
=======================

⚡ **Basics**:
   - Browser support detection
   - Worker creation from files or inline code
   - Bidirectional message passing
   - Proper lifecycle management

🏊 **Worker Pools**:
   - Manage multiple workers efficiently
   - Automatic task distribution and load balancing
   - Batch processing for large datasets
   - Error handling and worker recreation

🔗 **Advanced Patterns**:
   - Shared Workers for cross-tab communication
   - Communication hubs for complex routing
   - Performance monitoring and optimization
   - Worker-to-worker communication bridges

🌍 **Real-World Applications**:
   - Image and video processing
   - Data analysis and machine learning
   - Mathematical computations
   - Background data synchronization

📋 **Best Practices**:
   - Always check browser support
   - Use transferable objects for large data
   - Implement proper error handling
   - Monitor worker performance
   - Terminate workers when done
   - Use worker pools for repetitive tasks

🚨 **Common Pitfalls**:
   - Serialization overhead for complex objects
   - Not handling worker errors properly
   - Creating too many workers
   - Forgetting to terminate workers
   - Poor task granularity
   - Missing fallbacks for unsupported browsers
   - Not using transferable objects for ArrayBuffers
*/ 