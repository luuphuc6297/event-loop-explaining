/*
💾 STORAGE APIS COMPREHENSIVE GUIDE
===================================

Deep dive về các Storage APIs trong browser:
Local Storage, Session Storage và IndexedDB với patterns và optimizations.
*/

console.log("💾 STORAGE APIS COMPREHENSIVE GUIDE");
console.log("===================================");

// ========== 1. LOCAL STORAGE & SESSION STORAGE ==========

function demonstrateWebStorage() {
  console.log("\n🗃️ WEB STORAGE (LOCAL & SESSION):");

  // ========== Local Storage Basics ==========
  console.log("  💾 Local Storage Basics:");

  class LocalStorageManager {
    constructor() {
      this.isSupported = this.checkSupport();
    }

    checkSupport() {
      try {
        const test = "storageTest";
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        return true;
      } catch (e) {
        console.log("     ❌ Local Storage not supported");
        return false;
      }
    }

    // Set data with expiration
    setItem(key, value, expirationMinutes = null) {
      if (!this.isSupported) return false;

      try {
        const item = {
          value: value,
          timestamp: Date.now(),
          expiration: expirationMinutes
            ? Date.now() + expirationMinutes * 60 * 1000
            : null,
        };

        localStorage.setItem(key, JSON.stringify(item));
        console.log(`     ✅ Stored: ${key}`);
        return true;
      } catch (error) {
        console.log(`     ❌ Storage failed: ${error.message}`);
        return false;
      }
    }

    // Get data with expiration check
    getItem(key) {
      if (!this.isSupported) return null;

      try {
        const itemStr = localStorage.getItem(key);
        if (!itemStr) return null;

        const item = JSON.parse(itemStr);

        // Check expiration
        if (item.expiration && Date.now() > item.expiration) {
          this.removeItem(key);
          console.log(`     ⏰ Expired item removed: ${key}`);
          return null;
        }

        console.log(`     ✅ Retrieved: ${key}`);
        return item.value;
      } catch (error) {
        console.log(`     ❌ Retrieval failed: ${error.message}`);
        return null;
      }
    }

    removeItem(key) {
      if (!this.isSupported) return false;

      localStorage.removeItem(key);
      console.log(`     🗑️ Removed: ${key}`);
      return true;
    }

    // Store complex objects
    setObject(key, object, expirationMinutes = null) {
      return this.setItem(key, object, expirationMinutes);
    }

    getObject(key) {
      return this.getItem(key);
    }

    // Get storage usage
    getStorageInfo() {
      if (!this.isSupported) return null;

      let totalSize = 0;
      const items = {};

      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          const size = new Blob([localStorage[key]]).size;
          totalSize += size;
          items[key] = size;
        }
      }

      return {
        totalSize: totalSize,
        totalItems: Object.keys(items).length,
        items: items,
        maxSize: 5 * 1024 * 1024, // ~5MB typical limit
      };
    }

    // Clear expired items
    clearExpired() {
      if (!this.isSupported) return;

      const keysToRemove = [];

      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          try {
            const item = JSON.parse(localStorage[key]);
            if (item.expiration && Date.now() > item.expiration) {
              keysToRemove.push(key);
            }
          } catch (error) {
            // Skip invalid JSON items
          }
        }
      }

      keysToRemove.forEach((key) => this.removeItem(key));
      console.log(`     🧹 Cleared ${keysToRemove.length} expired items`);
    }
  }

  // ========== Session Storage ==========
  console.log("\n  🔄 Session Storage:");

  class SessionStorageManager extends LocalStorageManager {
    constructor() {
      super();
      this.storage = sessionStorage;
    }

    checkSupport() {
      try {
        const test = "sessionTest";
        sessionStorage.setItem(test, test);
        sessionStorage.removeItem(test);
        return true;
      } catch (e) {
        console.log("     ❌ Session Storage not supported");
        return false;
      }
    }

    setItem(key, value, expirationMinutes = null) {
      if (!this.isSupported) return false;

      try {
        const item = {
          value: value,
          timestamp: Date.now(),
          expiration: expirationMinutes
            ? Date.now() + expirationMinutes * 60 * 1000
            : null,
        };

        sessionStorage.setItem(key, JSON.stringify(item));
        console.log(`     ✅ Session stored: ${key}`);
        return true;
      } catch (error) {
        console.log(`     ❌ Session storage failed: ${error.message}`);
        return false;
      }
    }

    getItem(key) {
      if (!this.isSupported) return null;

      try {
        const itemStr = sessionStorage.getItem(key);
        if (!itemStr) return null;

        const item = JSON.parse(itemStr);

        // Check expiration
        if (item.expiration && Date.now() > item.expiration) {
          this.removeItem(key);
          console.log(`     ⏰ Session item expired: ${key}`);
          return null;
        }

        console.log(`     ✅ Session retrieved: ${key}`);
        return item.value;
      } catch (error) {
        console.log(`     ❌ Session retrieval failed: ${error.message}`);
        return null;
      }
    }

    removeItem(key) {
      if (!this.isSupported) return false;

      sessionStorage.removeItem(key);
      console.log(`     🗑️ Session removed: ${key}`);
      return true;
    }
  }

  // ========== Storage Usage Examples ==========
  console.log("\n  📊 Storage Usage Examples:");

  // User preferences storage
  class UserPreferences {
    constructor() {
      this.localStorage = new LocalStorageManager();
      this.sessionStorage = new SessionStorageManager();
    }

    // Persistent preferences
    setTheme(theme) {
      this.localStorage.setItem("userTheme", theme);
    }

    getTheme() {
      return this.localStorage.getItem("userTheme") || "light";
    }

    setLanguage(language) {
      this.localStorage.setItem("userLanguage", language);
    }

    getLanguage() {
      return this.localStorage.getItem("userLanguage") || "en";
    }

    // Session-specific data
    setCurrentView(view) {
      this.sessionStorage.setItem("currentView", view);
    }

    getCurrentView() {
      return this.sessionStorage.getItem("currentView") || "home";
    }

    // Temporary cache with expiration
    cacheAPIResponse(endpoint, data, cacheMinutes = 10) {
      const cacheKey = `api_cache_${endpoint.replace(/[^a-zA-Z0-9]/g, "_")}`;
      this.localStorage.setItem(cacheKey, data, cacheMinutes);
    }

    getCachedAPIResponse(endpoint) {
      const cacheKey = `api_cache_${endpoint.replace(/[^a-zA-Z0-9]/g, "_")}`;
      return this.localStorage.getItem(cacheKey);
    }
  }

  // Example usage
  const storage = new LocalStorageManager();
  const sessionStore = new SessionStorageManager();
  const prefs = new UserPreferences();

  // Store various data types
  storage.setItem("username", "john_doe");
  storage.setObject("userProfile", {
    name: "John Doe",
    email: "john@example.com",
    settings: { notifications: true },
  });

  // Store with expiration (1 minute)
  storage.setItem("tempData", "This will expire", 1);

  // Session data
  sessionStore.setItem("currentSession", "abc123");

  // User preferences
  prefs.setTheme("dark");
  prefs.setLanguage("vi");
  prefs.setCurrentView("dashboard");

  console.log("     ✅ Local Storage: Persistent across browser sessions");
  console.log("     🔄 Session Storage: Cleared when tab closes");
  console.log("     ⏰ Expiration: Automatic cleanup of old data");
  console.log("     📊 Usage tracking: Monitor storage consumption");
}

