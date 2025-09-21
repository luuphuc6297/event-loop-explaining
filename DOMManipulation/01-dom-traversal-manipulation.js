/*
🌐 DOM TRAVERSAL & MANIPULATION
===============================

Comprehensive guide về DOM traversal và manipulation trong JavaScript
với performance optimizations và best practices.
*/

console.log("🌐 DOM TRAVERSAL & MANIPULATION");
console.log("================================");

// ========== 1. DOM SELECTION METHODS ==========

function demonstrateDOMSelection() {
  console.log("\n🎯 DOM SELECTION METHODS:");

  // ========== Single Element Selection ==========
  console.log("  📍 Single Element Selection:");

  // Most common selection methods
  const selectionMethods = {
    byId: 'document.getElementById("myId")',
    byQuery: 'document.querySelector(".class")',
    byClass: 'document.getElementsByClassName("class")[0]',
    byTag: 'document.getElementsByTagName("div")[0]',
  };

  console.log("     ✅ getElementById(): Fastest for ID selection");
  console.log("     ✅ querySelector(): Most flexible, CSS selectors");
  console.log("     ⚠️  getElementsByClassName(): Returns live HTMLCollection");
  console.log("     ⚠️  getElementsByTagName(): Returns live HTMLCollection");

  // ========== Multiple Elements Selection ==========
  console.log("\n  📍 Multiple Elements Selection:");

  console.log("     • querySelectorAll(): Static NodeList");
  console.log("     • getElementsByClassName(): Live HTMLCollection");
  console.log("     • getElementsByTagName(): Live HTMLCollection");

  // Performance comparison simulation
  console.log("\n  ⚡ Performance Considerations:");
  console.log(
    "     🚀 getElementById() > querySelector() > querySelectorAll()"
  );
  console.log("     💡 Cache selections when reusing");
  console.log("     ⚠️  Live collections update automatically");

  // Demonstration of live vs static collections
  if (typeof document !== "undefined") {
    // This would work in browser environment
    console.log("\n  🔄 Live vs Static Collections:");
    console.log("     Live HTMLCollection: Changes when DOM changes");
    console.log("     Static NodeList: Snapshot at query time");
  }
}

demonstrateDOMSelection();

// ========== 2. DOM TRAVERSAL TECHNIQUES ==========

