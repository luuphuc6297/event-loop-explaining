/*
🎧 EVENT LISTENERS & ADVANCED HANDLING
======================================

Deep dive về event listeners, advanced handling patterns,
performance optimization và real-world implementations.
*/

console.log('🎧 EVENT LISTENERS & ADVANCED HANDLING');
console.log('======================================');

// ========== 1. EVENT LISTENER FUNDAMENTALS ==========

function demonstrateEventListenerFundamentals() {
  console.log('\n🎯 EVENT LISTENER FUNDAMENTALS:');
  
  // ========== Basic Event Listener Registration ==========
  console.log('  📝 Basic Event Listener Registration:');
  
  // Different ways to register event listeners
  const listenerMethods = {
    // Method 1: HTML inline (avoid)
    htmlInline: `<button onclick="handleClick()">Click me</button>`,
    
    // Method 2: DOM property (overwrites existing)
    domProperty: `element.onclick = function(event) { ... }`,
    
    // Method 3: addEventListener (recommended)
    addEventListener: `element.addEventListener('click', handler, options)`
  };
  
  console.log('     ❌ HTML inline: Security risk, not maintainable');
  console.log('     ⚠️ DOM property: Overwrites existing listeners');
  console.log('     ✅ addEventListener: Multiple listeners, better control');
  
  // ========== addEventListener Options ==========
  console.log('\n  ⚙️ addEventListener Options:');
  
  const eventOptions = {
    // Boolean for capture
    capture: `element.addEventListener('click', handler, true)`,
    
    // Object with options
    optionsObject: `element.addEventListener('click', handler, {
      capture: false,    // Capture phase vs bubbling
      once: true,        // Remove after first execution
      passive: true,     // Never calls preventDefault
      signal: controller.signal  // AbortController for cleanup
    })`
  };
  
  console.log('     🎯 capture: true = capturing phase, false = bubbling');
  console.log('     🔄 once: Automatically remove after first execution');
  console.log('     😴 passive: Better performance, cannot preventDefault');
  console.log('     🛑 signal: Modern cleanup with AbortController');
  
  // ========== Event Object Deep Dive ==========
  console.log('\n  📋 Event Object Properties:');
  
  function analyzeEvent(event) {
    const eventInfo = {
      // Basic properties
      type: event.type,
      target: event.target,
      currentTarget: event.currentTarget,
      
      // Timing
      timeStamp: event.timeStamp,
      isTrusted: event.isTrusted,
      
      // Mouse events
      clientX: event.clientX,
      clientY: event.clientY,
      pageX: event.pageX,
      pageY: event.pageY,
      offsetX: event.offsetX,
      offsetY: event.offsetY,
      
      // Keyboard events
      key: event.key,
      code: event.code,
      keyCode: event.keyCode,
      
      // Modifiers
      altKey: event.altKey,
      ctrlKey: event.ctrlKey,
      shiftKey: event.shiftKey,
      metaKey: event.metaKey
    };
    
    return eventInfo;
  }
  
  console.log('     🎯 target vs currentTarget: Where event originated vs where listener attached');
  console.log('     🖱️ Mouse coordinates: client, page, offset for different positioning');
  console.log('     ⌨️ Keyboard info: key (character), code (physical key), keyCode (legacy)');
  console.log('     🎛️ Modifiers: Alt, Ctrl, Shift, Meta (Cmd/Win) key states');
}

demonstrateEventListenerFundamentals();

// ========== 2. CONTEXT & BINDING ==========

