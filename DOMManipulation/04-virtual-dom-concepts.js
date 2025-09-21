/*
🌐 VIRTUAL DOM CONCEPTS & IMPLEMENTATION
========================================

Comprehensive guide về Virtual DOM concepts, implementation,
diffing algorithms và performance optimizations.
*/

console.log('🌐 VIRTUAL DOM CONCEPTS & IMPLEMENTATION');
console.log('========================================');

// ========== 1. VIRTUAL DOM FUNDAMENTALS ==========

function demonstrateVirtualDOMFundamentals() {
  console.log('\n💡 VIRTUAL DOM FUNDAMENTALS:');
  
  // ========== What is Virtual DOM? ==========
  console.log('  🧠 What is Virtual DOM?');
  console.log('     📊 JavaScript representation of real DOM');
  console.log('     ⚡ Lightweight copy kept in memory');
  console.log('     🔄 Reconciliation process to update real DOM');
  console.log('     🎯 Minimize expensive DOM operations');
  
  // ========== Virtual DOM Node Structure ==========
  console.log('\n  🏗️ Virtual DOM Node Structure:');
  
  class VNode {
    constructor(type, props = {}, children = []) {
      this.type = type;           // Element type: 'div', 'span', function component
      this.props = props;         // Attributes and properties
      this.children = children;   // Array of child VNodes or text
      this.key = props.key;       // Unique identifier for reconciliation
      this.ref = props.ref;       // Reference to real DOM element
    }
    
    // Create text node
    static createTextNode(text) {
      return {
        type: 'TEXT_NODE',
        props: {},
        children: [],
        text: String(text)
      };
    }
    
    // Create element node
    static createElement(type, props = {}, ...children) {
      return new VNode(
        type,
        props,
        children.flat().map(child => 
          typeof child === 'string' || typeof child === 'number'
            ? VNode.createTextNode(child)
            : child
        )
      );
    }
  }
  
  // ========== Creating Virtual DOM Trees ==========
  console.log('\n  🌳 Creating Virtual DOM Trees:');
  
  // JSX-like syntax simulation
  function h(type, props, ...children) {
    return VNode.createElement(type, props, ...children);
  }
  
  // Example virtual DOM tree
  const virtualTree = h('div', { className: 'container', id: 'app' },
    h('h1', { className: 'title' }, 'Virtual DOM Demo'),
    h('p', { className: 'description' }, 
      'This is a ', 
      h('strong', null, 'virtual'), 
      ' DOM implementation.'
    ),
    h('ul', { className: 'list' },
      h('li', { key: '1' }, 'Item 1'),
      h('li', { key: '2' }, 'Item 2'),
      h('li', { key: '3' }, 'Item 3')
    )
  );
  
  function logVirtualTree(vnode, depth = 0) {
    const indent = '  '.repeat(depth);
    
    if (vnode.type === 'TEXT_NODE') {
      console.log(`${indent}📝 Text: "${vnode.text}"`);
    } else {
      const props = Object.keys(vnode.props).length > 0 
        ? ` (${Object.keys(vnode.props).join(', ')})` 
        : '';
      console.log(`${indent}🏷️ ${vnode.type}${props}`);
      
      vnode.children.forEach(child => {
        logVirtualTree(child, depth + 1);
      });
    }
  }
  
  console.log('     🌳 Example Virtual DOM Tree:');
  logVirtualTree(virtualTree, 1);
  
  // ========== Benefits of Virtual DOM ==========
  console.log('\n  ✅ Benefits of Virtual DOM:');
  console.log('     ⚡ Batching: Multiple updates batched into single DOM operation');
  console.log('     🎯 Diffing: Only update what actually changed');
  console.log('     📊 Predictable: Declarative UI updates');
  console.log('     🔄 Cross-browser: Consistent behavior across browsers');
  console.log('     🧠 State management: Easier to reason about UI state');
}

demonstrateVirtualDOMFundamentals();

// ========== 2. VIRTUAL DOM RENDERER ==========

