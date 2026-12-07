'use strict';
const assert = require('node:assert/strict');
// Abstract length-prefixed records, not ccTalk commands or a hardware driver.
function decode(chunks) {
  let partial = [], out = [];
  for (const chunk of chunks) {
    for (const value of chunk) {
      partial.push(value);
      if (partial.length === partial[0] + 1) {
        out.push(partial.slice(1));
        partial = [];
      }
    }
  }
  return {out, partial};
}
const stream = [2,10,20,0,3,30,40,50];
const expected = {out:[[10,20],[],[30,40,50]],partial:[]};
let partitions = 0;
for (let mask=0; mask<2**(stream.length-1); mask++) {
  const chunks = [[stream[0]]];
  for (let i=1;i<stream.length;i++) {
    if (mask & (1<<(i-1))) chunks.push([]);
    chunks.at(-1).push(stream[i]);
  }
  assert.deepEqual(decode(chunks),expected);
  partitions++;
}
assert.deepEqual(decode([[2,10]]),{out:[],partial:[2,10]});
console.log(partitions + ' partitions and one truncated-input case passed');
