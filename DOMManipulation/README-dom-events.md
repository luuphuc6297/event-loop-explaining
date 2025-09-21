# 🌐 DOM Manipulation & Events - Complete Guide

## 📋 Mục lục

1. [DOM Traversal & Manipulation](#1-dom-traversal--manipulation)
2. [Events, Bubbling & Delegation](#2-events-bubbling--delegation)
3. [Event Listeners & Advanced Handling](#3-event-listeners--advanced-handling)
4. [Virtual DOM Concepts](#4-virtual-dom-concepts)

---

## 🌐 1. DOM Traversal & Manipulation

### Khái niệm cơ bản
- **DOM Selection**: getElementById, querySelector, querySelectorAll
- **Traversal**: parentElement, children, siblings navigation
- **Manipulation**: textContent, innerHTML, attributes, classes
- **Element Creation**: createElement, DocumentFragment, template-based

### Performance Best Practices
```javascript
// ❌ BAD: Multiple DOM queries
for (let i = 0; i < 100; i++) {
  document.getElementById('element').style.left = i + 'px';
}

// ✅ GOOD: Cache DOM queries
const element = document.getElementById('element');
for (let i = 0; i < 100; i++) {
  element.style.left = i + 'px';
}

// 🚀 BEST: Batch operations with DocumentFragment
const fragment = document.createDocumentFragment();
for (let i = 0; i < 1000; i++) {
  const div = document.createElement('div');
  div.textContent = `Item ${i}`;
  fragment.appendChild(div);
}
container.appendChild(fragment); // Single DOM operation
```

### Advanced Patterns
- **DOMCache**: Query result caching system
- **StyleManager**: Chained style manipulation
- **ElementFactory**: Template-based element creation
- **ListRenderer**: Efficient list rendering with incremental updates

**📁 Demo code**: `01-dom-traversal-manipulation.js`

---

## ⚡ 2. Events, Bubbling & Delegation

### Event Propagation Phases
1. **Capturing Phase**: Document → Target (top-down)
2. **Target Phase**: Event reaches target element
3. **Bubbling Phase**: Target → Document (bottom-up)

```javascript
// Event propagation example
element.addEventListener('click', handler, { capture: true }); // Capturing
element.addEventListener('click', handler, { capture: false }); // Bubbling (default)
```

### Event Delegation
```javascript
// ❌ BAD: Individual listeners
buttons.forEach(button => {
  button.addEventListener('click', handleClick);
});

// ✅ GOOD: Event delegation
container.addEventListener('click', (event) => {
  if (event.target.matches('button.manageable')) {
    handleClick(event);
  }
});
```

### Advanced Event Patterns
- **Modal Management**: Outside click detection with capturing
- **Dropdown Systems**: Proper event propagation control
- **Multi-event Delegation**: Handle multiple event types efficiently
- **Custom Event Systems**: EventEmitter patterns

**📁 Demo code**: `02-events-bubbling-delegation.js`

---

## 🎧 3. Event Listeners & Advanced Handling

### Context & Binding Solutions
```javascript
class Component {
  constructor(element) {
    this.element = element;
    this.data = { count: 0 };
    
    // ✅ GOOD: Proper binding
    this.handleClick = this.handleClick.bind(this);
    element.addEventListener('click', this.handleClick);
    
    // ✅ GOOD: Arrow function
    const handleHover = (event) => this.handleHover(event);
    element.addEventListener('mouseover', handleHover);
  }
  
  handleClick(event) {
    this.data.count++; // 'this' context preserved
  }
}
```

### Performance Optimizations
- **Throttling**: Limit function calls frequency
- **Debouncing**: Wait for pause in events
- **Event Pooling**: Reuse listeners for better performance
- **Passive Listeners**: Better scroll/touch performance

```javascript
// Throttle for scroll events
const throttledScroll = throttle((event) => {
  console.log('Scroll handled');
}, 100);

// Debounce for search input
const debouncedSearch = debounce((query) => {
  performSearch(query);
}, 300);

// Passive listeners for better performance
element.addEventListener('scroll', handler, { passive: true });
```

### Real-World Patterns
- **Form Handling**: Real-time validation, submission, data loss prevention
- **Keyboard Navigation**: Arrow keys, focus management, accessibility
- **Touch Gestures**: Tap, swipe, pinch detection with proper touch handling

**📁 Demo code**: `03-event-listeners-handling.js`

---

## 🌐 4. Virtual DOM Concepts

### Core Concepts
- **Virtual Nodes**: JavaScript objects representing DOM structure
- **Reconciliation**: Process of syncing virtual DOM with real DOM
- **Diffing**: Algorithm to find minimal changes needed
- **Batching**: Group multiple updates for performance

```javascript
// Virtual DOM node structure
const vnode = {
  type: 'div',
  props: { className: 'container', id: 'app' },
  children: [
    { type: 'h1', props: {}, children: ['Hello World'] },
    { type: 'p', props: {}, children: ['Virtual DOM demo'] }
  ]
};
```

### Diffing Algorithms
1. **Simple Diffing**: Basic tree comparison
2. **Key-based Diffing**: Optimized list updates using keys
3. **Fiber Reconciliation**: Interruptible work with time slicing

```javascript
// Key-based diffing example
const oldList = [
  { key: 'a', text: 'Item A' },
  { key: 'b', text: 'Item B' },
  { key: 'c', text: 'Item C' }
];

const newList = [
  { key: 'a', text: 'Item A' },
  { key: 'c', text: 'Item C' },
  { key: 'd', text: 'Item D' }
];

// Diff result: Remove 'b', Move 'c', Insert 'd'
```

### Component System
- **Class Components**: Traditional OOP approach with lifecycle
- **Function Components**: Modern hooks-based approach
- **State Management**: useState, setState patterns
- **Higher-Order Components**: Composition patterns

### Performance Optimizations
- **Memoization**: Cache component render results
- **Virtual Scrolling**: Only render visible items in large lists
- **Batch Updates**: Group multiple updates together
- **Time Slicing**: Break work into small chunks for smooth UX

**📁 Demo code**: `04-virtual-dom-concepts.js`

---

## 🎯 Key Concepts Summary

### DOM Manipulation Best Practices
- Cache frequently accessed elements
- Use DocumentFragment for bulk operations
- Batch read/write operations to avoid layout thrashing
- Prefer textContent over innerHTML for security
- Use classList for class management

### Event Handling Best Practices
- Use event delegation for dynamic content
- Always clean up event listeners to prevent memory leaks
- Use passive listeners for scroll/touch performance
- Implement proper context binding
- Handle errors in event listeners

### Performance Considerations
- Minimize DOM queries and manipulations
- Use virtual scrolling for large datasets
- Implement debouncing/throttling for high-frequency events
- Consider Virtual DOM for complex applications
- Profile and measure performance regularly

### Memory Management
- Remove event listeners when elements are destroyed
- Use WeakMap for element data storage
- Disconnect MutationObserver when done
- Clear timeouts and intervals
- Avoid creating functions in render loops

---

## 🔧 Testing Your Knowledge

### DOM Manipulation Tests
```bash
# Run DOM traversal and manipulation demos
node 01-dom-traversal-manipulation.js

# Test in browser environment
# Open HTML file with script included
```

### Event Handling Tests
```bash
# Run event delegation examples
node 02-events-bubbling-delegation.js

# Run advanced event patterns
node 03-event-listeners-handling.js
```

### Virtual DOM Tests
```bash
# Run Virtual DOM implementation
node 04-virtual-dom-concepts.js

# Test diffing algorithms
# Examine console output for diff results
```

---

## 📊 Performance Checklist

### DOM Performance
- [ ] ✅ Cache DOM queries
- [ ] ✅ Use DocumentFragment for batch operations
- [ ] ✅ Avoid layout thrashing (separate reads/writes)
- [ ] ✅ Use efficient selectors (ID > class > tag)
- [ ] ✅ Minimize DOM depth and complexity

### Event Performance
- [ ] ✅ Use event delegation for lists
- [ ] ✅ Remove event listeners on cleanup
- [ ] ✅ Use passive listeners for scroll/touch
- [ ] ✅ Throttle/debounce high-frequency events
- [ ] ✅ Avoid event listener memory leaks

### Memory Management
- [ ] ✅ Clean up references when done
- [ ] ✅ Use WeakMap for temporary associations
- [ ] ✅ Remove event listeners on element destruction
- [ ] ✅ Clear timers and intervals
- [ ] ✅ Disconnect observers when finished

### Virtual DOM Optimization
- [ ] ✅ Use keys for dynamic lists
- [ ] ✅ Implement shouldComponentUpdate/React.memo
- [ ] ✅ Avoid inline functions in render
- [ ] ✅ Use virtual scrolling for large lists
- [ ] ✅ Profile component render performance

---

## 🚀 Advanced Topics

### Browser APIs
- **Intersection Observer**: Efficient visibility detection
- **Mutation Observer**: Watch DOM changes
- **ResizeObserver**: Monitor element size changes
- **Web Components**: Custom elements and Shadow DOM

### Modern Patterns
- **Web Components**: Reusable custom elements
- **Progressive Enhancement**: Graceful degradation
- **Accessibility**: ARIA attributes, keyboard navigation
- **Progressive Web Apps**: Service workers, offline support

### Performance Tools
- **Chrome DevTools**: Performance profiling, memory analysis
- **Lighthouse**: Performance auditing
- **Web Vitals**: Core performance metrics
- **Custom metrics**: User-centric performance measurement

---

## 📚 Further Reading

- [MDN DOM Manipulation Guide](https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model)
- [Event Reference](https://developer.mozilla.org/en-US/docs/Web/Events)
- [Virtual DOM Explained](https://reactjs.org/docs/faq-internals.html)
- [Web Performance Best Practices](https://web.dev/performance/)

---

**💡 Remember**: DOM manipulation và event handling là foundation của web development. Hiểu rõ các concepts này sẽ giúp bạn build applications hiệu quả và maintainable hơn! 