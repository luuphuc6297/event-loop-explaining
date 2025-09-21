/*
⚡ DOM EVENTS, BUBBLING & DELEGATION
===================================

Comprehensive guide về DOM Events, Event propagation (bubbling/capturing),
Event delegation và advanced event handling patterns.
*/

console.log('⚡ DOM EVENTS, BUBBLING & DELEGATION');
console.log('===================================');

// ========== 1. EVENT BASICS & TYPES ==========

function demonstrateEventBasics() {
  console.log('\n🎯 EVENT BASICS & TYPES:');
  
  // ========== Common Event Types ==========
  console.log('  📱 Common Event Types:');
  
  const eventTypes = {
    // Mouse events
    mouse: ['click', 'dblclick', 'mousedown', 'mouseup', 'mousemove', 'mouseover', 'mouseout', 'mouseenter', 'mouseleave'],
    
    // Keyboard events
    keyboard: ['keydown', 'keyup', 'keypress'],
    
    // Form events
    form: ['submit', 'reset', 'change', 'input', 'focus', 'blur'],
    
    // Window events
    window: ['load', 'unload', 'resize', 'scroll'],
    
    // Touch events (mobile)
    touch: ['touchstart', 'touchend', 'touchmove', 'touchcancel'],
    
    // Modern events
    modern: ['wheel', 'contextmenu', 'selectstart', 'dragstart', 'drop']
  };
  
  console.log('     🖱️ Mouse: click, mouseenter, mouseleave, etc.');
  console.log('     ⌨️ Keyboard: keydown, keyup, keypress');
  console.log('     📝 Form: submit, change, input, focus, blur');
  console.log('     🪟 Window: load, resize, scroll');
  console.log('     📱 Touch: touchstart, touchend, touchmove');
  
  // ========== Event Object Properties ==========
  console.log('\n  📋 Event Object Properties:');
  
  const eventProperties = {
    type: 'event.type',
    target: 'event.target', // Element that triggered the event
    currentTarget: 'event.currentTarget', // Element with the event listener
    relatedTarget: 'event.relatedTarget', // Related element (for mouse events)
    preventDefault: 'event.preventDefault()', // Prevent default behavior
    stopPropagation: 'event.stopPropagation()', // Stop event propagation
    stopImmediatePropagation: 'event.stopImmediatePropagation()', // Stop all propagation
    timeStamp: 'event.timeStamp', // When event occurred
    isTrusted: 'event.isTrusted' // Whether event was triggered by user action
  };
  
  console.log('     🎯 target: Element that triggered event');
  console.log('     🎪 currentTarget: Element with listener');
  console.log('     🚫 preventDefault(): Stop default behavior');
  console.log('     🛑 stopPropagation(): Stop event bubbling');
  
  // ========== Event Registration Methods ==========
  console.log('\n  📝 Event Registration Methods:');
  
  console.log('     ❌ HTML inline: onclick="handler()" (avoid)');
  console.log('     ⚠️ DOM property: element.onclick = handler (overwrites)');
  console.log('     ✅ addEventListener(): element.addEventListener(type, handler, options)');
  console.log('     🧹 removeEventListener(): element.removeEventListener(type, handler, options)');
}

demonstrateEventBasics();

// ========== 2. EVENT PROPAGATION (BUBBLING & CAPTURING) ==========

