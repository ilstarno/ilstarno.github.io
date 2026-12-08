// Abstract resource-obligation model; not a Windows API integration test.
const assert = require('node:assert/strict');
function provider() {
  let next=0; const live=new Set(); const released=[];
  return {
    acquire(ok=true) { if(!ok)return null; const id=++next; live.add(id); return id; },
    release(id) { assert.ok(live.delete(id)); released.push(id); },
    use(id) { assert.ok(live.has(id)); },
    counts() { return [next, released.length, live.size]; }
  };
}
function check(run, expected) { const p=provider(); run(p); assert.deepEqual(p.counts(),expected); }
check(p=>assert.equal(p.acquire(false),null),[0,0,0]);
check(p=>{const a=p.acquire();p.release(a)},[1,1,0]);
check(p=>{let a=p.acquire();const b=a;a=null;p.use(b);p.release(b)},[1,1,0]);
check(p=>{const a=p.acquire();p.use(a);p.use(a);p.release(a)},[1,1,0]);
check(p=>{const a=p.acquire();try{assert.equal(p.acquire(false),null)}finally{p.release(a)}},[1,1,0]);
check(p=>{const a=p.acquire(),b=p.acquire();p.release(a);p.use(b);p.release(b)},[2,2,0]);
check(p=>{const a=p.acquire();p.release(a);assert.throws(()=>p.release(a));assert.throws(()=>p.use(a))},[1,1,0]);
console.log('7 abstract resource scenarios passed');