function demonstrateContextBinding() {
  console.log('\n🎭 CONTEXT & BINDING:');
  
  // ========== Context Problems ==========
  console.log('  ⚠️ Common Context Problems:');
  
  class ComponentWithContextIssues {
    constructor(element) {
      this.element = element;
      this.data = { count: 0 };
      this.setupBadListeners();
    }
    
    setupBadListeners() {
      // ❌ BAD: Lost context
      this.element.addEventListener('click', this.handleClick); // 'this' is element!
      
      // ❌ BAD: Creates new function each time
      this.element.addEventListener('mouseover', function(event) {
        this.handleHover(event); // 'this' is element, not component!
      });
    }
    
    handleClick(event) {
      console.log('     ❌ Context lost - this:', this); // this = element
      // this.data is undefined!
    }
    
    handleHover(event) {
      console.log('     ❌ Cannot access component data');
    }
  }
  
  // ========== Context Solutions ==========
  console.log('\n  ✅ Context Solutions:');
  
  class ComponentWithCorrectContext {
    constructor(element) {
      this.element = element;
      this.data = { count: 0 };
      this.listeners = new Map();
      this.setupGoodListeners();
    }
    
    setupGoodListeners() {
      // ✅ GOOD: Bind method
      const boundHandler = this.handleClick.bind(this);
      this.element.addEventListener('click', boundHandler);
      this.listeners.set('click', boundHandler);
      
      // ✅ GOOD: Arrow function (lexical this)
      const arrowHandler = (event) => this.handleHover(event);
      this.element.addEventListener('mouseover', arrowHandler);
      this.listeners.set('mouseover', arrowHandler);
      
      // ✅ GOOD: Constructor binding
      this.handleKeyDown = this.handleKeyDown.bind(this);
      this.element.addEventListener('keydown', this.handleKeyDown);
      this.listeners.set('keydown', this.handleKeyDown);
    }
    
    handleClick(event) {
      console.log('     ✅ Correct context - component:', this.constructor.name);
      this.data.count++;
      console.log(`     📊 Click count: ${this.data.count}`);
    }
    
    handleHover(event) {
      console.log('     ✅ Arrow function preserves context');
      console.log(`     🖱️ Hovering over element with count: ${this.data.count}`);
    }
    
    handleKeyDown(event) {
      console.log('     ✅ Constructor binding preserves context');
      if (event.key === 'Enter') {
        this.data.count += 10;
        console.log(`     ⌨️ Enter pressed, count: ${this.data.count}`);
      }
    }
    
    cleanup() {
      this.listeners.forEach((handler, eventType) => {
        this.element.removeEventListener(eventType, handler);
      });
      this.listeners.clear();
      console.log('     🧹 All listeners removed with correct references');
    }
  }
  
  // ========== Advanced Binding Patterns ==========
  console.log('\n  🚀 Advanced Binding Patterns:');
  
  // Method binding decorator
  function bindMethod(target, propertyKey, descriptor) {
    const originalMethod = descriptor.value;
    
    descriptor.value = function(...args) {
      if (!this._boundMethods) {
        this._boundMethods = new Map();
      }
      
      if (!this._boundMethods.has(propertyKey)) {
        this._boundMethods.set(propertyKey, originalMethod.bind(this));
      }
      
      return this._boundMethods.get(propertyKey)(...args);
    };
    
    return descriptor;
  }
  
  // Auto-binding mixin
  const AutoBindMixin = {
    autoBind() {
      const proto = Object.getPrototypeOf(this);
      const methods = Object.getOwnPropertyNames(proto)
        .filter(name => name !== 'constructor' && typeof this[name] === 'function');
      
      methods.forEach(method => {
        this[method] = this[method].bind(this);
      });
    }
  };
  
  class AutoBoundComponent {
    constructor(element) {
      this.element = element;
      this.data = { interactions: 0 };
      
      // Auto-bind all methods
      Object.assign(this, AutoBindMixin);
      this.autoBind();
      
      this.setupListeners();
    }
    
    setupListeners() {
      // All methods are pre-bound
      this.element.addEventListener('click', this.handleInteraction);
      this.element.addEventListener('keydown', this.handleInteraction);
      this.element.addEventListener('focus', this.handleInteraction);
    }
    
    handleInteraction(event) {
      this.data.interactions++;
      console.log(`     🎯 Auto-bound interaction #${this.data.interactions}: ${event.type}`);
    }
  }
  
  console.log('     🎯 Method binding: .bind() preserves context');
  console.log('     ➡️ Arrow functions: Lexical this binding');
  console.log('     🏗️ Constructor binding: Bind once, use many times');
  console.log('     🤖 Auto-binding: Automatically bind all methods');
}

demonstrateContextBinding();

// ========== 3. EVENT LISTENER LIFECYCLE ==========