function demonstrateEventPropagation() {
  console.log('\n🫧 EVENT PROPAGATION (BUBBLING & CAPTURING):');
  
  // ========== Propagation Phases ==========
  console.log('  🔄 Event Propagation Phases:');
  
  console.log('     1️⃣ CAPTURING (từ document xuống target)');
  console.log('     2️⃣ TARGET (tại element được click)');
  console.log('     3️⃣ BUBBLING (từ target lên document)');
  
  // Simulation of event propagation
  function simulateEventPropagation() {
    console.log('\n  🎭 Event Propagation Simulation:');
    
    // HTML structure simulation:
    // <div id="grandparent">
    //   <div id="parent">
    //     <button id="child">Click me</button>
    //   </div>
    // </div>
    
    const propagationDemo = {
      elements: ['document', 'html', 'body', 'grandparent', 'parent', 'child'],
      
      // Capturing phase (top to bottom)
      capturingPhase() {
        console.log('     📉 CAPTURING PHASE:');
        this.elements.slice(0, -1).forEach(element => {
          console.log(`       ${element} (capturing)`);
        });
      },
      
      // Target phase
      targetPhase() {
        console.log('     🎯 TARGET PHASE:');
        console.log('       child (target)');
      },
      
      // Bubbling phase (bottom to top)
      bubblingPhase() {
        console.log('     🫧 BUBBLING PHASE:');
        this.elements.slice().reverse().slice(1).forEach(element => {
          console.log(`       ${element} (bubbling)`);
        });
      }
    };
    
    propagationDemo.capturingPhase();
    propagationDemo.targetPhase();
    propagationDemo.bubblingPhase();
  }
  
  simulateEventPropagation();
  
  // ========== Controlling Event Propagation ==========
  console.log('\n  🎛️ Controlling Event Propagation:');
  
  // Event listener with capturing
  function addCapturingListener(element, eventType, handler) {
    if (element && element.addEventListener) {
      element.addEventListener(eventType, handler, { capture: true });
    }
  }
  
  // Event listener with bubbling (default)
  function addBubblingListener(element, eventType, handler) {
    if (element && element.addEventListener) {
      element.addEventListener(eventType, handler, { capture: false });
    }
  }
  
  // Stop propagation examples
  const propagationControls = {
    stopPropagation: `
      function handler(event) {
        event.stopPropagation(); // Stops further propagation
        console.log('Event stopped at:', event.currentTarget);
      }
    `,
    
    stopImmediatePropagation: `
      function handler(event) {
        event.stopImmediatePropagation(); // Stops all propagation immediately
        console.log('Event stopped immediately');
      }
    `,
    
    preventDefault: `
      function handler(event) {
        event.preventDefault(); // Prevents default behavior (e.g., form submit)
        console.log('Default behavior prevented');
      }
    `
  };
  
  console.log('     🛑 stopPropagation(): Stops further propagation');
  console.log('     ⚡ stopImmediatePropagation(): Stops ALL propagation');
  console.log('     🚫 preventDefault(): Prevents default behavior');
  
  // ========== Practical Propagation Examples ==========
  console.log('\n  💡 Practical Propagation Examples:');
  
  // Modal dialog example
  class ModalManager {
    constructor() {
      this.isOpen = false;
      this.currentModal = null;
    }
    
    openModal(modalElement) {
      this.currentModal = modalElement;
      this.isOpen = true;
      
      // Add event listeners
      document.addEventListener('click', this.handleOutsideClick.bind(this), true);
      document.addEventListener('keydown', this.handleEscapeKey.bind(this));
      
      console.log('     🪟 Modal opened with event listeners');
    }
    
    closeModal() {
      this.isOpen = false;
      this.currentModal = null;
      
      // Remove event listeners
      document.removeEventListener('click', this.handleOutsideClick, true);
      document.removeEventListener('keydown', this.handleEscapeKey);
      
      console.log('     ❌ Modal closed and listeners removed');
    }
    
    handleOutsideClick(event) {
      if (this.isOpen && this.currentModal) {
        // Check if click is outside modal
        if (!this.currentModal.contains(event.target)) {
          event.preventDefault();
          event.stopPropagation();
          this.closeModal();
          console.log('     🖱️ Modal closed by outside click');
        }
      }
    }
    
    handleEscapeKey(event) {
      if (this.isOpen && event.key === 'Escape') {
        event.preventDefault();
        this.closeModal();
        console.log('     ⌨️ Modal closed by Escape key');
      }
    }
  }
  
  // Dropdown menu example
  class DropdownManager {
    constructor(element) {
      this.element = element;
      this.isOpen = false;
      this.setupEventListeners();
    }
    
    setupEventListeners() {
      // Click on dropdown trigger
      const trigger = this.element.querySelector('.dropdown-trigger');
      if (trigger) {
        trigger.addEventListener('click', (event) => {
          event.stopPropagation(); // Prevent document click from closing
          this.toggle();
        });
      }
      
      // Click on dropdown items
      this.element.addEventListener('click', (event) => {
        if (event.target.matches('.dropdown-item')) {
          event.stopPropagation();
          this.selectItem(event.target);
        }
      });
      
      // Close on outside click
      document.addEventListener('click', () => {
        if (this.isOpen) {
          this.close();
        }
      });
    }
    
    toggle() {
      this.isOpen ? this.close() : this.open();
    }
    
    open() {
      this.isOpen = true;
      console.log('     📋 Dropdown opened');
    }
    
    close() {
      this.isOpen = false;
      console.log('     📋 Dropdown closed');
    }
    
    selectItem(item) {
      console.log(`     ✅ Dropdown item selected: ${item.textContent}`);
      this.close();
    }
  }
  
  console.log('     🪟 Modal: Outside click detection with capturing');
  console.log('     📋 Dropdown: Prevent bubbling for internal clicks');
}