function demonstrateVirtualDOMRenderer() {
  console.log('\n🖼️ VIRTUAL DOM RENDERER:');
  
  // ========== Rendering Virtual DOM to Real DOM ==========
  console.log('  🎨 Rendering Virtual DOM to Real DOM:');
  
  class VDOMRenderer {
    constructor() {
      this.componentInstances = new WeakMap();
    }
    
    // Render virtual node to real DOM element
    render(vnode) {
      if (!vnode) {
        return document.createTextNode('');
      }
      
      // Handle text nodes
      if (vnode.type === 'TEXT_NODE') {
        return document.createTextNode(vnode.text || '');
      }
      
      // Handle function components
      if (typeof vnode.type === 'function') {
        return this.renderComponent(vnode);
      }
      
      // Handle regular elements
      return this.renderElement(vnode);
    }
    
    renderElement(vnode) {
      const element = document.createElement(vnode.type);
      
      // Set properties and attributes
      this.setProps(element, vnode.props);
      
      // Render children
      vnode.children.forEach(child => {
        const childElement = this.render(child);
        element.appendChild(childElement);
      });
      
      // Store reference
      vnode.dom = element;
      
      return element;
    }
    
    renderComponent(vnode) {
      const ComponentClass = vnode.type;
      const instance = new ComponentClass(vnode.props);
      
      // Store component instance for later updates
      this.componentInstances.set(vnode, instance);
      
      // Render component's virtual DOM
      const componentVNode = instance.render();
      const element = this.render(componentVNode);
      
      // Store reference
      vnode.dom = element;
      instance.dom = element;
      
      return element;
    }
    
    setProps(element, props) {
      Object.entries(props).forEach(([key, value]) => {
        if (key === 'key' || key === 'ref') {
          return; // Skip special props
        }
        
        if (key === 'className') {
          element.className = value;
        } else if (key.startsWith('on') && typeof value === 'function') {
          // Event listeners
          const eventType = key.slice(2).toLowerCase();
          element.addEventListener(eventType, value);
        } else if (key === 'style' && typeof value === 'object') {
          // Style object
          Object.assign(element.style, value);
        } else {
          // Regular attributes
          element.setAttribute(key, value);
        }
      });
    }
  }
  
  // ========== Mount and Update Operations ==========
  console.log('\n  🔧 Mount and Update Operations:');
  
  class VDOMApp {
    constructor(container) {
      this.container = container;
      this.renderer = new VDOMRenderer();
      this.currentVTree = null;
      this.rootDOMNode = null;
    }
    
    mount(vnode) {
      this.currentVTree = vnode;
      this.rootDOMNode = this.renderer.render(vnode);
      
      // Clear container and append
      this.container.innerHTML = '';
      this.container.appendChild(this.rootDOMNode);
      
      console.log('     🌱 Virtual DOM mounted to container');
    }
    
    update(newVTree) {
      const oldVTree = this.currentVTree;
      this.currentVTree = newVTree;
      
      // Perform diffing and patching
      this.patch(this.rootDOMNode, oldVTree, newVTree);
      
      console.log('     🔄 Virtual DOM updated');
    }
    
    patch(parent, oldVNode, newVNode, index = 0) {
      // Handle different scenarios
      if (!oldVNode) {
        // New node added
        const newElement = this.renderer.render(newVNode);
        parent.appendChild(newElement);
        console.log('     ➕ Added new element');
        
      } else if (!newVNode) {
        // Node removed
        parent.removeChild(parent.childNodes[index]);
        console.log('     ➖ Removed element');
        
      } else if (this.hasChanged(oldVNode, newVNode)) {
        // Node changed - replace entirely
        const newElement = this.renderer.render(newVNode);
        parent.replaceChild(newElement, parent.childNodes[index]);
        console.log('     🔄 Replaced element');
        
      } else if (newVNode.type !== 'TEXT_NODE') {
        // Node stayed same - check children
        this.updateProps(parent.childNodes[index], oldVNode.props, newVNode.props);
        this.patchChildren(parent.childNodes[index], oldVNode, newVNode);
      }
    }
    
    hasChanged(oldVNode, newVNode) {
      return (
        typeof oldVNode !== typeof newVNode ||
        oldVNode.type !== newVNode.type ||
        (oldVNode.type === 'TEXT_NODE' && oldVNode.text !== newVNode.text)
      );
    }
    
    updateProps(element, oldProps, newProps) {
      // Remove old props not in new props
      Object.keys(oldProps).forEach(key => {
        if (!(key in newProps) && key !== 'key' && key !== 'ref') {
          if (key === 'className') {
            element.className = '';
          } else if (key.startsWith('on')) {
            // Remove event listener (simplified)
            const eventType = key.slice(2).toLowerCase();
            element.removeEventListener(eventType, oldProps[key]);
          } else {
            element.removeAttribute(key);
          }
        }
      });
      
      // Set new props
      this.renderer.setProps(element, newProps);
    }
    
    patchChildren(element, oldVNode, newVNode) {
      const oldChildren = oldVNode.children || [];
      const newChildren = newVNode.children || [];
      const maxLength = Math.max(oldChildren.length, newChildren.length);
      
      for (let i = 0; i < maxLength; i++) {
        this.patch(element, oldChildren[i], newChildren[i], i);
      }
    }
  }
  
  console.log('     🎨 Renderer: Convert virtual nodes to real DOM');
  console.log('     🔧 Mount: Initial rendering to container');
  console.log('     🔄 Update: Apply changes using diffing algorithm');
}

