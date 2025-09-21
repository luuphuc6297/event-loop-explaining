// Example 1: Basic Synchronous Code Execution
console.log("1. First Task");
console.log("2. Second Task");
console.log("3. Third Task");

// Heavy computation example
function heavyTask() {
  let sum = 0;
  for (let i = 0; i < 1000000; i++) {
    sum += i;
  }
  return sum;
}

console.log("4. Starting heavy task...");
const result = heavyTask();
console.log("5. Heavy task result:", result);
console.log("6. Program End");

/*
Output will be in exact order because everything is synchronous:
1. First Task
2. Second Task
3. Third Task
4. Starting heavy task...
5. Heavy task result: [number]
6. Program End
*/