demonstrateEventPropagation();

// ========== 3. EVENT DELEGATION ==========

function demonstrateEventDelegation() {
  console.log('\n🎪 EVENT DELEGATION:');
  
  // ========== What is Event Delegation? ==========
  console.log('  💡 What is Event Delegation?');
  console.log('     🎯 Attach single listener to parent element');
  console.log('     📡 Handle events for multiple child elements');
  console.log('     ⚡ Works for dynamically added elements');
  console.log('     🧠 Better memory usage (fewer listeners)');
  
  // ========== Without Event Delegation (Bad) ==========
  console.log('\n  ❌ WITHOUT Event Delegation (Inefficient):');
  
  class BadButtonManager {
    constructor(container) {
      this.container = container;
      this.buttons = [];
      this.setupDirectListeners();
    }
    
    setupDirectListeners() {
      // Add listener to each button individually
      const buttons = this.container.querySelectorAll('button');
      buttons.forEach((button, index) => {
        const handler = (event) => {
          console.log(`Button ${index} clicked`);
        };
        button.addEventListener('click', handler);
        this.buttons.push({ element: button, handler });
      });
      
      console.log(`     📊 Added ${buttons.length} individual event listeners`);
    }
    
    addButton(text) {
      const button = document.createElement('button');
      button.textContent = text;
      this.container.appendChild(button);
      
      // Must manually add listener to new button
      const handler = (event) => {
        console.log(`New button clicked: ${text}`);
      };
      button.addEventListener('click', handler);
      this.buttons.push({ element: button, handler });
      
      console.log('     ➕ New button added with individual listener');
    }
    
    cleanup() {
      // Must manually remove all listeners
      this.buttons.forEach(({ element, handler }) => {
        element.removeEventListener('click', handler);
      });
      this.buttons = [];
      console.log('     🧹 All individual listeners removed');
    }
  }
  
  // ========== With Event Delegation (Good) ==========
  console.log('\n  ✅ WITH Event Delegation (Efficient):');
  
  class GoodButtonManager {
    constructor(container) {
      this.container = container;
      this.setupDelegatedListener();
    }
    
    setupDelegatedListener() {
      // Single listener on container
      this.delegatedHandler = (event) => {
        // Check if clicked element matches our criteria
        if (event.target.matches('button.manageable')) {
          const buttonText = event.target.textContent;
          const buttonIndex = Array.from(this.container.children).indexOf(event.target);
          console.log(`     🎯 Delegated click: ${buttonText} (index: ${buttonIndex})`);
          
          // Handle different button types
          this.handleButtonClick(event.target, event);
        }
      };
      
      this.container.addEventListener('click', this.delegatedHandler);
      console.log('     📊 Added 1 delegated event listener');
    }
    
    handleButtonClick(button, event) {
      // Different handling based on button attributes
      if (button.hasAttribute('data-action')) {
        const action = button.getAttribute('data-action');
        this.executeAction(action, button, event);
      }
    }
    
    executeAction(action, button, event) {
      switch (action) {
        case 'delete':
          console.log(`     🗑️ Delete action for: ${button.textContent}`);
          break;
        case 'edit':
          console.log(`     ✏️ Edit action for: ${button.textContent}`);
          break;
        case 'save':
          console.log(`     💾 Save action for: ${button.textContent}`);
          break;
        default:
          console.log(`     ❓ Unknown action: ${action}`);
      }
    }
    
    addButton(text, action = null) {
      const button = document.createElement('button');
      button.textContent = text;
      button.className = 'manageable';
      if (action) {
        button.setAttribute('data-action', action);
      }
      this.container.appendChild(button);
      
      // No need to add listener - delegation handles it!
      console.log(`     ➕ New button added: ${text} (automatically handled)`);
    }
    
    cleanup() {
      // Only need to remove one listener
      this.container.removeEventListener('click', this.delegatedHandler);
      console.log('     🧹 Delegated listener removed');
    }
  }
  
  // ========== Advanced Event Delegation Patterns ==========
  console.log('\n  🚀 Advanced Event Delegation Patterns:');
  
  // Multi-event delegation
  class AdvancedEventDelegate {
    constructor(container) {
      this.container = container;
      this.eventMap = new Map();
      this.setupMultiEventDelegation();
    }
    
    setupMultiEventDelegation() {
      // Handle multiple event types with delegation
      const events = ['click', 'dblclick', 'mouseenter', 'mouseleave', 'keydown'];
      
      events.forEach(eventType => {
        const handler = (event) => this.handleDelegatedEvent(eventType, event);
        this.container.addEventListener(eventType, handler);
        this.eventMap.set(eventType, handler);
      });
      
      console.log(`     🎯 Setup delegation for ${events.length} event types`);
    }
    
    handleDelegatedEvent(eventType, event) {
      const element = event.target;
      
      // Route based on element selector and event type
      const routes = [
        { selector: 'button.action-btn', events: ['click'], handler: this.handleActionButton },
        { selector: '.hoverable', events: ['mouseenter', 'mouseleave'], handler: this.handleHover },
        { selector: 'input.auto-save', events: ['keydown'], handler: this.handleAutoSave },
        { selector: '.double-clickable', events: ['dblclick'], handler: this.handleDoubleClick }
      ];
      
      routes.forEach(route => {
        if (element.matches && element.matches(route.selector) && route.events.includes(eventType)) {
          route.handler.call(this, element, event, eventType);
        }
      });
    }
    
    handleActionButton(element, event, eventType) {
      console.log(`     🔘 Action button ${eventType}: ${element.textContent}`);
    }
    
    handleHover(element, event, eventType) {
      console.log(`     🖱️ Hover ${eventType} on: ${element.className}`);
    }
    
    handleAutoSave(element, event, eventType) {
      if (event.key === 'Enter') {
        console.log(`     💾 Auto-save triggered for: ${element.value}`);
      }
    }
    
    handleDoubleClick(element, event, eventType) {
      console.log(`     👆👆 Double click on: ${element.textContent}`);
    }
    
    cleanup() {
      this.eventMap.forEach((handler, eventType) => {
        this.container.removeEventListener(eventType, handler);
      });
      this.eventMap.clear();
      console.log('     🧹 All delegated listeners removed');
    }
  }
  
  // Custom event delegation helper
  function createEventDelegate(container, selector, eventType, handler) {
    const delegatedHandler = (event) => {
      const target = event.target.closest(selector);
      if (target && container.contains(target)) {
        handler.call(target, event, target);
      }
    };
    
    container.addEventListener(eventType, delegatedHandler);
    
    return {
      remove: () => container.removeEventListener(eventType, delegatedHandler)
    };
  }
  
  console.log('     🎭 Multi-event delegation: Handle multiple event types');
  console.log('     🎯 Smart routing: Route events based on selectors');
  console.log('     🛠️ Custom helpers: Reusable delegation utilities');
  
  // ========== Event Delegation Best Practices ==========
  console.log('\n  💡 Event Delegation Best Practices:');
  
  console.log('     ✅ Use for lists, tables, and dynamic content');
  console.log('     ✅ Check event.target matches expected selector');
  console.log('     ✅ Use closest() for nested elements');
  console.log('     ✅ Cache selectors and handlers for performance');
  console.log('     ❌ Avoid for events that don\'t bubble (focus, blur)');
  console.log('     ❌ Don\'t over-delegate (use direct listeners when appropriate)');
}

