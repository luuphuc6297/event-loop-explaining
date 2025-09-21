/*
🌐 FETCH API COMPREHENSIVE GUIDE
================================

Deep dive về Fetch API, advanced patterns, error handling,
request/response interceptors và real-world implementations.
*/

console.log("🌐 FETCH API COMPREHENSIVE GUIDE");
console.log("================================");

// ========== 1. FETCH API FUNDAMENTALS ==========

function demonstrateFetchFundamentals() {
  console.log("\n📡 FETCH API FUNDAMENTALS:");

  // ========== Basic Fetch Syntax ==========
  console.log("  🎯 Basic Fetch Syntax:");

  async function basicFetch() {
    try {
      // Simple GET request
      const response = await fetch(
        "https://jsonplaceholder.typicode.com/posts/1"
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("     ✅ Basic fetch successful:", data.title);
    } catch (error) {
      console.error("     ❌ Fetch error:", error.message);
    }
  }

  // ========== Request Methods ==========
  console.log("\n  🔧 HTTP Methods:");

  const httpMethods = {
    // GET - Retrieve data
    get: {
      method: "GET",
      description: "Retrieve data from server",
    },

    // POST - Create new resource
    post: {
      method: "POST",
      body: JSON.stringify({ title: "New Post" }),
      headers: { "Content-Type": "application/json" },
      description: "Create new resource",
    },

    // PUT - Update entire resource
    put: {
      method: "PUT",
      body: JSON.stringify({ id: 1, title: "Updated Post" }),
      headers: { "Content-Type": "application/json" },
      description: "Update entire resource",
    },

    // PATCH - Partial update
    patch: {
      method: "PATCH",
      body: JSON.stringify({ title: "Partially Updated" }),
      headers: { "Content-Type": "application/json" },
      description: "Partial resource update",
    },

    // DELETE - Remove resource
    delete: {
      method: "DELETE",
      description: "Delete resource",
    },
  };

  console.log("     📥 GET: Retrieve data");
  console.log("     📤 POST: Create new resource");
  console.log("     🔄 PUT: Update entire resource");
  console.log("     ✏️ PATCH: Partial update");
  console.log("     🗑️ DELETE: Remove resource");

  // ========== Request Configuration ==========
  console.log("\n  ⚙️ Request Configuration:");

  const requestConfig = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer token123",
      Accept: "application/json",
      "User-Agent": "MyApp/1.0",
    },
    body: JSON.stringify({
      title: "Advanced Request",
      content: "With full configuration",
    }),
    mode: "cors", // cors, no-cors, same-origin
    credentials: "include", // include, same-origin, omit
    cache: "no-cache", // default, no-cache, reload, force-cache
    redirect: "follow", // follow, error, manual
    referrerPolicy: "no-referrer", // no-referrer, origin, same-origin
  };

  console.log("     🏷️ Headers: Content-Type, Authorization, etc.");
  console.log("     🌐 Mode: CORS settings");
  console.log("     🍪 Credentials: Cookie handling");
  console.log("     💾 Cache: Caching behavior");

  // Example of configured request
  async function configuredRequest() {
    try {
      const response = await fetch(
        "https://jsonplaceholder.typicode.com/posts",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: "Test Post",
            body: "This is a test post",
            userId: 1,
          }),
        }
      );

      const data = await response.json();
      console.log("     ✅ Configured request successful, ID:", data.id);
    } catch (error) {
      console.error("     ❌ Configured request failed:", error.message);
    }
  }

  // Run examples
  basicFetch();
  setTimeout(configuredRequest, 1000);
}

demonstrateFetchFundamentals();

// ========== 2. ADVANCED FETCH PATTERNS ==========

