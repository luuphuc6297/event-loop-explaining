console.log('=== START ===');

// Timer Phase callback
setTimeout(() => {
  console.log('📅 Timer 1');
  
  // Trong Timer Phase, tạo thêm microtask
  process.nextTick(() => console.log('  🚀 NextTick in Timer'));
  Promise.resolve().then(() => console.log('  🎯 Promise in Timer'));
  
  console.log('📅 Timer 1 End');
}, 0);

// Check Phase callback
setImmediate(() => {
  console.log('⚡ Immediate 1');
  
  // Trong Check Phase, tạo thêm microtask  
  process.nextTick(() => console.log('  🚀 NextTick in Immediate'));
  Promise.resolve().then(() => console.log('  🎯 Promise in Immediate'));
  
  console.log('⚡ Immediate 1 End');
});

// Microtask từ main script
process.nextTick(() => console.log('🚀 Main NextTick'));
Promise.resolve().then(() => console.log('🎯 Main Promise'));

console.log('=== END ===');

/* 
Dự đoán kết quả:
=== START ===
=== END ===
🚀 Main NextTick           ← Microtask sau main script
🎯 Main Promise            ← Microtask sau main script
📅 Timer 1                 ← Timer Phase
📅 Timer 1 End
  🚀 NextTick in Timer     ← Microtask GIỮA Timer và Pending
  🎯 Promise in Timer      ← Microtask GIỮA Timer và Pending
⚡ Immediate 1             ← Check Phase  
⚡ Immediate 1 End
  🚀 NextTick in Immediate ← Microtask GIỮA Check và Close
  🎯 Promise in Immediate  ← Microtask GIỮA Check và Close
*/ 