// Example 3: Promises and Microtasks
/* 1 */
console.log("Program Start");

// Promise example
const promise = new Promise((resolve, reject) => {
  /* 2 */
  console.log("Promise executor runs synchronously");
  /* 6 */
  resolve("Promise resolved");
});

promise
  .then((result) => {
    console.log("Promise then 1:", result);
  })
  .then(() => {
    /* 7 */
    console.log("Promise then 2: Chained promise");
  });

// Process.nextTick example
process.nextTick(() => {
  /* 4 */
  console.log("NextTick 1: This runs before promises");
  process.nextTick(() => {
    /* 5 */
    console.log("NextTick 2: Nested nextTick");
  });
});

// Mix of Promises and NextTick

Promise.resolve("Promise 2")
  .then((result) => {
    /* 8 */
    console.log("Then 1:", result);
    process.nextTick(() => {
      /* 10 */
      console.log("NextTick inside Promise");
    });
  })
  .then(() => {
    /* 9 */
    console.log("Then 2: After NextTick was scheduled");
  });

// Async/Await example
async function asyncFunction() {
  /* 11 */
  console.log("Async function starts");
  await Promise.resolve();
  /* 12 */
  console.log("After await 1");
  await Promise.resolve();
  /* 13 */
  console.log("After await 2");
}

asyncFunction();

/* 3 */
console.log("Program End");

/*
Expected output order demonstrates microtask queue priority:
1. Program Start
2. Promise executor runs synchronously
3. Program End
4. NextTick 1
5. NextTick 2
6. Promise then 1: Promise resolved
7. Promise then 2: Chained promise
8. Then 1: Promise 2
9. Then 2: After NextTick was scheduled
10. NextTick inside Promise
11. Async function starts
12. After await 1
13. After await 2
*/