function demonstrateAdvancedPatterns() {
  console.log("\n🚀 ADVANCED FETCH PATTERNS:");

  // ========== Fetch with Timeout ==========
  console.log("  ⏱️ Fetch with Timeout:");

  function fetchWithTimeout(url, options = {}, timeout = 5000) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);

    return fetch(url, {
      ...options,
      signal: controller.signal,
    }).finally(() => {
      clearTimeout(id);
    });
  }

  async function timeoutExample() {
    try {
      const response = await fetchWithTimeout(
        "https://jsonplaceholder.typicode.com/posts/1",
        {},
        3000 // 3 second timeout
      );

      const data = await response.json();
      console.log("     ✅ Timeout fetch successful");
    } catch (error) {
      if (error.name === "AbortError") {
        console.log("     ⏱️ Request timed out");
      } else {
        console.error("     ❌ Timeout fetch error:", error.message);
      }
    }
  }

  // ========== Retry Mechanism ==========
  console.log("\n  🔄 Retry Mechanism:");

  async function fetchWithRetry(
    url,
    options = {},
    maxRetries = 3,
    retryDelay = 1000
  ) {
    let lastError;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch(url, options);

        // Consider 5xx errors as retryable
        if (!response.ok && response.status >= 500 && attempt < maxRetries) {
          throw new Error(`Server error: ${response.status}`);
        }

        return response;
      } catch (error) {
        lastError = error;

        if (attempt < maxRetries) {
          console.log(`     🔄 Retry attempt ${attempt + 1}/${maxRetries}`);
          await new Promise((resolve) =>
            setTimeout(resolve, retryDelay * Math.pow(2, attempt))
          );
        }
      }
    }

    throw lastError;
  }

  // ========== Parallel Requests ==========
  console.log("\n  ⚡ Parallel Requests:");

  async function parallelRequests() {
    const urls = [
      "https://jsonplaceholder.typicode.com/posts/1",
      "https://jsonplaceholder.typicode.com/posts/2",
      "https://jsonplaceholder.typicode.com/posts/3",
    ];

    try {
      // Parallel execution
      console.time("     Parallel requests");
      const responses = await Promise.all(urls.map((url) => fetch(url)));

      const data = await Promise.all(
        responses.map((response) => response.json())
      );
      console.timeEnd("     Parallel requests");

      console.log(`     ✅ Fetched ${data.length} posts in parallel`);
    } catch (error) {
      console.error("     ❌ Parallel requests failed:", error.message);
    }
  }

  // ========== Controlled Concurrency ==========
  console.log("\n  🎛️ Controlled Concurrency:");

  class ConcurrencyController {
    constructor(limit = 3) {
      this.limit = limit;
      this.running = 0;
      this.queue = [];
    }

    async fetch(url, options = {}) {
      return new Promise((resolve, reject) => {
        this.queue.push({ url, options, resolve, reject });
        this.process();
      });
    }

    async process() {
      if (this.running >= this.limit || this.queue.length === 0) {
        return;
      }

      this.running++;
      const { url, options, resolve, reject } = this.queue.shift();

      try {
        const response = await fetch(url, options);
        resolve(response);
      } catch (error) {
        reject(error);
      } finally {
        this.running--;
        this.process(); // Process next in queue
      }
    }
  }

  async function controlledConcurrencyExample() {
    const controller = new ConcurrencyController(2); // Max 2 concurrent requests
    const urls = Array.from(
      { length: 10 },
      (_, i) => `https://jsonplaceholder.typicode.com/posts/${i + 1}`
    );

    console.time("     Controlled concurrency");

    const promises = urls.map((url) => controller.fetch(url));
    const responses = await Promise.all(promises);

    console.timeEnd("     Controlled concurrency");
    console.log(
      `     ✅ Processed ${responses.length} requests with concurrency limit`
    );
  }

  // ========== Request/Response Interceptors ==========
  console.log("\n  🔗 Request/Response Interceptors:");

  class FetchInterceptor {
    constructor() {
      this.requestInterceptors = [];
      this.responseInterceptors = [];
    }

    // Add request interceptor
    addRequestInterceptor(interceptor) {
      this.requestInterceptors.push(interceptor);
    }

    // Add response interceptor
    addResponseInterceptor(interceptor) {
      this.responseInterceptors.push(interceptor);
    }

    async fetch(url, options = {}) {
      // Apply request interceptors
      let finalOptions = { ...options };

      for (const interceptor of this.requestInterceptors) {
        const result = await interceptor(url, finalOptions);
        if (result) {
          finalOptions = { ...finalOptions, ...result };
        }
      }

      // Make request
      let response = await fetch(url, finalOptions);

      // Apply response interceptors
      for (const interceptor of this.responseInterceptors) {
        response = (await interceptor(response)) || response;
      }

      return response;
    }
  }

  // Example interceptors
  const apiClient = new FetchInterceptor();

  // Request interceptor - add auth token
  apiClient.addRequestInterceptor(async (url, options) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      return {
        headers: {
          ...options.headers,
          Authorization: `Bearer ${token}`,
        },
      };
    }
  });

  // Response interceptor - handle errors
  apiClient.addResponseInterceptor(async (response) => {
    if (response.status === 401) {
      console.log("     🔑 Unauthorized - redirecting to login");
      // Handle token refresh or redirect
    }

    if (!response.ok) {
      console.log(
        `     ⚠️ Response interceptor caught error: ${response.status}`
      );
    }

    return response;
  });

  // Run examples
  timeoutExample();
  setTimeout(parallelRequests, 2000);
  setTimeout(controlledConcurrencyExample, 4000);

  console.log("     ⏱️ Timeout: Prevent hanging requests");
  console.log("     🔄 Retry: Handle transient failures");
  console.log("     ⚡ Parallel: Improve performance");
  console.log("     🎛️ Concurrency: Control resource usage");
  console.log("     🔗 Interceptors: Centralized request/response handling");
}