demonstrateEventDelegation();

// ========== 4. ADVANCED EVENT HANDLING PATTERNS ==========

function demonstrateAdvancedEventHandling() {
  console.log('\n🎛️ ADVANCED EVENT HANDLING PATTERNS:');
  
  // ========== Event Throttling & Debouncing ==========
  console.log('  ⏱️ Event Throttling & Debouncing:');
  
  // Throttle implementation
  function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }
  
  // Debounce implementation
  function debounce(func, delay) {
    let timeoutId;
    return function(...args) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
  }
  
  // Advanced throttle with trailing edge
  function advancedThrottle(func, limit, options = {}) {
    let timeout;
    let previous = 0;
    let result;
    
    const { leading = true, trailing = true } = options;
    
    const throttled = function(...args) {
      const now = Date.now();
      
      if (!previous && !leading) previous = now;
      
      const remaining = limit - (now - previous);
      
      if (remaining <= 0 || remaining > limit) {
        if (timeout) {
          clearTimeout(timeout);
          timeout = null;
        }
        previous = now;
        result = func.apply(this, args);
      } else if (!timeout && trailing) {
        timeout = setTimeout(() => {
          previous = !leading ? 0 : Date.now();
          timeout = null;
          result = func.apply(this, args);
        }, remaining);
      }
      
      return result;
    };
    
    throttled.cancel = function() {
      clearTimeout(timeout);
      previous = 0;
      timeout = null;
    };
    
    return throttled;
  }
  
  // Usage examples
  const scrollHandler = throttle((event) => {
    console.log('     📜 Throttled scroll event');
  }, 100);
  
  const searchHandler = debounce((query) => {
    console.log(`     🔍 Debounced search: ${query}`);
  }, 300);
  
  console.log('     ⏱️ Throttle: Limit function calls to once per interval');
  console.log('     ⏰ Debounce: Wait for pause in events before executing');
  console.log('     🎛️ Advanced: Configurable leading/trailing execution');
  
  // ========== Custom Event System ==========
  console.log('\n  🎭 Custom Event System:');
  
  class EventEmitter {
    constructor() {
      this.events = new Map();
    }
    
    on(eventName, listener) {
      if (!this.events.has(eventName)) {
        this.events.set(eventName, []);
      }
      this.events.get(eventName).push(listener);
      
      // Return unsubscribe function
      return () => this.off(eventName, listener);
    }
    
    once(eventName, listener) {
      const onceWrapper = (...args) => {
        listener.apply(this, args);
        this.off(eventName, onceWrapper);
      };
      return this.on(eventName, onceWrapper);
    }
    
    off(eventName, listener) {
      if (!this.events.has(eventName)) return;
      
      const listeners = this.events.get(eventName);
      const index = listeners.indexOf(listener);
      if (index > -1) {
        listeners.splice(index, 1);
      }
      
      if (listeners.length === 0) {
        this.events.delete(eventName);
      }
    }
    
    emit(eventName, ...args) {
      if (!this.events.has(eventName)) return;
      
      const listeners = this.events.get(eventName).slice(); // Copy array
      listeners.forEach(listener => {
        try {
          listener.apply(this, args);
        } catch (error) {
          console.error(`Error in event listener for ${eventName}:`, error);
        }
      });
    }
    
    removeAllListeners(eventName) {
      if (eventName) {
        this.events.delete(eventName);
      } else {
        this.events.clear();
      }
    }
    
    listenerCount(eventName) {
      return this.events.has(eventName) ? this.events.get(eventName).length : 0;
    }
  }
  
  // Custom DOM events
  function createCustomEvent(name, detail = {}, options = {}) {
    const { bubbles = true, cancelable = true } = options;
    
    return new CustomEvent(name, {
      detail,
      bubbles,
      cancelable
    });
  }
  
  // Component with custom events
  class InteractiveComponent extends EventEmitter {
    constructor(element) {
      super();
      this.element = element;
      this.setupEventListeners();
    }
    
    setupEventListeners() {
      this.element.addEventListener('click', (event) => {
        // Emit custom event
        this.emit('componentClick', {
          originalEvent: event,
          component: this,
          timestamp: Date.now()
        });
        
        // Dispatch DOM custom event
        const customEvent = createCustomEvent('component:click', {
          componentId: this.element.id,
          clickCount: this.clickCount || 0
        });
        this.element.dispatchEvent(customEvent);
      });
    }
  }
  
  console.log('     🎭 EventEmitter: Custom event system for components');
  console.log('     📡 CustomEvent: DOM custom events with data');
  console.log('     🔄 Component events: Bridge between DOM and application');
  
  // ========== Event Pooling & Performance ==========
  console.log('\n  🏊 Event Pooling & Performance:');
  
  // Event listener pool for better performance
  class EventListenerPool {
    constructor() {
      this.pools = new Map();
      this.activeListeners = new WeakMap();
    }
    
    createListener(eventType, handler) {
      if (!this.pools.has(eventType)) {
        this.pools.set(eventType, []);
      }
      
      const pool = this.pools.get(eventType);
      
      // Try to reuse existing listener
      const pooledListener = pool.pop();
      if (pooledListener) {
        pooledListener.handler = handler;
        return pooledListener.listener;
      }
      
      // Create new listener
      const listener = (event) => {
        if (listener.handler) {
          listener.handler(event);
        }
      };
      
      listener.handler = handler;
      listener.eventType = eventType;
      
      return listener;
    }
    
    releaseListener(listener) {
      const eventType = listener.eventType;
      if (eventType && this.pools.has(eventType)) {
        listener.handler = null; // Clear handler
        this.pools.get(eventType).push({ listener, handler: null });
      }
    }
    
    clear() {
      this.pools.clear();
      this.activeListeners = new WeakMap();
    }
  }
  
  // Passive event listeners for better performance
  const passiveEventOptions = {
    passive: true, // Don't call preventDefault
    capture: false
  };
  
  function addPassiveListener(element, eventType, handler) {
    element.addEventListener(eventType, handler, passiveEventOptions);
  }
  
  // AbortController for event cleanup
  function createAbortableListener(element, eventType, handler) {
    const controller = new AbortController();
    
    element.addEventListener(eventType, handler, {
      signal: controller.signal
    });
    
    return {
      abort: () => controller.abort()
    };
  }
  
  console.log('     🏊 Event pooling: Reuse listeners for better performance');
  console.log('     😴 Passive listeners: Better scroll/touch performance');
  console.log('     🛑 AbortController: Modern cleanup mechanism');
}

