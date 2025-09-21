console.log("0");

setTimeout(() => {
  console.log("1");
}, 0); /* Macrotask */

/* Microtask */
new Promise((resolve, reject) => {
  console.log("2");
  resolve(3);
}).then((res) => {
  console.log(res);
});

new Promise((resolve, reject) => {
  console.log("4");
  resolve(5);
}).then((res) => {
  console.log(res);
});

console.log("6");

/* Output:
    0
    2
    4
    6
    3
    5
    1
*/