demonstrateAdvancedPatterns();

// ========== 3. ERROR HANDLING & RESPONSE PROCESSING ==========

function demonstrateErrorHandling() {
  console.log("\n❌ ERROR HANDLING & RESPONSE PROCESSING:");

  // ========== Comprehensive Error Handling ==========
  console.log("  🛡️ Comprehensive Error Handling:");

  class FetchError extends Error {
    constructor(message, response = null, request = null) {
      super(message);
      this.name = "FetchError";
      this.response = response;
      this.request = request;
      this.timestamp = new Date().toISOString();
    }
  }

  class ApiClient {
    constructor(baseURL = "", defaultHeaders = {}) {
      this.baseURL = baseURL;
      this.defaultHeaders = defaultHeaders;
    }

    async request(endpoint, options = {}) {
      const url = this.baseURL + endpoint;
      const config = {
        headers: {
          "Content-Type": "application/json",
          ...this.defaultHeaders,
          ...options.headers,
        },
        ...options,
      };

      try {
        console.log(`     📤 Making request to: ${endpoint}`);

        const response = await fetch(url, config);

        // Handle different response scenarios
        if (!response.ok) {
          await this.handleErrorResponse(response, config);
        }

        return await this.processResponse(response);
      } catch (error) {
        return this.handleError(error, url, config);
      }
    }

    async processResponse(response) {
      const contentType = response.headers.get("content-type");

      if (contentType?.includes("application/json")) {
        const data = await response.json();
        console.log("     ✅ JSON response processed");
        return data;
      } else if (contentType?.includes("text/")) {
        const text = await response.text();
        console.log("     ✅ Text response processed");
        return text;
      } else if (contentType?.includes("application/octet-stream")) {
        const blob = await response.blob();
        console.log("     ✅ Binary response processed");
        return blob;
      } else {
        console.log("     ✅ Raw response returned");
        return response;
      }
    }

    async handleErrorResponse(response, request) {
      const status = response.status;
      let errorMessage = `HTTP ${status}: ${response.statusText}`;
      let errorData = null;

      try {
        // Try to extract error details from response body
        const contentType = response.headers.get("content-type");
        if (contentType?.includes("application/json")) {
          errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        }
      } catch (parseError) {
        console.log("     ⚠️ Could not parse error response");
      }

      // Handle specific status codes
      switch (status) {
        case 400:
          console.log("     ❌ Bad Request - Invalid parameters");
          break;
        case 401:
          console.log("     🔑 Unauthorized - Authentication required");
          break;
        case 403:
          console.log("     🚫 Forbidden - Insufficient permissions");
          break;
        case 404:
          console.log("     🔍 Not Found - Resource does not exist");
          break;
        case 429:
          console.log("     ⏳ Rate Limited - Too many requests");
          break;
        case 500:
          console.log("     💥 Server Error - Internal server error");
          break;
        default:
          console.log(`     ❓ Unexpected status: ${status}`);
      }

      throw new FetchError(errorMessage, response, request);
    }

    handleError(error, url, request) {
      if (error.name === "AbortError") {
        console.log("     ⏹️ Request aborted");
        throw new FetchError("Request was aborted", null, request);
      } else if (error.name === "TypeError") {
        console.log("     🌐 Network error or CORS issue");
        throw new FetchError("Network error or CORS issue", null, request);
      } else if (error instanceof FetchError) {
        // Re-throw our custom errors
        throw error;
      } else {
        console.log("     ❓ Unexpected error:", error.message);
        throw new FetchError(
          `Unexpected error: ${error.message}`,
          null,
          request
        );
      }
    }
  }

  // ========== Response Type Handling ==========
  console.log("\n  📊 Response Type Handling:");

  class ResponseProcessor {
    static async processJSON(response) {
      try {
        return await response.json();
      } catch (error) {
        throw new Error("Invalid JSON response");
      }
    }

    static async processText(response) {
      return await response.text();
    }

    static async processBlob(response) {
      return await response.blob();
    }

    static async processArrayBuffer(response) {
      return await response.arrayBuffer();
    }

    static async processFormData(response) {
      return await response.formData();
    }

    static async autoProcess(response) {
      const contentType = response.headers.get("content-type") || "";

      if (contentType.includes("application/json")) {
        return this.processJSON(response);
      } else if (contentType.includes("text/")) {
        return this.processText(response);
      } else if (contentType.includes("multipart/form-data")) {
        return this.processFormData(response);
      } else {
        return this.processBlob(response);
      }
    }
  }

  // ========== Validation & Schema Checking ==========
  console.log("\n  ✅ Response Validation:");

  class ResponseValidator {
    static validatePost(data) {
      const required = ["id", "title", "body", "userId"];
      const missing = required.filter((field) => !(field in data));

      if (missing.length > 0) {
        throw new Error(`Missing required fields: ${missing.join(", ")}`);
      }

      if (typeof data.id !== "number") {
        throw new Error("ID must be a number");
      }

      if (typeof data.title !== "string" || data.title.length === 0) {
        throw new Error("Title must be a non-empty string");
      }

      return true;
    }

    static validateArray(data, itemValidator) {
      if (!Array.isArray(data)) {
        throw new Error("Expected an array");
      }

      data.forEach((item, index) => {
        try {
          itemValidator(item);
        } catch (error) {
          throw new Error(`Item ${index}: ${error.message}`);
        }
      });

      return true;
    }
  }

  // Example usage
  async function errorHandlingExample() {
    const api = new ApiClient("https://jsonplaceholder.typicode.com");

    try {
      // Valid request
      const post = await api.request("/posts/1");
      ResponseValidator.validatePost(post);
      console.log("     ✅ Valid post retrieved and validated");

      // Invalid request (will cause 404)
      try {
        await api.request("/posts/999999");
      } catch (error) {
        console.log(`     📝 Caught expected error: ${error.message}`);
      }
    } catch (error) {
      console.error("     ❌ Unexpected error in example:", error.message);
    }
  }

  setTimeout(errorHandlingExample, 1000);

  console.log("     🛡️ Comprehensive error handling for all scenarios");
  console.log("     📊 Automatic response type detection and processing");
  console.log("     ✅ Response validation and schema checking");
  console.log("     🔍 Detailed error messages with context");
}