demonstrateVirtualDOMRenderer();

// ========== 3. DIFFING ALGORITHMS ==========

function demonstrateDiffingAlgorithms() {
  console.log('\n🔍 DIFFING ALGORITHMS:');
  
  // ========== Simple Diffing Algorithm ==========
  console.log('  🎯 Simple Diffing Algorithm:');
  
  class SimpleDiffer {
    constructor() {
      this.patches = [];
    }
    
    diff(oldVNode, newVNode, patches = []) {
      if (!oldVNode && newVNode) {
        // Node added
        patches.push({
          type: 'ADD',
          node: newVNode,
          path: []
        });
        
      } else if (oldVNode && !newVNode) {
        // Node removed
        patches.push({
          type: 'REMOVE',
          path: []
        });
        
      } else if (this.isChanged(oldVNode, newVNode)) {
        // Node replaced
        patches.push({
          type: 'REPLACE',
          oldNode: oldVNode,
          newNode: newVNode,
          path: []
        });
        
      } else {
        // Check props changes
        const propPatches = this.diffProps(oldVNode.props, newVNode.props);
        if (propPatches.length > 0) {
          patches.push({
            type: 'PROPS',
            patches: propPatches,
            path: []
          });
        }
        
        // Diff children
        this.diffChildren(oldVNode.children, newVNode.children, patches);
      }
      
      return patches;
    }
    
    isChanged(oldVNode, newVNode) {
      return (
        oldVNode.type !== newVNode.type ||
        (oldVNode.type === 'TEXT_NODE' && oldVNode.text !== newVNode.text)
      );
    }
    
    diffProps(oldProps, newProps) {
      const patches = [];
      
      // Check for removed/changed props
      Object.keys(oldProps).forEach(key => {
        if (oldProps[key] !== newProps[key]) {
          patches.push({
            type: newProps[key] === undefined ? 'REMOVE_PROP' : 'SET_PROP',
            key,
            value: newProps[key]
          });
        }
      });
      
      // Check for new props
      Object.keys(newProps).forEach(key => {
        if (!(key in oldProps)) {
          patches.push({
            type: 'SET_PROP',
            key,
            value: newProps[key]
          });
        }
      });
      
      return patches;
    }
    
    diffChildren(oldChildren, newChildren, patches) {
      const maxLength = Math.max(oldChildren.length, newChildren.length);
      
      for (let i = 0; i < maxLength; i++) {
        const childPatches = this.diff(oldChildren[i], newChildren[i]);
        if (childPatches.length > 0) {
          patches.push(...childPatches.map(patch => ({
            ...patch,
            path: [i, ...patch.path]
          })));
        }
      }
    }
  }
  
  // ========== Key-based Diffing (React-like) ==========
  console.log('\n  🔑 Key-based Diffing (React-like):');
  
  class KeyBasedDiffer {
    diff(oldChildren, newChildren) {
      const patches = [];
      const oldKeyed = this.groupByKey(oldChildren);
      const newKeyed = this.groupByKey(newChildren);
      
      let oldIndex = 0;
      let newIndex = 0;
      
      while (oldIndex < oldChildren.length || newIndex < newChildren.length) {
        const oldChild = oldChildren[oldIndex];
        const newChild = newChildren[newIndex];
        
        if (!oldChild) {
          // Insert new child
          patches.push({
            type: 'INSERT',
            node: newChild,
            index: newIndex
          });
          newIndex++;
          
        } else if (!newChild) {
          // Remove old child
          patches.push({
            type: 'REMOVE',
            index: oldIndex
          });
          oldIndex++;
          
        } else if (oldChild.key === newChild.key) {
          // Same key - check for updates
          if (this.needsUpdate(oldChild, newChild)) {
            patches.push({
              type: 'UPDATE',
              oldNode: oldChild,
              newNode: newChild,
              index: oldIndex
            });
          }
          oldIndex++;
          newIndex++;
          
        } else {
          // Different keys - check if it's a move or insert/remove
          const newChildInOld = oldKeyed.get(newChild.key);
          
          if (newChildInOld) {
            // Move operation
            patches.push({
              type: 'MOVE',
              node: newChild,
              from: oldChildren.indexOf(newChildInOld),
              to: newIndex
            });
          } else {
            // Insert new
            patches.push({
              type: 'INSERT',
              node: newChild,
              index: newIndex
            });
          }
          
          newIndex++;
        }
      }
      
      return patches;
    }
    
    groupByKey(children) {
      const keyed = new Map();
      children.forEach(child => {
        if (child.key) {
          keyed.set(child.key, child);
        }
      });
      return keyed;
    }
    
    needsUpdate(oldNode, newNode) {
      return (
        oldNode.type !== newNode.type ||
        JSON.stringify(oldNode.props) !== JSON.stringify(newNode.props) ||
        oldNode.children.length !== newNode.children.length
      );
    }
  }
  
  // ========== Fiber-like Reconciliation ==========
  console.log('\n  🧵 Fiber-like Reconciliation:');
  
  class FiberNode {
    constructor(type, props, key) {
      this.type = type;
      this.props = props;
      this.key = key;
      
      // Fiber tree structure
      this.child = null;      // First child
      this.sibling = null;    // Next sibling
      this.parent = null;     // Parent fiber
      this.alternate = null;  // Previous version of this fiber
      
      // Work tracking
      this.effectTag = null;  // What type of work to do
      this.dom = null;        // Reference to DOM node
    }
  }
  
  class FiberReconciler {
    constructor() {
      this.workInProgress = null;
      this.currentRoot = null;
      this.nextUnitOfWork = null;
      this.isWorking = false;
    }
    
    render(element, container) {
      this.nextUnitOfWork = {
        type: 'ROOT',
        props: { children: [element] },
        dom: container,
        alternate: this.currentRoot
      };
      
      this.workLoop();
    }
    
    workLoop() {
      while (this.nextUnitOfWork) {
        this.nextUnitOfWork = this.performUnitOfWork(this.nextUnitOfWork);
        
        // Yield to browser if needed (time slicing simulation)
        if (this.shouldYield()) {
          setTimeout(() => this.workLoop(), 0);
          return;
        }
      }
      
      if (!this.nextUnitOfWork && this.workInProgress) {
        this.commitRoot();
      }
    }
    
    performUnitOfWork(fiber) {
      // Begin work on this fiber
      if (fiber.type === 'ROOT') {
        this.updateHostRoot(fiber);
      } else if (typeof fiber.type === 'function') {
        this.updateFunctionComponent(fiber);
      } else {
        this.updateHostComponent(fiber);
      }
      
      // Return next unit of work
      if (fiber.child) {
        return fiber.child;
      }
      
      let nextFiber = fiber;
      while (nextFiber) {
        if (nextFiber.sibling) {
          return nextFiber.sibling;
        }
        nextFiber = nextFiber.parent;
      }
      
      return null;
    }
    
    updateHostRoot(fiber) {
      const elements = fiber.props.children;
      this.reconcileChildren(fiber, elements);
    }
    
    updateHostComponent(fiber) {
      if (!fiber.dom) {
        fiber.dom = this.createDom(fiber);
      }
      
      const elements = fiber.props.children;
      this.reconcileChildren(fiber, elements);
    }
    
    updateFunctionComponent(fiber) {
      const Component = fiber.type;
      const element = Component(fiber.props);
      this.reconcileChildren(fiber, [element]);
    }
    
    reconcileChildren(wipFiber, elements) {
      let index = 0;
      let oldFiber = wipFiber.alternate && wipFiber.alternate.child;
      let prevSibling = null;
      
      while (index < elements.length || oldFiber) {
        const element = elements[index];
        let newFiber = null;
        
        const sameType = oldFiber && element && element.type === oldFiber.type;
        
        if (sameType) {
          // Update
          newFiber = {
            type: oldFiber.type,
            props: element.props,
            dom: oldFiber.dom,
            parent: wipFiber,
            alternate: oldFiber,
            effectTag: 'UPDATE'
          };
        }
        
        if (element && !sameType) {
          // Add
          newFiber = {
            type: element.type,
            props: element.props,
            dom: null,
            parent: wipFiber,
            alternate: null,
            effectTag: 'PLACEMENT'
          };
        }
        
        if (oldFiber && !sameType) {
          // Delete
          oldFiber.effectTag = 'DELETION';
        }
        
        if (oldFiber) {
          oldFiber = oldFiber.sibling;
        }
        
        if (index === 0) {
          wipFiber.child = newFiber;
        } else {
          prevSibling.sibling = newFiber;
        }
        
        prevSibling = newFiber;
        index++;
      }
    }
    
    createDom(fiber) {
      const dom = fiber.type === 'TEXT_ELEMENT'
        ? document.createTextNode('')
        : document.createElement(fiber.type);
      
      this.updateDom(dom, {}, fiber.props);
      return dom;
    }
    
    updateDom(dom, prevProps, nextProps) {
      // Remove old properties
      Object.keys(prevProps)
        .filter(key => key !== 'children')
        .filter(key => !(key in nextProps))
        .forEach(name => {
          if (name.startsWith('on')) {
            const eventType = name.toLowerCase().substring(2);
            dom.removeEventListener(eventType, prevProps[name]);
          } else {
            dom[name] = '';
          }
        });
      
      // Add new properties
      Object.keys(nextProps)
        .filter(key => key !== 'children')
        .filter(key => prevProps[key] !== nextProps[key])
        .forEach(name => {
          if (name.startsWith('on')) {
            const eventType = name.toLowerCase().substring(2);
            dom.addEventListener(eventType, nextProps[name]);
          } else {
            dom[name] = nextProps[name];
          }
        });
    }
    
    commitRoot() {
      // Apply all effects
      this.commitWork(this.workInProgress.child);
      this.currentRoot = this.workInProgress;
      this.workInProgress = null;
      
      console.log('     🧵 Fiber reconciliation committed');
    }
    
    commitWork(fiber) {
      if (!fiber) return;
      
      const domParent = fiber.parent.dom;
      
      if (fiber.effectTag === 'PLACEMENT' && fiber.dom) {
        domParent.appendChild(fiber.dom);
      } else if (fiber.effectTag === 'UPDATE' && fiber.dom) {
        this.updateDom(
          fiber.dom,
          fiber.alternate.props,
          fiber.props
        );
      } else if (fiber.effectTag === 'DELETION') {
        domParent.removeChild(fiber.dom);
      }
      
      this.commitWork(fiber.child);
      this.commitWork(fiber.sibling);
    }
    
    shouldYield() {
      // Time slicing - yield if we've been working for too long
      return false; // Simplified - in real implementation, check time
    }
  }
  
  console.log('     🎯 Simple diffing: Basic tree comparison');
  console.log('     🔑 Key-based: Optimized list updates with keys');
  console.log('     🧵 Fiber-like: Interruptible reconciliation');
}