function demonstrateDOMTraversal() {
  console.log("\n🗺️ DOM TRAVERSAL TECHNIQUES:");

  // ========== Parent/Child Navigation ==========
  console.log("  👨‍👩‍👧‍👦 Parent/Child Navigation:");

  const traversalMethods = {
    // Parent navigation
    parentElement: "element.parentElement",
    parentNode: "element.parentNode",
    closest: 'element.closest("selector")',

    // Child navigation
    children: "element.children",
    childNodes: "element.childNodes",
    firstElementChild: "element.firstElementChild",
    lastElementChild: "element.lastElementChild",

    // Sibling navigation
    nextElementSibling: "element.nextElementSibling",
    previousElementSibling: "element.previousElementSibling",
  };

  console.log("     📈 Parent: parentElement, parentNode, closest()");
  console.log("     📉 Children: children, childNodes, firstElementChild");
  console.log("     ↔️  Siblings: nextElementSibling, previousElementSibling");

  // ========== Advanced Traversal Patterns ==========
  console.log("\n  🔍 Advanced Traversal Patterns:");

  // Tree walking function
  function walkDOM(node, callback, skipTextNodes = true) {
    if (!node) return;

    // Skip text nodes if requested
    if (skipTextNodes && node.nodeType === Node.TEXT_NODE) {
      return;
    }

    // Process current node
    callback(node);

    // Recursively walk children
    for (let child of node.childNodes) {
      walkDOM(child, callback, skipTextNodes);
    }
  }

  // Find all elements matching condition
  function findElementsWhere(root, condition) {
    const results = [];

    walkDOM(root, (node) => {
      if (node.nodeType === Node.ELEMENT_NODE && condition(node)) {
        results.push(node);
      }
    });

    return results;
  }

  // Get element path (breadcrumb)
  function getElementPath(element) {
    const path = [];
    let current = element;

    while (current && current !== document.body) {
      let selector = current.tagName.toLowerCase();

      if (current.id) {
        selector += `#${current.id}`;
      } else if (current.className) {
        selector += `.${current.className.split(" ").join(".")}`;
      }

      path.unshift(selector);
      current = current.parentElement;
    }

    return path.join(" > ");
  }

  console.log("     🌳 Tree walking: Recursive DOM traversal");
  console.log("     🔍 Conditional finding: Custom search criteria");
  console.log("     🍞 Element path: Generate CSS selector path");

  // ========== Performance-Optimized Traversal ==========
  console.log("\n  ⚡ Performance-Optimized Traversal:");

  // Cached traversal for repeated operations
  class DOMNavigator {
    constructor(element) {
      this.element = element;
      this.cache = new Map();
    }

    getParents(selector = null) {
      const cacheKey = `parents-${selector || "all"}`;

      if (this.cache.has(cacheKey)) {
        return this.cache.get(cacheKey);
      }

      const parents = [];
      let current = this.element.parentElement;

      while (current) {
        if (!selector || current.matches(selector)) {
          parents.push(current);
        }
        current = current.parentElement;
      }

      this.cache.set(cacheKey, parents);
      return parents;
    }

    getChildren(selector = null) {
      const cacheKey = `children-${selector || "all"}`;

      if (this.cache.has(cacheKey)) {
        return this.cache.get(cacheKey);
      }

      const children = Array.from(this.element.children);
      const filtered = selector
        ? children.filter((child) => child.matches(selector))
        : children;

      this.cache.set(cacheKey, filtered);
      return filtered;
    }

    clearCache() {
      this.cache.clear();
    }
  }

  console.log("     💾 Cached navigation: Store traversal results");
  console.log("     🎯 Selective traversal: Filter by selectors");
  console.log("     🧹 Cache management: Clear when DOM changes");
}

demonstrateDOMTraversal();

// ========== 3. DOM MANIPULATION TECHNIQUES ==========

function demonstrateDOMManipulation() {
  console.log("\n🔧 DOM MANIPULATION TECHNIQUES:");

  // ========== Content Manipulation ==========
  console.log("  📝 Content Manipulation:");

  console.log("     • textContent: Plain text (safe from XSS)");
  console.log("     • innerHTML: HTML content (XSS risk)");
  console.log("     • innerText: Visible text (considers styling)");
  console.log("     • outerHTML: Element + content");

  // Safe content manipulation
  function setTextContent(element, text) {
    if (element) {
      element.textContent = text; // Always safe
    }
  }

  function setHTMLContent(element, html) {
    if (element) {
      // Sanitize HTML to prevent XSS
      const sanitized = html.replace(
        /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
        ""
      );
      element.innerHTML = sanitized;
    }
  }

  // ========== Attribute Manipulation ==========
  console.log("\n  🏷️ Attribute Manipulation:");

  const attributeMethods = {
    get: 'element.getAttribute("attr")',
    set: 'element.setAttribute("attr", "value")',
    remove: 'element.removeAttribute("attr")',
    has: 'element.hasAttribute("attr")',
    toggle: 'element.toggleAttribute("attr")',
  };

  // Batch attribute operations
  function setAttributes(element, attributes) {
    Object.entries(attributes).forEach(([key, value]) => {
      if (value === null || value === undefined) {
        element.removeAttribute(key);
      } else {
        element.setAttribute(key, value);
      }
    });
  }

  console.log("     ✅ Use getAttribute/setAttribute for custom attributes");
  console.log("     ✅ Direct property access for standard attributes");
  console.log("     💡 Batch operations for multiple attributes");

  // ========== Style Manipulation ==========
  console.log("\n  🎨 Style Manipulation:");

  console.log("     • element.style: Individual CSS properties");
  console.log("     • element.className: Full class string");
  console.log("     • element.classList: Class management API");

  // Modern class manipulation
  class StyleManager {
    constructor(element) {
      this.element = element;
    }

    // Class management
    addClass(...classes) {
      this.element.classList.add(...classes);
      return this;
    }

    removeClass(...classes) {
      this.element.classList.remove(...classes);
      return this;
    }

    toggleClass(className, force = undefined) {
      this.element.classList.toggle(className, force);
      return this;
    }

    hasClass(className) {
      return this.element.classList.contains(className);
    }

    // Style management
    setStyles(styles) {
      Object.assign(this.element.style, styles);
      return this;
    }

    getComputedStyle(property) {
      return window.getComputedStyle(this.element)[property];
    }

    // Animation helpers
    fadeIn(duration = 300) {
      this.element.style.opacity = "0";
      this.element.style.transition = `opacity ${duration}ms`;

      // Force reflow
      this.element.offsetHeight;

      this.element.style.opacity = "1";
      return this;
    }

    fadeOut(duration = 300) {
      this.element.style.transition = `opacity ${duration}ms`;
      this.element.style.opacity = "0";
      return this;
    }
  }

  console.log("     🎭 Class management: Add, remove, toggle classes");
  console.log("     🎨 Style management: Set multiple styles at once");
  console.log("     ✨ Animation helpers: Fade in/out transitions");
}