demonstrateErrorHandling();

// ========== 4. REAL-WORLD PATTERNS ==========

function demonstrateRealWorldPatterns() {
  console.log("\n🌍 REAL-WORLD PATTERNS:");

  // ========== API Client with Caching ==========
  console.log("  💾 API Client with Caching:");

  class CachedApiClient {
    constructor(baseURL, cacheOptions = {}) {
      this.baseURL = baseURL;
      this.cache = new Map();
      this.cacheTimeout = cacheOptions.timeout || 5 * 60 * 1000; // 5 minutes
      this.maxCacheSize = cacheOptions.maxSize || 100;
    }

    generateCacheKey(url, options) {
      const method = options.method || "GET";
      const body = options.body || "";
      return `${method}:${url}:${body}`;
    }

    getCachedResponse(cacheKey) {
      const cached = this.cache.get(cacheKey);

      if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
        console.log("     💾 Cache hit");
        return cached.data;
      }

      if (cached) {
        this.cache.delete(cacheKey); // Remove expired cache
      }

      return null;
    }

    setCachedResponse(cacheKey, data) {
      // Implement LRU eviction if cache is full
      if (this.cache.size >= this.maxCacheSize) {
        const firstKey = this.cache.keys().next().value;
        this.cache.delete(firstKey);
      }

      this.cache.set(cacheKey, {
        data: data,
        timestamp: Date.now(),
      });
    }

    async fetch(endpoint, options = {}) {
      const url = this.baseURL + endpoint;
      const cacheKey = this.generateCacheKey(url, options);

      // Only cache GET requests
      if (!options.method || options.method === "GET") {
        const cached = this.getCachedResponse(cacheKey);
        if (cached) {
          return cached;
        }
      }

      const response = await fetch(url, options);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      // Cache successful GET responses
      if (!options.method || options.method === "GET") {
        this.setCachedResponse(cacheKey, data);
      }

      return data;
    }

    clearCache() {
      this.cache.clear();
      console.log("     🧹 Cache cleared");
    }
  }

  // ========== File Upload with Progress ==========
  console.log("\n  📤 File Upload with Progress:");

  class FileUploader {
    constructor(endpoint) {
      this.endpoint = endpoint;
    }

    async uploadFile(file, onProgress = null) {
      return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        const formData = new FormData();
        formData.append("file", file);

        // Track upload progress
        xhr.upload.addEventListener("progress", (event) => {
          if (event.lengthComputable && onProgress) {
            const percentComplete = (event.loaded / event.total) * 100;
            onProgress(percentComplete, event.loaded, event.total);
          }
        });

        xhr.addEventListener("load", () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const response = JSON.parse(xhr.responseText);
              resolve(response);
            } catch (error) {
              resolve(xhr.responseText);
            }
          } else {
            reject(new Error(`Upload failed: ${xhr.status}`));
          }
        });

        xhr.addEventListener("error", () => {
          reject(new Error("Upload failed due to network error"));
        });

        xhr.open("POST", this.endpoint);
        xhr.send(formData);
      });
    }

    // Alternative using fetch with ReadableStream (more modern)
    async uploadWithFetch(file, onProgress = null) {
      const formData = new FormData();
      formData.append("file", file);

      // Note: Fetch doesn't support upload progress natively
      // This is a simplified version
      const response = await fetch(this.endpoint, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.status}`);
      }

      return await response.json();
    }
  }

  // ========== Pagination Handler ==========
  console.log("\n  📄 Pagination Handler:");

  class PaginationHandler {
    constructor(apiClient, endpoint) {
      this.apiClient = apiClient;
      this.endpoint = endpoint;
      this.currentPage = 1;
      this.totalPages = null;
      this.items = [];
    }

    async fetchPage(page = 1, limit = 10) {
      const params = new URLSearchParams({
        _page: page.toString(),
        _limit: limit.toString(),
      });

      const response = await fetch(`${this.endpoint}?${params}`);

      if (!response.ok) {
        throw new Error(`Failed to fetch page ${page}`);
      }

      const data = await response.json();

      // Extract pagination info from headers (JSONPlaceholder style)
      const totalCount = response.headers.get("x-total-count");
      if (totalCount) {
        this.totalPages = Math.ceil(parseInt(totalCount) / limit);
      }

      return data;
    }

    async next() {
      if (this.totalPages && this.currentPage >= this.totalPages) {
        return null;
      }

      const data = await this.fetchPage(this.currentPage + 1);
      this.currentPage++;
      this.items.push(...data);

      return data;
    }

    async previous() {
      if (this.currentPage <= 1) {
        return null;
      }

      const data = await this.fetchPage(this.currentPage - 1);
      this.currentPage--;

      return data;
    }

    async fetchAll() {
      const allItems = [];
      let page = 1;

      while (true) {
        const data = await this.fetchPage(page);

        if (data.length === 0) {
          break;
        }

        allItems.push(...data);
        page++;
      }

      return allItems;
    }
  }

  // ========== GraphQL Client ==========
  console.log("\n  🔗 GraphQL Client:");

  class GraphQLClient {
    constructor(endpoint, defaultHeaders = {}) {
      this.endpoint = endpoint;
      this.defaultHeaders = defaultHeaders;
    }

    async query(query, variables = {}) {
      const response = await fetch(this.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...this.defaultHeaders,
        },
        body: JSON.stringify({
          query: query,
          variables: variables,
        }),
      });

      if (!response.ok) {
        throw new Error(`GraphQL request failed: ${response.status}`);
      }

      const result = await response.json();

      if (result.errors) {
        throw new Error(
          `GraphQL errors: ${result.errors.map((e) => e.message).join(", ")}`
        );
      }

      return result.data;
    }

    async mutation(mutation, variables = {}) {
      return this.query(mutation, variables);
    }
  }

  // Example usage
  async function realWorldExample() {
    // Cached API client
    const api = new CachedApiClient("https://jsonplaceholder.typicode.com");

    try {
      // First call - will fetch from API
      console.time("     First API call");
      const post1 = await api.fetch("/posts/1");
      console.timeEnd("     First API call");

      // Second call - will use cache
      console.time("     Cached API call");
      const post2 = await api.fetch("/posts/1");
      console.timeEnd("     Cached API call");

      console.log("     ✅ Caching demo completed");

      // Pagination example
      const paginator = new PaginationHandler(
        null,
        "https://jsonplaceholder.typicode.com/posts"
      );
      const firstPage = await paginator.fetchPage(1, 5);
      console.log(`     📄 Fetched page with ${firstPage.length} items`);
    } catch (error) {
      console.error("     ❌ Real-world example error:", error.message);
    }
  }

  setTimeout(realWorldExample, 1000);

  console.log("     💾 Caching: LRU cache with TTL");
  console.log("     📤 File uploads: Progress tracking");
  console.log("     📄 Pagination: Automatic page management");
  console.log("     🔗 GraphQL: Query and mutation support");
}

demonstrateRealWorldPatterns();

/*
🎯 FETCH API SUMMARY:
=====================

📡 **Fundamentals**:
   - Modern promise-based HTTP client
   - Support for all HTTP methods
   - Flexible request configuration
   - Built-in JSON, text, blob handling

🚀 **Advanced Patterns**:
   - Timeout handling with AbortController
   - Retry mechanisms with exponential backoff
   - Parallel and controlled concurrency
   - Request/response interceptors

❌ **Error Handling**:
   - Comprehensive error types
   - Status code specific handling
   - Response type validation
   - Network error detection

🌍 **Real-World Applications**:
   - Caching with LRU and TTL
   - File uploads with progress
   - Pagination handling
   - GraphQL client implementation

📋 **Best Practices**:
   - Always handle errors properly
   - Use timeouts to prevent hanging
   - Implement retry for transient failures
   - Cache responses when appropriate
   - Validate response data
   - Use AbortController for cancellation

🚨 **Common Pitfalls**:
   - Not checking response.ok status
   - Missing error handling
   - No timeout implementation
   - Inefficient parallel requests
   - Poor cache invalidation
   - Security issues with CORS
*/
