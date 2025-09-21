// Example 2: Timer Phase - setTimeout and setInterval
console.log('Program Start');

// setTimeout examples with different delays
setTimeout(() => {
    console.log('Timeout 1: This runs after 0ms delay');
}, 0);

setTimeout(() => {
    console.log('Timeout 2: This runs after 100ms delay');
}, 100);

// setInterval example
let counter = 0;
const intervalId = setInterval(() => {
    console.log(`Interval: Counter = ${++counter}`);
    if (counter >= 3) {
        clearInterval(intervalId);
        console.log('Interval cleared after 3 executions');
    }
}, 200);

// Nested setTimeout vs setInterval
setTimeout(() => {
    console.log('Outer Timeout');
    setTimeout(() => {
        console.log('Inner Timeout');
    }, 0);
}, 0);

console.log('Program End');

/*
Expected output order demonstrates timer queue handling:
1. Program Start
2. Program End
3. Timeout 1 & Outer Timeout (order may vary)
4. Inner Timeout
5. Timeout 2 (after 100ms)
6. Interval Counter = 1 (after 200ms)
7. Interval Counter = 2 (after 400ms)
8. Interval Counter = 3 (after 600ms)
9. Interval cleared after 3 executions
*/ 