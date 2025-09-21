// Example 4: I/O Operations and setImmediate
const fs = require('fs');

console.log('Program Start');

// setImmediate example
setImmediate(() => {
    console.log('1. First setImmediate');
});

// File I/O operation
fs.readFile(__filename, () => {
    console.log('2. File read completed');
    
    // setImmediate inside I/O
    setImmediate(() => {
        console.log('3. setImmediate inside I/O callback');
    });

    // nextTick inside I/O
    process.nextTick(() => {
        console.log('4. nextTick inside I/O callback');
    });

    // setTimeout inside I/O
    setTimeout(() => {
        console.log('5. setTimeout inside I/O callback');
    }, 0);
});

// Another setImmediate
setImmediate(() => {
    console.log('6. Second setImmediate');
});

// setTimeout vs setImmediate
setTimeout(() => {
    console.log('7. setTimeout with 0ms delay');
}, 0);

console.log('Program End');

/*
Expected output demonstrates I/O phase and check phase (setImmediate):
1. Program Start
2. Program End
3. First setImmediate & Second setImmediate (order may vary)
4. setTimeout with 0ms delay
5. File read completed
6. nextTick inside I/O callback
7. setImmediate inside I/O callback
8. setTimeout inside I/O callback
*/ 