demonstrateWebStorage();

// ========== 2. INDEXEDDB FUNDAMENTALS ==========

function demonstrateIndexedDB() {
  console.log("\n🗄️ INDEXEDDB FUNDAMENTALS:");

  // ========== IndexedDB Helper Class ==========
  console.log("  🎯 IndexedDB Helper Class:");

  class IndexedDBManager {
    constructor(dbName, version = 1) {
      this.dbName = dbName;
      this.version = version;
      this.db = null;
      this.stores = new Map();
    }

    // Initialize database
    async init(storeConfigs = []) {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open(this.dbName, this.version);

        request.onerror = () => {
          console.log("     ❌ IndexedDB failed to open");
          reject(request.error);
        };

        request.onsuccess = () => {
          this.db = request.result;
          console.log(`     ✅ IndexedDB opened: ${this.dbName}`);
          resolve(this.db);
        };

        request.onupgradeneeded = (event) => {
          const db = event.target.result;

          // Create object stores
          storeConfigs.forEach((config) => {
            if (!db.objectStoreNames.contains(config.name)) {
              const store = db.createObjectStore(config.name, {
                keyPath: config.keyPath || "id",
                autoIncrement: config.autoIncrement || false,
              });

              // Create indexes
              if (config.indexes) {
                config.indexes.forEach((index) => {
                  store.createIndex(index.name, index.keyPath, {
                    unique: index.unique || false,
                  });
                });
              }

              console.log(`     🏗️ Created store: ${config.name}`);
            }
          });
        };
      });
    }

    // Generic CRUD operations
    async add(storeName, data) {
      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction([storeName], "readwrite");
        const store = transaction.objectStore(storeName);
        const request = store.add(data);

        request.onsuccess = () => {
          console.log(`     ➕ Added to ${storeName}:`, request.result);
          resolve(request.result);
        };

        request.onerror = () => {
          console.log(`     ❌ Add failed in ${storeName}`);
          reject(request.error);
        };
      });
    }

    async get(storeName, key) {
      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction([storeName], "readonly");
        const store = transaction.objectStore(storeName);
        const request = store.get(key);

        request.onsuccess = () => {
          console.log(`     📖 Retrieved from ${storeName}:`, key);
          resolve(request.result);
        };

        request.onerror = () => {
          console.log(`     ❌ Get failed in ${storeName}`);
          reject(request.error);
        };
      });
    }

    async getAll(storeName, limit = null) {
      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction([storeName], "readonly");
        const store = transaction.objectStore(storeName);
        const request = limit ? store.getAll(undefined, limit) : store.getAll();

        request.onsuccess = () => {
          console.log(
            `     📚 Retrieved all from ${storeName}:`,
            request.result.length
          );
          resolve(request.result);
        };

        request.onerror = () => {
          console.log(`     ❌ GetAll failed in ${storeName}`);
          reject(request.error);
        };
      });
    }

    async update(storeName, data) {
      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction([storeName], "readwrite");
        const store = transaction.objectStore(storeName);
        const request = store.put(data);

        request.onsuccess = () => {
          console.log(`     🔄 Updated in ${storeName}:`, request.result);
          resolve(request.result);
        };

        request.onerror = () => {
          console.log(`     ❌ Update failed in ${storeName}`);
          reject(request.error);
        };
      });
    }

    async delete(storeName, key) {
      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction([storeName], "readwrite");
        const store = transaction.objectStore(storeName);
        const request = store.delete(key);

        request.onsuccess = () => {
          console.log(`     🗑️ Deleted from ${storeName}:`, key);
          resolve(true);
        };

        request.onerror = () => {
          console.log(`     ❌ Delete failed in ${storeName}`);
          reject(request.error);
        };
      });
    }

    // Query by index
    async getByIndex(storeName, indexName, value) {
      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction([storeName], "readonly");
        const store = transaction.objectStore(storeName);
        const index = store.index(indexName);
        const request = index.get(value);

        request.onsuccess = () => {
          console.log(`     🔍 Found by index ${indexName}:`, value);
          resolve(request.result);
        };

        request.onerror = () => {
          console.log(`     ❌ Index query failed`);
          reject(request.error);
        };
      });
    }

    // Range queries
    async getRange(storeName, lowerBound = null, upperBound = null) {
      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction([storeName], "readonly");
        const store = transaction.objectStore(storeName);

        let range = null;
        if (lowerBound && upperBound) {
          range = IDBKeyRange.bound(lowerBound, upperBound);
        } else if (lowerBound) {
          range = IDBKeyRange.lowerBound(lowerBound);
        } else if (upperBound) {
          range = IDBKeyRange.upperBound(upperBound);
        }

        const request = store.getAll(range);

        request.onsuccess = () => {
          console.log(`     📊 Range query result:`, request.result.length);
          resolve(request.result);
        };

        request.onerror = () => {
          console.log(`     ❌ Range query failed`);
          reject(request.error);
        };
      });
    }

    // Cursor iteration
    async iterateStore(storeName, callback) {
      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction([storeName], "readonly");
        const store = transaction.objectStore(storeName);
        const request = store.openCursor();

        request.onsuccess = (event) => {
          const cursor = event.target.result;
          if (cursor) {
            callback(cursor.value, cursor.key);
            cursor.continue();
          } else {
            console.log(`     ✅ Cursor iteration completed`);
            resolve();
          }
        };

        request.onerror = () => {
          console.log(`     ❌ Cursor iteration failed`);
          reject(request.error);
        };
      });
    }

    // Clear store
    async clearStore(storeName) {
      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction([storeName], "readwrite");
        const store = transaction.objectStore(storeName);
        const request = store.clear();

        request.onsuccess = () => {
          console.log(`     🧹 Cleared store: ${storeName}`);
          resolve(true);
        };

        request.onerror = () => {
          console.log(`     ❌ Clear failed`);
          reject(request.error);
        };
      });
    }
  }

  console.log("     🗄️ IndexedDB: Client-side NoSQL database");
  console.log("     🔑 Key-value pairs with complex data support");
  console.log("     📇 Indexes: Efficient querying");
  console.log("     🔄 CRUD: Full database operations");
}