demonstrateDiffingAlgorithms();

// ========== 4. COMPONENT SYSTEM ==========

function demonstrateComponentSystem() {
  console.log('\n🧩 COMPONENT SYSTEM:');
  
  // ========== Component Base Class ==========
  console.log('  🏗️ Component Base Class:');
  
  class Component {
    constructor(props = {}) {
      this.props = props;
      this.state = {};
      this.isComponent = true;
      this.hooks = {
        state: [],
        effects: [],
        currentHookIndex: 0
      };
    }
    
    setState(newState) {
      this.state = { ...this.state, ...newState };
      this.update();
    }
    
    update() {
      if (this.dom && this.render) {
        const newVNode = this.render();
        // Trigger re-render (simplified)
        console.log(`     🔄 Component ${this.constructor.name} updated`);
      }
    }
    
    // Lifecycle hooks
    componentDidMount() {}
    componentDidUpdate(prevProps, prevState) {}
    componentWillUnmount() {}
    
    // Must be implemented by subclasses
    render() {
      throw new Error('Component must implement render method');
    }
  }
  
  // ========== Function Components with Hooks ==========
  console.log('\n  🪝 Function Components with Hooks:');
  
  class HooksManager {
    constructor() {
      this.currentComponent = null;
      this.hookIndex = 0;
    }
    
    setCurrentComponent(component) {
      this.currentComponent = component;
      this.hookIndex = 0;
    }
    
    useState(initialValue) {
      const component = this.currentComponent;
      const hookIndex = this.hookIndex++;
      
      // Initialize hook if doesn't exist
      if (!component.hooks.state[hookIndex]) {
        component.hooks.state[hookIndex] = initialValue;
      }
      
      const setState = (newValue) => {
        const currentValue = component.hooks.state[hookIndex];
        const nextValue = typeof newValue === 'function' 
          ? newValue(currentValue)
          : newValue;
        
        if (currentValue !== nextValue) {
          component.hooks.state[hookIndex] = nextValue;
          component.update();
        }
      };
      
      return [component.hooks.state[hookIndex], setState];
    }
    
    useEffect(effect, dependencies) {
      const component = this.currentComponent;
      const hookIndex = this.hookIndex++;
      
      const prevEffect = component.hooks.effects[hookIndex];
      
      // Check if dependencies changed
      const depsChanged = !prevEffect || 
        !dependencies ||
        dependencies.some((dep, i) => dep !== prevEffect.dependencies[i]);
      
      if (depsChanged) {
        // Cleanup previous effect
        if (prevEffect && prevEffect.cleanup) {
          prevEffect.cleanup();
        }
        
        // Run new effect
        const cleanup = effect();
        component.hooks.effects[hookIndex] = {
          cleanup,
          dependencies: dependencies ? [...dependencies] : null
        };
      }
    }
    
    useMemo(factory, dependencies) {
      const component = this.currentComponent;
      const hookIndex = this.hookIndex++;
      
      const prevMemo = component.hooks.memos && component.hooks.memos[hookIndex];
      
      const depsChanged = !prevMemo ||
        !dependencies ||
        dependencies.some((dep, i) => dep !== prevMemo.dependencies[i]);
      
      if (depsChanged) {
        const value = factory();
        if (!component.hooks.memos) component.hooks.memos = [];
        component.hooks.memos[hookIndex] = {
          value,
          dependencies: dependencies ? [...dependencies] : null
        };
        return value;
      }
      
      return prevMemo.value;
    }
  }
  
  const hooks = new HooksManager();
  
  // Hook functions available globally
  const useState = (initialValue) => hooks.useState(initialValue);
  const useEffect = (effect, deps) => hooks.useEffect(effect, deps);
  const useMemo = (factory, deps) => hooks.useMemo(factory, deps);
  
  // ========== Example Components ==========
  console.log('\n  🌟 Example Components:');
  
  // Class component
  class Counter extends Component {
    constructor(props) {
      super(props);
      this.state = { count: 0 };
    }
    
    increment = () => {
      this.setState({ count: this.state.count + 1 });
    }
    
    render() {
      return h('div', { className: 'counter' },
        h('h2', null, `Count: ${this.state.count}`),
        h('button', { onClick: this.increment }, 'Increment')
      );
    }
  }
  
  // Function component with hooks
  function TodoList(props) {
    hooks.setCurrentComponent(this || { hooks: { state: [], effects: [] } });
    
    const [todos, setTodos] = useState([]);
    const [input, setInput] = useState('');
    
    const addTodo = () => {
      if (input.trim()) {
        setTodos([...todos, { id: Date.now(), text: input, done: false }]);
        setInput('');
      }
    };
    
    const toggleTodo = (id) => {
      setTodos(todos.map(todo => 
        todo.id === id ? { ...todo, done: !todo.done } : todo
      ));
    };
    
    // Memoized computed value
    const completedCount = useMemo(() => {
      return todos.filter(todo => todo.done).length;
    }, [todos]);
    
    return h('div', { className: 'todo-list' },
      h('h2', null, 'Todo List'),
      h('div', { className: 'stats' }, 
        `Completed: ${completedCount}/${todos.length}`
      ),
      h('div', { className: 'input-container' },
        h('input', {
          value: input,
          onChange: (e) => setInput(e.target.value),
          placeholder: 'Add todo...'
        }),
        h('button', { onClick: addTodo }, 'Add')
      ),
      h('ul', { className: 'todos' },
        ...todos.map(todo => 
          h('li', { 
            key: todo.id,
            className: todo.done ? 'completed' : ''
          },
            h('span', { onClick: () => toggleTodo(todo.id) }, todo.text)
          )
        )
      )
    );
  }
  
  // Higher-order component
  function withLoading(WrappedComponent) {
    return function LoadingWrapper(props) {
      if (props.loading) {
        return h('div', { className: 'loading' }, 'Loading...');
      }
      return h(WrappedComponent, props);
    };
  }
  
  const CounterWithLoading = withLoading(Counter);
  
  console.log('     🏗️ Class components: Traditional OOP approach');
  console.log('     🪝 Function components: Modern hooks-based approach');
  console.log('     🔄 Higher-order components: Component composition');
  console.log('     📊 State management: useState, setState');
  console.log('     ⚡ Performance: useMemo, useEffect optimization');
}