demonstrateAdvancedEventHandling();

/*
🎯 EVENTS & DELEGATION SUMMARY:
==============================

⚡ **Event Basics**:
   - Use addEventListener() for proper event handling
   - Understand event object properties (target, currentTarget)
   - Know when to preventDefault() and stopPropagation()

🫧 **Event Propagation**:
   - Three phases: Capturing → Target → Bubbling
   - Use capture option for early event interception
   - Control propagation based on application needs

🎪 **Event Delegation**:
   - Single listener handles multiple elements
   - Perfect for dynamic content and lists
   - Better memory usage and performance
   - Use element.matches() or element.closest()

🎛️ **Advanced Patterns**:
   - Throttle/debounce for performance
   - Custom event systems for component communication
   - Event pooling for memory efficiency
   - Passive listeners for scroll performance

📋 **Best Practices**:
   - Cache frequently used selectors
   - Clean up event listeners properly
   - Use delegation for dynamic content
   - Prefer passive listeners for scroll/touch
   - Handle errors in event listeners
   - Use AbortController for modern cleanup

🚨 **Common Pitfalls**:
   - Forgetting to remove event listeners (memory leaks)
   - Not understanding event propagation
   - Over-delegating or under-delegating events
   - Not using passive listeners for performance
   - Missing preventDefault() when needed
   - Binding context incorrectly in handlers
*/ 