demonstrateIndexedDB();

// ========== 3. ADVANCED INDEXEDDB PATTERNS ==========

function demonstrateAdvancedIndexedDB() {
  console.log("\n🚀 ADVANCED INDEXEDDB PATTERNS:");

  // ========== Repository Pattern ==========
  console.log("  🏛️ Repository Pattern:");

  class BaseRepository {
    constructor(dbManager, storeName) {
      this.db = dbManager;
      this.storeName = storeName;
    }

    async create(entity) {
      return await this.db.add(this.storeName, entity);
    }

    async findById(id) {
      return await this.db.get(this.storeName, id);
    }

    async findAll(limit = null) {
      return await this.db.getAll(this.storeName, limit);
    }

    async update(entity) {
      return await this.db.update(this.storeName, entity);
    }

    async delete(id) {
      return await this.db.delete(this.storeName, id);
    }
  }

  // User repository
  class UserRepository extends BaseRepository {
    constructor(dbManager) {
      super(dbManager, "users");
    }

    async findByEmail(email) {
      return await this.db.getByIndex(this.storeName, "email", email);
    }

    async findByStatus(status) {
      return await this.db.getByIndex(this.storeName, "status", status);
    }

    async findActiveUsers() {
      return await this.findByStatus("active");
    }
  }

  // Post repository
  class PostRepository extends BaseRepository {
    constructor(dbManager) {
      super(dbManager, "posts");
    }

    async findByAuthor(authorId) {
      return await this.db.getByIndex(this.storeName, "authorId", authorId);
    }

    async findByDateRange(startDate, endDate) {
      return await this.db.getRange(this.storeName, startDate, endDate);
    }

    async searchByTitle(searchTerm) {
      const allPosts = await this.findAll();
      return allPosts.filter((post) =>
        post.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
  }

  // ========== Offline Data Sync ==========
  console.log("\n  🔄 Offline Data Sync:");

  class OfflineSync {
    constructor(dbManager) {
      this.db = dbManager;
      this.pendingChanges = [];
      this.isOnline = navigator.onLine;
      this.setupEventListeners();
    }

    setupEventListeners() {
      window.addEventListener("online", () => {
        this.isOnline = true;
        this.syncPendingChanges();
        console.log("     🌐 Back online - syncing changes");
      });

      window.addEventListener("offline", () => {
        this.isOnline = false;
        console.log("     📴 Gone offline - queuing changes");
      });
    }

    async saveWithSync(storeName, data, operation = "create") {
      // Save locally first
      let localResult;

      switch (operation) {
        case "create":
          localResult = await this.db.add(storeName, data);
          break;
        case "update":
          localResult = await this.db.update(storeName, data);
          break;
        case "delete":
          localResult = await this.db.delete(storeName, data);
          break;
      }

      // Queue for sync if offline
      if (!this.isOnline) {
        this.pendingChanges.push({
          id: Date.now(),
          storeName,
          data,
          operation,
          timestamp: new Date().toISOString(),
        });

        await this.db.add("syncQueue", {
          id: Date.now(),
          changes: this.pendingChanges,
        });
      } else {
        // Sync immediately if online
        await this.syncToServer(storeName, data, operation);
      }

      return localResult;
    }

    async syncToServer(storeName, data, operation) {
      try {
        // Simulate API call
        console.log(`     📡 Syncing ${operation} to server:`, data);

        // In real implementation, make actual API call
        // const response = await fetch('/api/sync', {
        //   method: 'POST',
        //   body: JSON.stringify({ storeName, data, operation })
        // });

        console.log(`     ✅ Synced to server successfully`);
        return true;
      } catch (error) {
        console.log(`     ❌ Sync failed:`, error.message);
        return false;
      }
    }

    async syncPendingChanges() {
      const queueItems = await this.db.getAll("syncQueue");

      for (const queueItem of queueItems) {
        for (const change of queueItem.changes) {
          const success = await this.syncToServer(
            change.storeName,
            change.data,
            change.operation
          );

          if (success) {
            await this.db.delete("syncQueue", queueItem.id);
          }
        }
      }

      this.pendingChanges = [];
      console.log("     ✅ All pending changes synced");
    }
  }

  // ========== Data Migration ==========
  console.log("\n  🔄 Data Migration:");

  class DataMigration {
    constructor(dbManager) {
      this.db = dbManager;
    }

    async migrateUserData() {
      console.log("     🔄 Starting user data migration...");

      // Get all users
      const users = await this.db.getAll("users");

      for (const user of users) {
        // Add new fields with default values
        if (!user.createdAt) {
          user.createdAt = new Date().toISOString();
        }

        if (!user.profile) {
          user.profile = {
            avatar: null,
            bio: "",
            preferences: {},
          };
        }

        // Update user record
        await this.db.update("users", user);
      }

      console.log(`     ✅ Migrated ${users.length} user records`);
    }

    async addIndexToExistingStore(storeName, indexConfig) {
      // Note: In practice, this requires version upgrade
      console.log(`     🔧 Adding index ${indexConfig.name} to ${storeName}`);

      // This would typically be done in the onupgradeneeded event
      // when opening the database with a higher version number
    }
  }

  // ========== Performance Optimization ==========
  console.log("\n  ⚡ Performance Optimization:");

  class IndexedDBOptimizer {
    constructor(dbManager) {
      this.db = dbManager;
    }

    // Batch operations
    async batchInsert(storeName, items) {
      return new Promise((resolve, reject) => {
        const transaction = this.db.db.transaction([storeName], "readwrite");
        const store = transaction.objectStore(storeName);
        let completed = 0;

        const addNext = (index) => {
          if (index >= items.length) {
            console.log(`     ✅ Batch inserted ${completed} items`);
            resolve(completed);
            return;
          }

          const request = store.add(items[index]);

          request.onsuccess = () => {
            completed++;
            addNext(index + 1);
          };

          request.onerror = () => {
            console.log(`     ❌ Batch insert failed at item ${index}`);
            reject(request.error);
          };
        };

        addNext(0);
      });
    }

    // Paginated queries
    async getPaginated(storeName, page = 1, pageSize = 10) {
      return new Promise((resolve, reject) => {
        const transaction = this.db.db.transaction([storeName], "readonly");
        const store = transaction.objectStore(storeName);
        const request = store.openCursor();

        const results = [];
        let skipped = 0;
        let collected = 0;
        const skipCount = (page - 1) * pageSize;

        request.onsuccess = (event) => {
          const cursor = event.target.result;

          if (!cursor) {
            console.log(`     📄 Page ${page}: ${results.length} items`);
            resolve(results);
            return;
          }

          if (skipped < skipCount) {
            skipped++;
            cursor.continue();
            return;
          }

          if (collected < pageSize) {
            results.push(cursor.value);
            collected++;
            cursor.continue();
          } else {
            resolve(results);
          }
        };

        request.onerror = () => {
          reject(request.error);
        };
      });
    }

    // Database size monitoring
    async getDatabaseSize() {
      if ("storage" in navigator && "estimate" in navigator.storage) {
        const estimate = await navigator.storage.estimate();
        return {
          used: estimate.usage,
          available: estimate.quota,
          usedMB: (estimate.usage / (1024 * 1024)).toFixed(2),
          availableMB: (estimate.quota / (1024 * 1024)).toFixed(2),
        };
      }

      return null;
    }
  }

  console.log("     🏛️ Repository: Organized data access patterns");
  console.log("     🔄 Offline sync: Handle connectivity issues");
  console.log("     🔄 Migration: Schema and data updates");
  console.log("     ⚡ Optimization: Batch operations and pagination");
}

demonstrateAdvancedIndexedDB();

// ========== 4. REAL-WORLD STORAGE EXAMPLES ==========

function demonstrateRealWorldExamples() {
  console.log("\n🌍 REAL-WORLD STORAGE EXAMPLES:");

  // ========== Complete Application Storage ==========
  console.log("  📱 Complete Application Storage:");

  class BlogAppStorage {
    constructor() {
      this.init();
    }

    async init() {
      // Initialize storage managers
      this.localStorage = new LocalStorageManager();
      this.sessionStorage = new SessionStorageManager();

      // Initialize IndexedDB
      this.dbManager = new IndexedDBManager("BlogApp", 1);

      const storeConfigs = [
        {
          name: "users",
          keyPath: "id",
          autoIncrement: true,
          indexes: [
            { name: "email", keyPath: "email", unique: true },
            { name: "status", keyPath: "status" },
          ],
        },
        {
          name: "posts",
          keyPath: "id",
          autoIncrement: true,
          indexes: [
            { name: "authorId", keyPath: "authorId" },
            { name: "createdAt", keyPath: "createdAt" },
            { name: "status", keyPath: "status" },
          ],
        },
        {
          name: "drafts",
          keyPath: "id",
          autoIncrement: true,
        },
        {
          name: "syncQueue",
          keyPath: "id",
          autoIncrement: true,
        },
      ];

      try {
        await this.dbManager.init(storeConfigs);
        console.log("     ✅ Blog app storage initialized");

        // Initialize repositories
        this.userRepo = new UserRepository(this.dbManager);
        this.postRepo = new PostRepository(this.dbManager);
        this.offlineSync = new OfflineSync(this.dbManager);
      } catch (error) {
        console.error("     ❌ Storage initialization failed:", error);
      }
    }

    // User management
    async createUser(userData) {
      // Store in IndexedDB
      const userId = await this.userRepo.create({
        ...userData,
        createdAt: new Date().toISOString(),
        status: "active",
      });

      // Cache current user in localStorage
      this.localStorage.setItem("currentUser", { id: userId, ...userData });

      return userId;
    }

    async getCurrentUser() {
      // Try localStorage first (faster)
      let user = this.localStorage.getItem("currentUser");

      if (!user && this.userRepo) {
        // Fallback to IndexedDB
        const users = await this.userRepo.findAll(1);
        user = users[0] || null;

        if (user) {
          this.localStorage.setItem("currentUser", user);
        }
      }

      return user;
    }

    // Post management
    async createPost(postData) {
      const user = await this.getCurrentUser();

      const post = {
        ...postData,
        authorId: user.id,
        createdAt: new Date().toISOString(),
        status: "published",
      };

      // Save with offline sync
      return await this.offlineSync.saveWithSync("posts", post, "create");
    }

    async saveDraft(draftData) {
      const user = await this.getCurrentUser();

      const draft = {
        ...draftData,
        authorId: user.id,
        savedAt: new Date().toISOString(),
      };

      return await this.dbManager.add("drafts", draft);
    }

    async getDrafts() {
      const user = await this.getCurrentUser();
      if (!user) return [];

      return await this.dbManager.getByIndex("drafts", "authorId", user.id);
    }

    // Search functionality
    async searchPosts(query) {
      // Check session cache first
      const cacheKey = `search_${query}`;
      let results = this.sessionStorage.getItem(cacheKey);

      if (!results) {
        results = await this.postRepo.searchByTitle(query);

        // Cache for session
        this.sessionStorage.setItem(cacheKey, results, 30); // 30 minutes
      }

      return results;
    }

    // Settings management
    saveSettings(settings) {
      this.localStorage.setItem("appSettings", settings);
    }

    getSettings() {
      return (
        this.localStorage.getItem("appSettings") || {
          theme: "light",
          language: "en",
          notifications: true,
        }
      );
    }

    // Analytics data
    trackEvent(eventName, eventData) {
      const events = this.localStorage.getItem("analytics") || [];
      events.push({
        name: eventName,
        data: eventData,
        timestamp: new Date().toISOString(),
      });

      // Keep only last 100 events
      if (events.length > 100) {
        events.splice(0, events.length - 100);
      }

      this.localStorage.setItem("analytics", events);
    }

    // Data export
    async exportData() {
      const data = {
        users: await this.userRepo.findAll(),
        posts: await this.postRepo.findAll(),
        drafts: await this.getDrafts(),
        settings: this.getSettings(),
        analytics: this.localStorage.getItem("analytics") || [],
      };

      return data;
    }

    // Data import
    async importData(data) {
      try {
        // Clear existing data
        await this.dbManager.clearStore("users");
        await this.dbManager.clearStore("posts");
        await this.dbManager.clearStore("drafts");

        // Import new data
        for (const user of data.users || []) {
          await this.userRepo.create(user);
        }

        for (const post of data.posts || []) {
          await this.postRepo.create(post);
        }

        for (const draft of data.drafts || []) {
          await this.dbManager.add("drafts", draft);
        }

        // Restore settings
        if (data.settings) {
          this.saveSettings(data.settings);
        }

        console.log("     ✅ Data import completed");
        return true;
      } catch (error) {
        console.error("     ❌ Data import failed:", error);
        return false;
      }
    }
  }

  // Example usage
  async function storageExample() {
    try {
      const app = new BlogAppStorage();

      // Wait for initialization
      await new Promise((resolve) => setTimeout(resolve, 100));

      console.log("     📱 Blog app storage system ready");
      console.log("     💾 Multi-layer storage strategy implemented");
      console.log("     🔄 Offline sync capabilities enabled");
      console.log("     📊 Analytics and settings management active");
    } catch (error) {
      console.error("     ❌ Storage example failed:", error.message);
    }
  }

  setTimeout(storageExample, 1000);

  console.log("     📱 Complete app storage: Multi-layer strategy");
  console.log("     🔄 Offline support: Sync when connection restored");
  console.log("     📊 Analytics: Track user behavior locally");
  console.log("     💾 Data portability: Export/import functionality");
}

demonstrateRealWorldExamples();

/*
🎯 STORAGE APIS SUMMARY:
========================

💾 **Web Storage (Local & Session)**:
   - Simple key-value storage
   - Synchronous API (5-10MB limit)
   - Automatic serialization support
   - Expiration handling
   - Storage usage monitoring

🗄️ **IndexedDB**:
   - Client-side NoSQL database
   - Asynchronous API (large storage)
   - Complex data structures
   - Indexes and queries
   - Transaction support

🚀 **Advanced Patterns**:
   - Repository pattern for organization
   - Offline sync capabilities
   - Data migration strategies
   - Performance optimization

🌍 **Real-World Applications**:
   - Multi-layer storage strategy
   - User preferences and settings
   - Offline-first applications
   - Local caching and analytics

📋 **Best Practices**:
   - Check storage support before use
   - Handle storage quota limits
   - Implement data validation
   - Use appropriate storage type
   - Plan for data migration
   - Monitor storage usage

🚨 **Common Pitfalls**:
   - Not handling storage exceptions
   - Storing sensitive data unencrypted
   - Not implementing storage limits
   - Poor cache invalidation
   - Missing offline considerations
   - Ignoring browser storage policies
*/