function demonstrateEventListenerLifecycle() {
  console.log('\n🔄 EVENT LISTENER LIFECYCLE:');
  
  // ========== Listener Registration Tracking ==========
  console.log('  📊 Listener Registration Tracking:');
  
  class EventListenerManager {
    constructor() {
      this.listeners = new Map(); // element -> Map(eventType -> handlers[])
      this.globalListeners = new Map(); // eventType -> handlers[]
    }
    
    // Add listener with tracking
    addListener(element, eventType, handler, options = {}) {
      const listenerId = this.generateId();
      const wrappedHandler = this.createWrappedHandler(handler, listenerId);
      
      // Add to tracking
      if (!this.listeners.has(element)) {
        this.listeners.set(element, new Map());
      }
      
      const elementListeners = this.listeners.get(element);
      if (!elementListeners.has(eventType)) {
        elementListeners.set(eventType, []);
      }
      
      elementListeners.get(eventType).push({
        id: listenerId,
        originalHandler: handler,
        wrappedHandler: wrappedHandler,
        options: options,
        addedAt: Date.now()
      });
      
      // Register actual listener
      element.addEventListener(eventType, wrappedHandler, options);
      
      console.log(`     ➕ Added ${eventType} listener to ${element.tagName || 'element'} (ID: ${listenerId})`);
      
      return listenerId;
    }
    
    // Remove specific listener
    removeListener(element, eventType, handlerOrId) {
      if (!this.listeners.has(element)) return false;
      
      const elementListeners = this.listeners.get(element);
      if (!elementListeners.has(eventType)) return false;
      
      const handlers = elementListeners.get(eventType);
      let targetHandler = null;
      
      if (typeof handlerOrId === 'string') {
        // Remove by ID
        targetHandler = handlers.find(h => h.id === handlerOrId);
      } else {
        // Remove by original handler
        targetHandler = handlers.find(h => h.originalHandler === handlerOrId);
      }
      
      if (targetHandler) {
        element.removeEventListener(eventType, targetHandler.wrappedHandler, targetHandler.options);
        
        const index = handlers.indexOf(targetHandler);
        handlers.splice(index, 1);
        
        console.log(`     ➖ Removed ${eventType} listener (ID: ${targetHandler.id})`);
        return true;
      }
      
      return false;
    }
    
    // Remove all listeners for element
    removeAllListeners(element) {
      if (!this.listeners.has(element)) return;
      
      const elementListeners = this.listeners.get(element);
      let removedCount = 0;
      
      elementListeners.forEach((handlers, eventType) => {
        handlers.forEach(handler => {
          element.removeEventListener(eventType, handler.wrappedHandler, handler.options);
          removedCount++;
        });
      });
      
      this.listeners.delete(element);
      console.log(`     🧹 Removed ${removedCount} listeners from element`);
    }
    
    // Get listener statistics
    getStats() {
      let totalListeners = 0;
      const stats = new Map();
      
      this.listeners.forEach((elementListeners, element) => {
        elementListeners.forEach((handlers, eventType) => {
          totalListeners += handlers.length;
          
          if (!stats.has(eventType)) {
            stats.set(eventType, { count: 0, elements: new Set() });
          }
          
          const eventStats = stats.get(eventType);
          eventStats.count += handlers.length;
          eventStats.elements.add(element);
        });
      });
      
      return { totalListeners, byEventType: stats };
    }
    
    // Helper methods
    generateId() {
      return `listener_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    
    createWrappedHandler(originalHandler, listenerId) {
      return function wrappedHandler(event) {
        try {
          return originalHandler.call(this, event);
        } catch (error) {
          console.error(`Error in event listener ${listenerId}:`, error);
        }
      };
    }
  }
  
  // ========== Automatic Cleanup ==========
  console.log('\n  🧹 Automatic Cleanup:');
  
  class ComponentWithAutoCleanup {
    constructor(element) {
      this.element = element;
      this.isDestroyed = false;
      this.listenerManager = new EventListenerManager();
      this.abortController = new AbortController();
      
      this.setupListeners();
      this.setupAutoCleanup();
    }
    
    setupListeners() {
      // Using AbortController for automatic cleanup
      this.element.addEventListener('click', this.handleClick.bind(this), {
        signal: this.abortController.signal
      });
      
      // Using listener manager for tracking
      this.listenerManager.addListener(
        this.element,
        'mouseover',
        this.handleMouseOver.bind(this),
        { passive: true }
      );
      
      // Global listeners
      window.addEventListener('resize', this.handleResize.bind(this), {
        signal: this.abortController.signal,
        passive: true
      });
    }
    
    setupAutoCleanup() {
      // Cleanup on page unload
      window.addEventListener('beforeunload', () => {
        this.destroy();
      }, { once: true });
      
      // Cleanup when element removed from DOM
      if (typeof MutationObserver !== 'undefined') {
        this.mutationObserver = new MutationObserver((mutations) => {
          mutations.forEach(mutation => {
            if (mutation.type === 'childList') {
              mutation.removedNodes.forEach(node => {
                if (node.contains && node.contains(this.element)) {
                  this.destroy();
                }
              });
            }
          });
        });
        
        this.mutationObserver.observe(document.body, {
          childList: true,
          subtree: true
        });
      }
    }
    
    handleClick(event) {
      if (this.isDestroyed) return;
      console.log('     🖱️ Component click handled');
    }
    
    handleMouseOver(event) {
      if (this.isDestroyed) return;
      console.log('     🖱️ Component mouseover handled');
    }
    
    handleResize(event) {
      if (this.isDestroyed) return;
      console.log('     🪟 Window resize handled');
    }
    
    destroy() {
      if (this.isDestroyed) return;
      
      this.isDestroyed = true;
      
      // Abort all AbortController-managed listeners
      this.abortController.abort();
      
      // Remove tracked listeners
      this.listenerManager.removeAllListeners(this.element);
      
      // Disconnect mutation observer
      if (this.mutationObserver) {
        this.mutationObserver.disconnect();
      }
      
      console.log('     ✅ Component destroyed and all listeners cleaned up');
    }
  }
  
  // ========== Performance Monitoring ==========
  console.log('\n  📊 Performance Monitoring:');
  
  class PerformanceAwareEventHandler {
    constructor(element) {
      this.element = element;
      this.performanceMetrics = new Map();
      this.setupMonitoredListeners();
    }
    
    createMonitoredHandler(name, handler) {
      return (event) => {
        const startTime = performance.now();
        
        try {
          const result = handler.call(this, event);
          
          const endTime = performance.now();
          const duration = endTime - startTime;
          
          this.recordPerformance(name, duration, true);
          
          return result;
        } catch (error) {
          const endTime = performance.now();
          const duration = endTime - startTime;
          
          this.recordPerformance(name, duration, false);
          throw error;
        }
      };
    }
    
    recordPerformance(handlerName, duration, success) {
      if (!this.performanceMetrics.has(handlerName)) {
        this.performanceMetrics.set(handlerName, {
          calls: 0,
          totalDuration: 0,
          avgDuration: 0,
          maxDuration: 0,
          minDuration: Infinity,
          errors: 0
        });
      }
      
      const metrics = this.performanceMetrics.get(handlerName);
      metrics.calls++;
      metrics.totalDuration += duration;
      metrics.avgDuration = metrics.totalDuration / metrics.calls;
      metrics.maxDuration = Math.max(metrics.maxDuration, duration);
      metrics.minDuration = Math.min(metrics.minDuration, duration);
      
      if (!success) {
        metrics.errors++;
      }
      
      // Log slow handlers
      if (duration > 16) { // Slower than 60fps
        console.warn(`     ⚠️ Slow event handler '${handlerName}': ${duration.toFixed(2)}ms`);
      }
    }
    
    setupMonitoredListeners() {
      const clickHandler = this.createMonitoredHandler('click', this.handleClick);
      const scrollHandler = this.createMonitoredHandler('scroll', this.handleScroll);
      
      this.element.addEventListener('click', clickHandler);
      window.addEventListener('scroll', scrollHandler, { passive: true });
    }
    
    handleClick(event) {
      // Simulate some work
      const start = Date.now();
      while (Date.now() - start < 5) {
        // Busy wait for 5ms
      }
      console.log('     🎯 Monitored click handler executed');
    }
    
    handleScroll(event) {
      // Simulate lighter work
      console.log('     📜 Monitored scroll handler executed');
    }
    
    getPerformanceReport() {
      const report = {};
      this.performanceMetrics.forEach((metrics, name) => {
        report[name] = {
          ...metrics,
          avgDuration: parseFloat(metrics.avgDuration.toFixed(2)),
          maxDuration: parseFloat(metrics.maxDuration.toFixed(2)),
          minDuration: parseFloat(metrics.minDuration.toFixed(2)),
          errorRate: ((metrics.errors / metrics.calls) * 100).toFixed(1) + '%'
        };
      });
      return report;
    }
  }
  
  console.log('     📊 Listener tracking: Monitor registration and removal');
  console.log('     🧹 Auto cleanup: AbortController and MutationObserver');
  console.log('     ⏱️ Performance monitoring: Track handler execution times');
}

demonstrateEventListenerLifecycle();

// ========== 4. REAL-WORLD EVENT PATTERNS ==========

function demonstrateRealWorldPatterns() {
  console.log('\n🌍 REAL-WORLD EVENT PATTERNS:');
  
  // ========== Form Handling ==========
  console.log('  📝 Advanced Form Handling:');
  
  class AdvancedFormHandler {
    constructor(formElement) {
      this.form = formElement;
      this.validators = new Map();
      this.errors = new Map();
      this.isSubmitting = false;
      
      this.setupFormListeners();
    }
    
    setupFormListeners() {
      // Form submission
      this.form.addEventListener('submit', this.handleSubmit.bind(this));
      
      // Real-time validation
      this.form.addEventListener('input', this.handleInput.bind(this));
      this.form.addEventListener('blur', this.handleBlur.bind(this), true); // Capture phase
      
      // Prevent data loss
      this.form.addEventListener('change', this.markAsModified.bind(this));
      window.addEventListener('beforeunload', this.handleBeforeUnload.bind(this));
    }
    
    async handleSubmit(event) {
      event.preventDefault();
      
      if (this.isSubmitting) {
        console.log('     ⏳ Form already submitting, ignoring...');
        return;
      }
      
      this.isSubmitting = true;
      
      try {
        // Validate all fields
        const isValid = await this.validateForm();
        
        if (!isValid) {
          console.log('     ❌ Form validation failed');
          this.focusFirstError();
          return;
        }
        
        // Submit form
        const formData = new FormData(this.form);
        console.log('     📤 Submitting form data...');
        
        // Simulate API call
        await this.simulateSubmission(formData);
        
        console.log('     ✅ Form submitted successfully');
        this.clearModified();
        
      } catch (error) {
        console.error('     ❌ Form submission error:', error);
      } finally {
        this.isSubmitting = false;
      }
    }
    
    handleInput(event) {
      const field = event.target;
      
      if (!field.name) return;
      
      // Debounced validation
      if (this.validationTimeout) {
        clearTimeout(this.validationTimeout);
      }
      
      this.validationTimeout = setTimeout(() => {
        this.validateField(field);
      }, 300);
    }
    
    handleBlur(event) {
      const field = event.target;
      
      if (field.name) {
        // Immediate validation on blur
        this.validateField(field);
      }
    }
    
    async validateField(field) {
      const validator = this.validators.get(field.name);
      if (!validator) return true;
      
      try {
        const result = await validator(field.value, field);
        
        if (result.isValid) {
          this.clearFieldError(field);
        } else {
          this.setFieldError(field, result.message);
        }
        
        return result.isValid;
      } catch (error) {
        console.error(`Validation error for ${field.name}:`, error);
        return false;
      }
    }
    
    setFieldError(field, message) {
      this.errors.set(field.name, message);
      field.classList.add('error');
      console.log(`     ❌ Validation error for ${field.name}: ${message}`);
    }
    
    clearFieldError(field) {
      this.errors.delete(field.name);
      field.classList.remove('error');
    }
    
    async simulateSubmission(formData) {
      return new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    markAsModified() {
      this.isModified = true;
    }
    
    clearModified() {
      this.isModified = false;
    }
    
    handleBeforeUnload(event) {
      if (this.isModified) {
        event.preventDefault();
        event.returnValue = ''; // Chrome requires this
        return 'You have unsaved changes. Are you sure you want to leave?';
      }
    }
  }
  
  // ========== Keyboard Navigation ==========
  console.log('\n  ⌨️ Keyboard Navigation:');
  
  class KeyboardNavigationManager {
    constructor(container) {
      this.container = container;
      this.focusableElements = [];
      this.currentIndex = -1;
      
      this.setupKeyboardNavigation();
      this.updateFocusableElements();
    }
    
    setupKeyboardNavigation() {
      this.container.addEventListener('keydown', this.handleKeyDown.bind(this));
      this.container.addEventListener('focus', this.handleFocus.bind(this), true);
      
      // Update focusable elements when DOM changes
      const observer = new MutationObserver(() => {
        this.updateFocusableElements();
      });
      
      observer.observe(this.container, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['tabindex', 'disabled']
      });
    }
    
    updateFocusableElements() {
      const focusableSelectors = [
        'a[href]',
        'button:not([disabled])',
        'input:not([disabled])',
        'select:not([disabled])',
        'textarea:not([disabled])',
        '[tabindex]:not([tabindex="-1"])'
      ];
      
      this.focusableElements = Array.from(
        this.container.querySelectorAll(focusableSelectors.join(', '))
      ).filter(element => {
        return element.offsetWidth > 0 && element.offsetHeight > 0;
      });
      
      console.log(`     🎯 Found ${this.focusableElements.length} focusable elements`);
    }
    
    handleKeyDown(event) {
      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          this.focusNext();
          break;
          
        case 'ArrowUp':
          event.preventDefault();
          this.focusPrevious();
          break;
          
        case 'Home':
          event.preventDefault();
          this.focusFirst();
          break;
          
        case 'End':
          event.preventDefault();
          this.focusLast();
          break;
          
        case 'Escape':
          this.handleEscape(event);
          break;
      }
    }
    
    handleFocus(event) {
      const index = this.focusableElements.indexOf(event.target);
      if (index !== -1) {
        this.currentIndex = index;
      }
    }
    
    focusNext() {
      if (this.focusableElements.length === 0) return;
      
      this.currentIndex = (this.currentIndex + 1) % this.focusableElements.length;
      this.focusableElements[this.currentIndex].focus();
      console.log(`     ⬇️ Focused next element (${this.currentIndex + 1}/${this.focusableElements.length})`);
    }
    
    focusPrevious() {
      if (this.focusableElements.length === 0) return;
      
      this.currentIndex = this.currentIndex <= 0 
        ? this.focusableElements.length - 1 
        : this.currentIndex - 1;
      this.focusableElements[this.currentIndex].focus();
      console.log(`     ⬆️ Focused previous element (${this.currentIndex + 1}/${this.focusableElements.length})`);
    }
    
    focusFirst() {
      if (this.focusableElements.length === 0) return;
      
      this.currentIndex = 0;
      this.focusableElements[this.currentIndex].focus();
      console.log('     🏠 Focused first element');
    }
    
    focusLast() {
      if (this.focusableElements.length === 0) return;
      
      this.currentIndex = this.focusableElements.length - 1;
      this.focusableElements[this.currentIndex].focus();
      console.log('     🔚 Focused last element');
    }
    
    handleEscape(event) {
      // Return focus to container or close modal/dropdown
      this.container.focus();
      console.log('     🚪 Escape pressed, focus returned to container');
    }
  }
  
  // ========== Touch & Gesture Handling ==========
  console.log('\n  👆 Touch & Gesture Handling:');
  
  class TouchGestureHandler {
    constructor(element) {
      this.element = element;
      this.touches = new Map();
      this.gestures = {
        tap: null,
        swipe: null,
        pinch: null
      };
      
      this.setupTouchListeners();
    }
    
    setupTouchListeners() {
      this.element.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
      this.element.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
      this.element.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: false });
      this.element.addEventListener('touchcancel', this.handleTouchCancel.bind(this));
    }
    
    handleTouchStart(event) {
      Array.from(event.changedTouches).forEach(touch => {
        this.touches.set(touch.identifier, {
          startX: touch.clientX,
          startY: touch.clientY,
          startTime: Date.now(),
          currentX: touch.clientX,
          currentY: touch.clientY
        });
      });
      
      if (this.touches.size === 1) {
        // Potential tap or swipe
        this.startTapTimer();
      } else if (this.touches.size === 2) {
        // Potential pinch
        this.startPinchTracking();
      }
      
      console.log(`     👆 Touch start: ${this.touches.size} touches`);
    }
    
    handleTouchMove(event) {
      Array.from(event.changedTouches).forEach(touch => {
        const touchData = this.touches.get(touch.identifier);
        if (touchData) {
          touchData.currentX = touch.clientX;
          touchData.currentY = touch.clientY;
        }
      });
      
      if (this.touches.size === 1) {
        this.checkSwipe();
      } else if (this.touches.size === 2) {
        this.checkPinch();
      }
    }
    
    handleTouchEnd(event) {
      Array.from(event.changedTouches).forEach(touch => {
        const touchData = this.touches.get(touch.identifier);
        if (touchData) {
          this.processTouchEnd(touchData);
          this.touches.delete(touch.identifier);
        }
      });
      
      console.log(`     👆 Touch end: ${this.touches.size} remaining touches`);
    }
    
    handleTouchCancel(event) {
      this.touches.clear();
      this.clearGestures();
      console.log('     ❌ Touch cancelled');
    }
    
    startTapTimer() {
      this.tapTimer = setTimeout(() => {
        if (this.touches.size === 1) {
          // Long press
          console.log('     👆 Long press detected');
        }
      }, 500);
    }
    
    processTouchEnd(touchData) {
      const duration = Date.now() - touchData.startTime;
      const deltaX = touchData.currentX - touchData.startX;
      const deltaY = touchData.currentY - touchData.startY;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
      
      if (duration < 300 && distance < 10) {
        // Tap
        console.log('     👆 Tap detected');
      } else if (distance > 50) {
        // Swipe
        const direction = this.getSwipeDirection(deltaX, deltaY);
        console.log(`     👆 Swipe detected: ${direction}`);
      }
      
      if (this.tapTimer) {
        clearTimeout(this.tapTimer);
        this.tapTimer = null;
      }
    }
    
    getSwipeDirection(deltaX, deltaY) {
      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        return deltaX > 0 ? 'right' : 'left';
      } else {
        return deltaY > 0 ? 'down' : 'up';
      }
    }
    
    checkSwipe() {
      // Track swipe progress
    }
    
    checkPinch() {
      // Track pinch/zoom
    }
    
    startPinchTracking() {
      // Initialize pinch gesture
    }
    
    clearGestures() {
      this.gestures = {
        tap: null,
        swipe: null,
        pinch: null
      };
    }
  }
  
  console.log('     📝 Forms: Real-time validation, submission handling, data loss prevention');
  console.log('     ⌨️ Keyboard: Arrow navigation, focus management, accessibility');
  console.log('     👆 Touch: Tap, swipe, pinch gestures with proper touch handling');
}

demonstrateRealWorldPatterns();

/*
🎯 EVENT LISTENERS & HANDLING SUMMARY:
======================================

🎧 **Fundamentals**:
   - Use addEventListener() with options object
   - Understand event object properties thoroughly
   - Know capture vs bubbling phase differences

🎭 **Context & Binding**:
   - Use .bind(), arrow functions, or constructor binding
   - Avoid creating new functions in render loops
   - Implement auto-binding for component classes

🔄 **Lifecycle Management**:
   - Track all event listeners for proper cleanup
   - Use AbortController for modern listener cleanup
   - Monitor performance of event handlers
   - Implement automatic cleanup on component destroy

🌍 **Real-World Patterns**:
   - Form handling with validation and submission
   - Keyboard navigation for accessibility
   - Touch and gesture recognition
   - Performance monitoring and optimization

📋 **Best Practices**:
   - Always clean up event listeners
   - Use passive listeners when possible
   - Implement proper error handling in listeners
   - Cache bound methods to avoid memory leaks
   - Monitor listener performance and count
   - Use delegation for dynamic content

🚨 **Common Mistakes**:
   - Not removing event listeners (memory leaks)
   - Creating new functions in event registration
   - Incorrect context binding (this issues)
   - Not using passive listeners for scroll/touch
   - Missing error handling in event handlers
   - Over-attaching listeners to dynamic content
*/ 