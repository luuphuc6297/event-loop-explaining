/*
EVENT LOOP WORKFLOW DIAGRAM
===========================

                    📚 JAVASCRIPT EXECUTION STACK
                         ┌─────────────────────┐
                         │   Synchronous Code  │
                         │   console.log()     │
                         │   function calls    │
                         │   variable assigns  │
                         └─────────────────────┘
                                     │
                                     ▼
                         ┌─────────────────────┐
                         │   🚀 MICROTASK       │◄─── Kiểm tra sau mỗi sync operation
                         │   process.nextTick() │
                         │   Promise.then()     │
                         └─────────────────────┘
                                     │
                                     ▼
            ╔═══════════════════════════════════════════════════════════╗
            ║                    EVENT LOOP PHASES                      ║
            ║                                                           ║
            ║  ┌─────────────────┐    ┌─────────────────────────────┐   ║
            ║  │   1️⃣ TIMERS     │    │      🚀 MICROTASK CHECK      │   ║
            ║  │                 │───▶│   process.nextTick()        │   ║
            ║  │ setTimeout()    │    │   Promise callbacks         │   ║
            ║  │ setInterval()   │    │   (Thực thi HẾT trước khi   │   ║
            ║  └─────────────────┘    │    chuyển phase tiếp theo)  │   ║
            ║           │              └─────────────────────────────┘   ║
            ║           ▼                              │                 ║
            ║  ┌─────────────────┐                    ▼                 ║
            ║  │ 2️⃣ PENDING      │    ┌─────────────────────────────┐   ║
            ║  │   CALLBACKS     │    │      🚀 MICROTASK CHECK      │   ║
            ║  │                 │───▶│   process.nextTick()        │   ║
            ║  │ TCP errors      │    │   Promise callbacks         │   ║
            ║  │ System events   │    └─────────────────────────────┘   ║
            ║  └─────────────────┘                    │                 ║
            ║           │                              ▼                 ║
            ║           ▼              ┌─────────────────────────────┐   ║
            ║  ┌─────────────────┐    │      🚀 MICROTASK CHECK      │   ║
            ║  │ 3️⃣ IDLE,        │───▶│   process.nextTick()        │   ║
            ║  │   PREPARE       │    │   Promise callbacks         │   ║
            ║  │ (Internal only) │    └─────────────────────────────┘   ║
            ║  └─────────────────┘                    │                 ║
            ║           │                              ▼                 ║
            ║           ▼              ┌─────────────────────────────┐   ║
            ║  ┌─────────────────┐    │      🚀 MICROTASK CHECK      │   ║
            ║  │   4️⃣ POLL        │───▶│   process.nextTick()        │   ║
            ║  │                 │    │   Promise callbacks         │   ║
            ║  │ I/O Operations  │    │   ⚠️  CỰC KỲ QUAN TRỌNG!    │   ║
            ║  │ fs.readFile()   │    │   Có thể tạo microtask mới  │   ║
            ║  │ HTTP requests   │    │   trong I/O callbacks       │   ║
            ║  └─────────────────┘    └─────────────────────────────┘   ║
            ║           │                              │                 ║
            ║           ▼                              ▼                 ║
            ║  ┌─────────────────┐    ┌─────────────────────────────┐   ║
            ║  │   5️⃣ CHECK      │    │      🚀 MICROTASK CHECK      │   ║
            ║  │                 │───▶│   process.nextTick()        │   ║
            ║  │ setImmediate()  │    │   Promise callbacks         │   ║
            ║  │                 │    └─────────────────────────────┘   ║
            ║  └─────────────────┘                    │                 ║
            ║           │                              ▼                 ║
            ║           ▼              ┌─────────────────────────────┐   ║
            ║  ┌─────────────────┐    │      🚀 MICROTASK CHECK      │   ║
            ║  │ 6️⃣ CLOSE        │───▶│   process.nextTick()        │   ║
            ║  │   CALLBACKS     │    │   Promise callbacks         │   ║
            ║  │                 │    └─────────────────────────────┘   ║
            ║  │ socket.close()  │                    │                 ║
            ║  └─────────────────┘                    │                 ║
            ║           │                              │                 ║
            ║           └──────────────────────────────┘                 ║
            ║                          │                                 ║
            ╚══════════════════════════▼═════════════════════════════════╝
                                       │
                     ┌─────────────────▼─────────────────┐
                     │     🔄 REPEAT CYCLE              │
                     │  (Nếu còn pending operations)    │
                     └───────────────────────────────────┘

KEY POINTS:
===========
🔴 MACROTASK (Event Loop Phases):
   • setTimeout/setInterval callbacks (Timer Phase)
   • I/O callbacks (Poll Phase)  
   • setImmediate callbacks (Check Phase)
   • Close event callbacks (Close Phase)

🟡 MICROTASK (Between Phases):
   • process.nextTick() (Highest Priority)
   • Promise.then(), .catch(), .finally()
   • queueMicrotask()

🟢 EXECUTION ORDER:
   1. Execute ALL Synchronous Code
   2. Execute ALL Microtasks
   3. Execute ONE Phase of Event Loop
   4. Execute ALL Microtasks (nếu có được tạo trong phase)
   5. Move to Next Phase
   6. Repeat step 4-5

⚠️  CRITICAL RULE:
   Microtask Queue MUST be EMPTY before moving to next phase!
*/

// Demo thực tế để minh chứng
console.log('\n🎯 DEMO EXECUTION ORDER:');
console.log('========================');

console.log('1️⃣ Sync: Start');

setTimeout(() => console.log('4️⃣ Macrotask: Timer Phase'), 0);

setImmediate(() => {
  console.log('6️⃣ Macrotask: Check Phase');
  process.nextTick(() => console.log('7️⃣ Microtask: NextTick in Check'));
});

process.nextTick(() => {
  console.log('3️⃣ Microtask: NextTick (Highest Priority)');
  Promise.resolve().then(() => console.log('5️⃣ Microtask: Promise from NextTick'));
});

Promise.resolve().then(() => console.log('4️⃣ Microtask: Promise'));

console.log('2️⃣ Sync: End');

/*
Expected Output Order:
1️⃣ Sync: Start
2️⃣ Sync: End
3️⃣ Microtask: NextTick (Highest Priority)  
4️⃣ Microtask: Promise
5️⃣ Microtask: Promise from NextTick        ← Tạo trong microtask trước
4️⃣ Macrotask: Timer Phase                  ← Phase 1: Timer
6️⃣ Macrotask: Check Phase                  ← Phase 5: Check  
7️⃣ Microtask: NextTick in Check            ← Microtask sau Check phase
*/ 