demonstrateDOMManipulation();

// ========== 4. ELEMENT CREATION & INSERTION ==========

function demonstrateElementCreation() {
  console.log("\n🏗️ ELEMENT CREATION & INSERTION:");

  // ========== Element Creation Methods ==========
  console.log("  🔨 Element Creation Methods:");

  // Basic element creation
  function createElement(tagName, attributes = {}, textContent = "") {
    const element = document.createElement(tagName);

    // Set attributes
    Object.entries(attributes).forEach(([key, value]) => {
      element.setAttribute(key, value);
    });

    // Set text content
    if (textContent) {
      element.textContent = textContent;
    }

    return element;
  }

  // Advanced element factory
  class ElementFactory {
    static create(config) {
      const { tag, attributes = {}, styles = {}, children = [], text } = config;

      const element = document.createElement(tag);

      // Set attributes
      Object.entries(attributes).forEach(([key, value]) => {
        element.setAttribute(key, value);
      });

      // Set styles
      Object.assign(element.style, styles);

      // Set text content
      if (text) {
        element.textContent = text;
      }

      // Add children
      children.forEach((child) => {
        if (typeof child === "string") {
          element.appendChild(document.createTextNode(child));
        } else if (child instanceof HTMLElement) {
          element.appendChild(child);
        } else {
          element.appendChild(ElementFactory.create(child));
        }
      });

      return element;
    }

    // Template-based creation
    static fromTemplate(template, data = {}) {
      const temp = document.createElement("div");
      temp.innerHTML = template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
        return data[key] || "";
      });
      return temp.firstElementChild;
    }

    // Clone with modifications
    static clone(element, modifications = {}) {
      const clone = element.cloneNode(true);

      Object.entries(modifications).forEach(([key, value]) => {
        if (key === "textContent") {
          clone.textContent = value;
        } else if (key === "innerHTML") {
          clone.innerHTML = value;
        } else {
          clone.setAttribute(key, value);
        }
      });

      return clone;
    }
  }

  console.log("     🔨 Basic creation: createElement with config");
  console.log("     🏭 Factory pattern: Advanced element creation");
  console.log("     📋 Template-based: HTML templates with data");
  console.log("     📄 Cloning: Copy existing elements");

  // ========== Insertion Methods ==========
  console.log("\n  📍 Insertion Methods:");

  const insertionMethods = {
    appendChild: "parent.appendChild(child)",
    insertBefore: "parent.insertBefore(child, reference)",
    insertAdjacentElement: "element.insertAdjacentElement(position, element)",
    insertAdjacentHTML: "element.insertAdjacentHTML(position, html)",
    prepend: "parent.prepend(child)",
    append: "parent.append(child)",
    before: "element.before(newElement)",
    after: "element.after(newElement)",
    replaceWith: "element.replaceWith(newElement)",
  };

  // Batch insertion with DocumentFragment
  function insertMultipleElements(parent, elements) {
    const fragment = document.createDocumentFragment();

    elements.forEach((element) => {
      fragment.appendChild(element);
    });

    parent.appendChild(fragment);
  }

  // Position-aware insertion
  function insertAtPosition(parent, element, position) {
    const children = Array.from(parent.children);

    if (position <= 0) {
      parent.prepend(element);
    } else if (position >= children.length) {
      parent.append(element);
    } else {
      parent.insertBefore(element, children[position]);
    }
  }

  console.log("     📋 DocumentFragment: Efficient batch insertion");
  console.log("     📍 Position control: Insert at specific index");
  console.log("     🔄 Modern methods: append, prepend, before, after");

  // ========== Performance Optimization ==========
  console.log("\n  ⚡ Performance Optimization:");

  // Efficient list rendering
  class ListRenderer {
    constructor(container) {
      this.container = container;
      this.items = [];
    }

    // Virtual rendering for large lists
    renderItems(items, template) {
      // Clear existing content
      this.container.innerHTML = "";

      // Use DocumentFragment for batch operation
      const fragment = document.createDocumentFragment();

      items.forEach((item) => {
        const element = ElementFactory.fromTemplate(template, item);
        fragment.appendChild(element);
      });

      this.container.appendChild(fragment);
      this.items = items;
    }

    // Incremental updates
    updateItem(index, newData, template) {
      const existingElement = this.container.children[index];
      if (existingElement) {
        const newElement = ElementFactory.fromTemplate(template, newData);
        existingElement.replaceWith(newElement);
        this.items[index] = newData;
      }
    }

    // Add items efficiently
    addItems(newItems, template) {
      const fragment = document.createDocumentFragment();

      newItems.forEach((item) => {
        const element = ElementFactory.fromTemplate(template, item);
        fragment.appendChild(element);
      });

      this.container.appendChild(fragment);
      this.items.push(...newItems);
    }

    // Remove items by filter
    removeItemsWhere(predicate) {
      const elementsToRemove = [];

      this.items.forEach((item, index) => {
        if (predicate(item, index)) {
          elementsToRemove.push(this.container.children[index]);
        }
      });

      elementsToRemove.forEach((element) => {
        if (element && element.parentNode) {
          element.parentNode.removeChild(element);
        }
      });

      this.items = this.items.filter((item, index) => !predicate(item, index));
    }
  }

  console.log("     📋 Batch operations: Use DocumentFragment");
  console.log("     🔄 Incremental updates: Update only changed items");
  console.log("     📊 Virtual rendering: Handle large datasets");
  console.log("     🗑️ Efficient removal: Filter-based deletion");
}