demonstrateComponentSystem();

// ========== 5. PERFORMANCE OPTIMIZATIONS ==========

function demonstratePerformanceOptimizations() {
  console.log('\n⚡ PERFORMANCE OPTIMIZATIONS:');
  
  // ========== Memoization ==========
  console.log('  🧠 Memoization:');
  
  class VDOMOptimizer {
    constructor() {
      this.memoCache = new Map();
      this.componentCache = new WeakMap();
    }
    
    // Memoize component render results
    memoComponent(Component, props, dependencies = []) {
      const cacheKey = this.createCacheKey(Component.name, dependencies);
      
      if (this.memoCache.has(cacheKey)) {
        console.log(`     💾 Cache hit for ${Component.name}`);
        return this.memoCache.get(cacheKey);
      }
      
      const result = new Component(props).render();
      this.memoCache.set(cacheKey, result);
      console.log(`     🔄 Cache miss, rendered ${Component.name}`);
      
      return result;
    }
    
    // Pure component optimization
    shouldComponentUpdate(component, nextProps, nextState) {
      const prevProps = component.props;
      const prevState = component.state;
      
      // Shallow comparison
      const propsChanged = !this.shallowEqual(prevProps, nextProps);
      const stateChanged = !this.shallowEqual(prevState, nextState);
      
      return propsChanged || stateChanged;
    }
    
    shallowEqual(obj1, obj2) {
      const keys1 = Object.keys(obj1);
      const keys2 = Object.keys(obj2);
      
      if (keys1.length !== keys2.length) {
        return false;
      }
      
      return keys1.every(key => obj1[key] === obj2[key]);
    }
    
    createCacheKey(componentName, dependencies) {
      return `${componentName}:${JSON.stringify(dependencies)}`;
    }
    
    clearCache() {
      this.memoCache.clear();
      console.log('     🧹 Component cache cleared');
    }
  }
  
  // ========== Virtual Scrolling ==========
  console.log('\n  📜 Virtual Scrolling:');
  
  class VirtualScrollList {
    constructor(container, itemHeight, items) {
      this.container = container;
      this.itemHeight = itemHeight;
      this.items = items;
      this.scrollTop = 0;
      this.containerHeight = container.clientHeight;
      this.visibleStart = 0;
      this.visibleEnd = 0;
      this.renderBuffer = 5; // Extra items to render outside viewport
      
      this.setupScrolling();
      this.updateVisibleRange();
      this.render();
    }
    
    setupScrolling() {
      this.container.addEventListener('scroll', () => {
        this.scrollTop = this.container.scrollTop;
        this.updateVisibleRange();
        this.render();
      });
    }
    
    updateVisibleRange() {
      const visibleStart = Math.floor(this.scrollTop / this.itemHeight);
      const visibleEnd = Math.min(
        visibleStart + Math.ceil(this.containerHeight / this.itemHeight),
        this.items.length
      );
      
      this.visibleStart = Math.max(0, visibleStart - this.renderBuffer);
      this.visibleEnd = Math.min(this.items.length, visibleEnd + this.renderBuffer);
      
      console.log(`     📜 Virtual scroll: showing items ${this.visibleStart} to ${this.visibleEnd}`);
    }
    
    render() {
      // Create virtual DOM for visible items
      const visibleItems = [];
      
      for (let i = this.visibleStart; i < this.visibleEnd; i++) {
        const item = this.items[i];
        const itemVNode = h('div', {
          key: i,
          className: 'virtual-item',
          style: {
            position: 'absolute',
            top: `${i * this.itemHeight}px`,
            height: `${this.itemHeight}px`,
            width: '100%'
          }
        }, `Item ${i}: ${item.text}`);
        
        visibleItems.push(itemVNode);
      }
      
      // Add spacer for total height
      const totalHeight = this.items.length * this.itemHeight;
      const spacerVNode = h('div', {
        style: {
          height: `${totalHeight}px`,
          position: 'relative'
        }
      }, ...visibleItems);
      
      // Update container
      // (In real implementation, this would use diffing)
      console.log(`     📊 Rendered ${visibleItems.length} out of ${this.items.length} items`);
    }
  }
  
  // ========== Batch Updates ==========
  console.log('\n  📦 Batch Updates:');
  
  class UpdateBatcher {
    constructor() {
      this.pendingUpdates = new Set();
      this.isScheduled = false;
    }
    
    scheduleUpdate(component) {
      this.pendingUpdates.add(component);
      
      if (!this.isScheduled) {
        this.isScheduled = true;
        this.scheduleWork();
      }
    }
    
    scheduleWork() {
      // Use requestAnimationFrame for smooth updates
      requestAnimationFrame(() => {
        this.flushUpdates();
      });
    }
    
    flushUpdates() {
      console.log(`     📦 Flushing ${this.pendingUpdates.size} batched updates`);
      
      // Process all pending updates
      const components = Array.from(this.pendingUpdates);
      this.pendingUpdates.clear();
      this.isScheduled = false;
      
      // Group updates by priority
      const highPriority = components.filter(c => c.priority === 'high');
      const normalPriority = components.filter(c => c.priority !== 'high');
      
      // Process high priority first
      highPriority.forEach(component => {
        this.updateComponent(component);
      });
      
      // Then normal priority
      normalPriority.forEach(component => {
        this.updateComponent(component);
      });
    }
    
    updateComponent(component) {
      if (component.shouldUpdate && !component.shouldUpdate()) {
        console.log(`     ⏭️ Skipped update for ${component.constructor.name}`);
        return;
      }
      
      console.log(`     🔄 Updated ${component.constructor.name}`);
      // Perform actual update
    }
  }
  
  // ========== Time Slicing ==========
  console.log('\n  ⏱️ Time Slicing:');
  
  class TimeSlicedScheduler {
    constructor() {
      this.workQueue = [];
      this.isWorking = false;
      this.frameDeadline = 0;
      this.timeSlice = 5; // 5ms time slice
    }
    
    scheduleWork(work, priority = 'normal') {
      this.workQueue.push({
        work,
        priority,
        startTime: performance.now()
      });
      
      if (!this.isWorking) {
        this.startWorkLoop();
      }
    }
    
    startWorkLoop() {
      this.isWorking = true;
      this.requestIdleCallback(() => {
        this.workLoop();
      });
    }
    
    workLoop() {
      this.frameDeadline = performance.now() + this.timeSlice;
      
      while (this.workQueue.length > 0 && this.shouldYieldToHost()) {
        const workItem = this.workQueue.shift();
        
        try {
          workItem.work();
          console.log(`     ⚡ Completed work item (${workItem.priority} priority)`);
        } catch (error) {
          console.error('     ❌ Work item failed:', error);
        }
      }
      
      if (this.workQueue.length > 0) {
        // More work to do, schedule next slice
        this.requestIdleCallback(() => {
          this.workLoop();
        });
      } else {
        this.isWorking = false;
        console.log('     ✅ All work completed');
      }
    }
    
    shouldYieldToHost() {
      return performance.now() < this.frameDeadline;
    }
    
    requestIdleCallback(callback) {
      // Fallback for environments without requestIdleCallback
      if (typeof requestIdleCallback !== 'undefined') {
        requestIdleCallback(callback);
      } else {
        setTimeout(callback, 0);
      }
    }
  }
  
  console.log('     🧠 Memoization: Cache component render results');
  console.log('     📜 Virtual scrolling: Only render visible items');
  console.log('     📦 Batch updates: Group multiple updates together');
  console.log('     ⏱️ Time slicing: Break work into small chunks');
  console.log('     🎯 Selective updates: Skip unnecessary re-renders');
}

