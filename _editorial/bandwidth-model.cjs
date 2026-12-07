// Analytical traffic model; no device measurements.
const assert = require("node:assert/strict");
const W = 13.5, packed = 15.1875, B = 153, goal = 120;
const expected = (a, g) => Array.from({length: g+1}, (_, i) => a**i).reduce((x,y)=>x+y,0);
const close = (a,b) => Math.abs(a-b) < 1e-8;
const tests = [
  W === 27e9*4/8/1e9,
  packed === 27e9/32*18/1e9,
  close(B/W, 11.333333333333),
  B/goal === 1.275,
  expected(0,16) === 1,
  expected(1,16) === 17,
  close(expected(.9,16),(1-.9**17)/.1),
  1/(1-.9) < goal*W/B,
  expected(.95,13)<goal*W/B && expected(.95,14)>=goal*W/B,
  expected(.99,10)<goal*W/B && expected(.99,11)>=goal*W/B,
  goal*packed/B>11 && goal*packed/B<12,
  close((B/goal-W/11)*1000,47.7272727272727),
  32*8*128*2*2*8192 === 1073741824,
  expected(.9,16)<1+16*.9,
  B*expected(.95,16)/packed<goal,
  B*expected(.95,16)/W>goal
];
tests.forEach((t,i)=>assert.ok(t,"case "+(i+1)));
console.log(tests.length+" assertions passed");
for(const a of [.8,.9,.95,.99,1]) {
  const e=expected(a,16);
  console.log(a,e.toFixed(3),(B*e/W).toFixed(2),(B*e/packed).toFixed(2));
}