demonstrateElementCreation();

// ========== 5. PERFORMANCE BEST PRACTICES ==========

function demonstratePerformanceBestPractices() {
  console.log("\n⚡ PERFORMANCE BEST PRACTICES:");

  // ========== DOM Query Optimization ==========
  console.log("  🎯 DOM Query Optimization:");

  // Query caching
  class DOMCache {
    constructor() {
      this.cache = new Map();
    }

    get(selector) {
      if (!this.cache.has(selector)) {
        const element = document.querySelector(selector);
        this.cache.set(selector, element);
      }
      return this.cache.get(selector);
    }

    getAll(selector) {
      const cacheKey = `all:${selector}`;
      if (!this.cache.has(cacheKey)) {
        const elements = Array.from(document.querySelectorAll(selector));
        this.cache.set(cacheKey, elements);
      }
      return this.cache.get(cacheKey);
    }

    invalidate(selector) {
      this.cache.delete(selector);
      this.cache.delete(`all:${selector}`);
    }

    clear() {
      this.cache.clear();
    }
  }

  console.log("     💾 Cache queries: Store frequently accessed elements");
  console.log("     🗑️ Cache invalidation: Clear when DOM changes");

  // ========== Batch Operations ==========
  console.log("\n  📦 Batch Operations:");

  // Batch DOM updates
  class DOMBatch {
    constructor() {
      this.operations = [];
    }

    add(operation) {
      this.operations.push(operation);
      return this;
    }

    execute() {
      // Group operations by type for efficiency
      const reads = this.operations.filter((op) => op.type === "read");
      const writes = this.operations.filter((op) => op.type === "write");

      // Execute all reads first
      const readResults = reads.map((op) => op.execute());

      // Then execute all writes
      const writeResults = writes.map((op) => op.execute());

      this.operations = [];
      return { readResults, writeResults };
    }

    // Helper methods
    read(element, property) {
      return this.add({
        type: "read",
        execute: () => element[property],
      });
    }

    write(element, property, value) {
      return this.add({
        type: "write",
        execute: () => {
          element[property] = value;
        },
      });
    }

    style(element, styles) {
      return this.add({
        type: "write",
        execute: () => Object.assign(element.style, styles),
      });
    }
  }

  // Layout thrashing prevention
  function avoidLayoutThrashing(elements, updates) {
    // Separate reads and writes
    const measurements = elements.map((el) => ({
      element: el,
      width: el.offsetWidth,
      height: el.offsetHeight,
    }));

    // Apply all updates based on measurements
    measurements.forEach(({ element, width, height }, index) => {
      const update = updates[index];
      if (update) {
        update(element, width, height);
      }
    });
  }

  console.log("     🔄 Batch reads/writes: Separate DOM access patterns");
  console.log("     📏 Avoid layout thrashing: Group measurements");

  // ========== Memory Management ==========
  console.log("\n  🧠 Memory Management:");

  // Cleanup helper
  class DOMCleanup {
    constructor() {
      this.observers = new Set();
      this.listeners = new Map();
    }

    // Track event listeners for cleanup
    addEventListener(element, event, handler, options) {
      element.addEventListener(event, handler, options);

      if (!this.listeners.has(element)) {
        this.listeners.set(element, []);
      }
      this.listeners.get(element).push({ event, handler, options });
    }

    // Track observers for cleanup
    observe(observer, target, options) {
      observer.observe(target, options);
      this.observers.add(observer);
    }

    // Clean up all tracked resources
    cleanup() {
      // Remove event listeners
      this.listeners.forEach((listeners, element) => {
        listeners.forEach(({ event, handler, options }) => {
          element.removeEventListener(event, handler, options);
        });
      });
      this.listeners.clear();

      // Disconnect observers
      this.observers.forEach((observer) => observer.disconnect());
      this.observers.clear();
    }
  }

  // WeakMap for element data storage
  const elementData = new WeakMap();

  function setElementData(element, data) {
    elementData.set(element, data);
  }

  function getElementData(element) {
    return elementData.get(element);
  }

  console.log("     🧹 Resource cleanup: Track and remove listeners");
  console.log("     💪 WeakMap storage: Automatic memory management");
  console.log("     👀 Observer cleanup: Disconnect when done");
}

demonstratePerformanceBestPractices();

/*
🎯 DOM MANIPULATION SUMMARY:
============================

🎯 **Selection & Traversal**:
   - Use getElementById() for fastest single element access
   - Cache frequently accessed elements
   - Understand live vs static collections
   - Use closest() for parent traversal with conditions

🔧 **Manipulation Techniques**:
   - Prefer textContent over innerHTML for security
   - Use classList for class management
   - Batch attribute and style changes
   - Use DocumentFragment for multiple insertions

⚡ **Performance Optimization**:
   - Cache DOM queries
   - Batch read/write operations
   - Avoid layout thrashing
   - Use efficient traversal patterns

🧠 **Memory Management**:
   - Clean up event listeners
   - Use WeakMap for element data
   - Disconnect observers when done
   - Track and cleanup resources

🔄 **Modern Patterns**:
   - Element factory patterns
   - Template-based creation
   - Virtual rendering for large lists
   - Incremental updates

🚨 **Common Pitfalls**:
   - Layout thrashing with mixed reads/writes
   - Memory leaks from unremoved listeners
   - XSS vulnerabilities with innerHTML
   - Performance issues with live collections
   - Not caching frequently accessed elements
*/