demonstratePerformanceOptimizations();

/*
🎯 VIRTUAL DOM SUMMARY:
=======================

💡 **Core Concepts**:
   - JavaScript representation of real DOM
   - Lightweight objects describing UI structure
   - Reconciliation process to sync with real DOM
   - Batch updates for better performance

🔍 **Diffing Algorithms**:
   - Simple tree comparison for basic changes
   - Key-based diffing for efficient list updates
   - Fiber-like reconciliation for interruptible work
   - Minimal DOM updates through smart patching

🧩 **Component System**:
   - Class components with lifecycle methods
   - Function components with hooks
   - State management (useState, setState)
   - Component composition and reusability

⚡ **Performance Optimizations**:
   - Memoization of component renders
   - Virtual scrolling for large lists
   - Batch updates to avoid layout thrashing
   - Time slicing for smooth user experience
   - Selective updates based on change detection

🔄 **Real-World Benefits**:
   - Predictable UI updates
   - Better developer experience
   - Cross-browser consistency
   - Easier state management
   - Performance optimizations out of the box

🚨 **Trade-offs**:
   - Memory overhead for virtual tree
   - Learning curve for developers
   - Additional abstraction layer
   - Bundle size increase
   - Not always faster than direct DOM manipulation

💡 **Best Practices**:
   - Use keys for dynamic lists
   - Implement shouldComponentUpdate for class components
   - Use React.memo() for function components
   - Avoid inline functions in render
   - Profile and measure performance
   - Consider virtual scrolling for large datasets
*/ 