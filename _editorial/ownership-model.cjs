// Constructed portability model; no real customer data.
const assert = require('node:assert/strict');
const people=[1,2,3], requests=[1,2,3,4], good=[1,2,3,4], bad=[1,2,3,5];
const linked=ds=>ds.filter(d=>requests.includes(d)).length;
assert.equal(people.length+requests.length+good.length+2,13);
assert.equal(people.length+requests.length+bad.length+2,13);
assert.equal(linked(good),4);
assert.equal(linked(bad),3);
const requirements={read:['records','interpreter','localAuth'],create:['interpreter','storage','localAuth'],sync:['records','interpreter','storage','localAuth','remoteAuth','network']};
const available=['records','interpreter','storage','localAuth','remoteAuth','network'];
const possible=missing=>Object.keys(requirements).filter(k=>requirements[k].every(v=>available.includes(v)&&!missing.includes(v)));
assert.deepEqual(possible(['network']),['read','create']);
assert.deepEqual(possible(['localAuth']),[]);
console.log('6 checks passed');
