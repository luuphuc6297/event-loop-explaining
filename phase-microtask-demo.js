/*
🔬 PHASE vs MICROTASK DETAILED DEMO
==================================
Minh chứng rằng Microtask được xử lý GIỮA các phases, không phải TRONG phase
*/

console.log("\n📋 DETAILED PHASE & MICROTASK EXECUTION");
console.log("========================================");

let phaseCounter = 0;

// ========== TIMER PHASE DEMO ==========
setTimeout(() => {
  console.log(`\n⏰ [PHASE ${++phaseCounter}] TIMER PHASE STARTED`);
  console.log("  📅 Timer callback executing...");

  // Tạo microtask TRONG timer callback
  process.nextTick(() => {
    console.log("    🚀 NextTick created INSIDE timer callback");
  });

  Promise.resolve().then(() => {
    console.log("    🎯 Promise created INSIDE timer callback");
  });

  console.log("  📅 Timer callback FINISHED");
  console.log("⏰ [PHASE 1] TIMER PHASE ENDED");
}, 0);

// ========== IMMEDIATE PHASE DEMO ==========
setImmediate(() => {
  console.log(`\n⚡ [PHASE ${++phaseCounter}] CHECK PHASE STARTED`);
  console.log("  ✅ setImmediate callback executing...");

  // Tạo microtask TRONG immediate callback
  process.nextTick(() => {
    console.log("    🚀 NextTick created INSIDE immediate callback");
  });

  Promise.resolve().then(() => {
    console.log("    🎯 Promise created INSIDE immediate callback");
  });

  console.log("  ✅ setImmediate callback FINISHED");
  console.log("⚡ [PHASE 2] CHECK PHASE ENDED");
});

// ========== I/O PHASE DEMO ==========
const fs = require("fs");
fs.readFile(__filename, () => {
  console.log(`\n📁 [PHASE ${++phaseCounter}] I/O PHASE STARTED`);
  console.log("  📖 File read callback executing...");

  // Tạo microtask TRONG I/O callback
  process.nextTick(() => {
    console.log("    🚀 NextTick created INSIDE I/O callback");
  });

  Promise.resolve().then(() => {
    console.log("    🎯 Promise created INSIDE I/O callback");
  });

  console.log("  📖 File read callback FINISHED");
  console.log("📁 [PHASE 3] I/O PHASE ENDED");
});

// ========== MAIN THREAD MICROTASKS ==========
process.nextTick(() => {
  console.log("\n🚀 Main Thread NextTick (Before any phase)");
});

Promise.resolve().then(() => {
  console.log("🎯 Main Thread Promise (Before any phase)");
});

console.log("\n🎬 Main thread execution FINISHED");
console.log("💡 Now Event Loop phases will start...");

/*
📊 EXPECTED EXECUTION FLOW:
===========================

🎬 Main thread execution FINISHED
💡 Now Event Loop phases will start...

🚀 Main Thread NextTick (Before any phase)  ← Microtask sau main thread
🎯 Main Thread Promise (Before any phase)   ← Microtask sau main thread

⏰ [PHASE 1] TIMER PHASE STARTED            ← Timer Phase bắt đầu
  📅 Timer callback executing...
  📅 Timer callback FINISHED
⏰ [PHASE 1] TIMER PHASE ENDED              ← Timer Phase kết thúc
    🚀 NextTick created INSIDE timer callback  ← Microtask GIỮA Timer và Pending
    🎯 Promise created INSIDE timer callback  ← Microtask GIỮA Timer và Pending

📁 [PHASE 2] I/O PHASE STARTED              ← I/O Phase bắt đầu  
  📖 File read callback executing...
  📖 File read callback FINISHED
📁 [PHASE 2] I/O PHASE ENDED                ← I/O Phase kết thúc
    🚀 NextTick created INSIDE I/O callback   ← Microtask GIỮA I/O và Check
    🎯 Promise created INSIDE I/O callback   ← Microtask GIỮA I/O và Check

⚡ [PHASE 3] CHECK PHASE STARTED            ← Check Phase bắt đầu
  ✅ setImmediate callback executing...
  ✅ setImmediate callback FINISHED  
⚡ [PHASE 3] CHECK PHASE ENDED              ← Check Phase kết thúc
    🚀 NextTick created INSIDE immediate callback ← Microtask GIỮA Check và Close
    🎯 Promise created INSIDE immediate callback ← Microtask GIỮA Check và Close

🔑 KEY OBSERVATION:
==================
• Microtask chỉ chạy SAU KHI phase hoàn thành
• Microtask KHÔNG chạy TRONG LÚCE phase đang thực thi
• Event Loop đợi microtask queue EMPTY mới chuyển phase tiếp theo
*/
