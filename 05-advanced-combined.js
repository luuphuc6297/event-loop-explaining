// Example 5: Advanced Combined Example
const fs = require("fs");
const util = require("util");
const setTimeoutPromise = util.promisify(setTimeout);

console.log("Program Start - 1");

// Complex Promise chain with different types of operations
async function complexOperation() {
  console.log("1. Complex operation starts - 2");

  // Create a Promise that uses setTimeout
  const timeoutPromise = setTimeoutPromise(100).then(() => {
    console.log("2. Timeout Promise resolved");
    return "Timeout Result";
  });

  // File read operation wrapped in Promise
  const filePromise = new Promise((resolve) => {
    fs.readFile(__filename, () => {
      console.log("3. File read completed");
      resolve("File Result");
    });
  });

  // Immediate operation wrapped in Promise
  const immediatePromise = new Promise((resolve) => {
    setImmediate(() => {
      console.log("4. Immediate executed");
      resolve("Immediate Result");
    });
  });

  // Process.nextTick wrapped in Promise
  const nextTickPromise = new Promise((resolve) => {
    process.nextTick(() => {
      console.log("5. NextTick executed - 4");
      resolve("NextTick Result - 6");
    });
  });

  try {
    // Race between different types of operations
    const result = await Promise.race([
      timeoutPromise,
      filePromise,
      immediatePromise,
      nextTickPromise,
    ]);
    console.log("6. First operation completed:", result);

    // After the race, chain more operations
    await Promise.all([
      // Nested setTimeout
      new Promise((resolve) => {
        setTimeout(() => {
          console.log("7. Nested timeout completed");
          resolve();
        }, 0);
      }),
      // Nested setImmediate
      new Promise((resolve) => {
        setImmediate(() => {
          console.log("8. Nested immediate completed");
          resolve();
        });
      }),
    ]);

    console.log("9. All nested operations completed");
  } catch (error) {
    console.error("Error in complex operation:", error);
  }
}

// Start the complex operation
complexOperation().then(() => {
  console.log("10. Complex operation finished");
});

// Add some parallel operations
setTimeout(() => {
  console.log("11. Parallel timeout");
}, 0);

setImmediate(() => {
  console.log("12. Parallel immediate");
});

process.nextTick(() => {
  console.log("13. Parallel nextTick - 5");
});

console.log("Program End - 3");

/*
Expected output:
1. Program Start
2. Complex operation starts
3. Program End
4. NextTick executed
5. Parallel nextTick
6. First operation completed: NextTick Result
7. Parallel immediate
8. Nested immediate completed
9. Parallel timeout
10. Nested timeout completed
11. All nested operations completed
12. Complex operation finished
*/