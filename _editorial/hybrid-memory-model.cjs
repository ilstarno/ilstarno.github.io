// Independent integer model of the hybrid cache accounting contract.
// Run with node _editorial/hybrid-memory-model.cjs.
const assert = require("node:assert/strict");
const max = (1n << 64n) - 1n;
const checked = n => { if (n < 0n || n > max) throw Error("overflow"); return n; };
const mul = (a,b) => checked(a*b);
const add = (a,b) => checked(a+b);
function account(t,g,l,w,cg,cl,kWidth,kBytes,vWidth,vBytes,conv=0n,other=0n) {
  if ([kWidth,kBytes,vWidth,vBytes].some(x=>x===0n) || g+l===0n ||
      (l===0n)!==(w===0n) || (g===0n&&cg!==0n) || (l===0n&&cl!==0n)) throw Error("geometry");
  const row=add(mul(kWidth,kBytes),mul(vWidth,vBytes));
  const local=t<w?t:w;
  if ((g>0n&&t>cg)||(l>0n&&local>cl)) throw Error("reservation");
  const occupied=add(mul(mul(g,t),row),mul(mul(l,local),row));
  const reserved=add(mul(mul(g,cg),row),mul(mul(l,cl),row));
  return {occupied,reserved,total:add(add(reserved,conv),other)};
}
const mib=1048576n;
const fixture=t=>account(t,8n,40n,1024n,4096n,1536n,1024n,2n,1024n,2n,3833856n,160n);
assert.deepEqual(fixture(4096n),{occupied:301989888n,reserved:385875968n,total:389709984n});
assert.equal(fixture(0n).occupied,0n);
assert.equal(fixture(0n).reserved,385875968n);
assert(fixture(4096n).total<=389709984n);
assert(fixture(4096n).total>389709983n);
assert.throws(()=>fixture(4097n),/reservation/);
assert.throws(()=>account(4096n,8n,40n,1024n,4096n,1023n,1024n,2n,1024n,2n),/reservation/);
assert.throws(()=>account(1n,1n,0n,0n,1n,0n,max,2n,1n,1n),/overflow/);
assert.throws(()=>account(1n,1n,0n,0n,1n,0n,1n,1n,1n,1n,max),/overflow/);
assert.throws(()=>account(1n,1n,1n,0n,1n,1n,1n,1n,1n,1n),/geometry/);
for(const [t,expected] of [[1n,66n],[2n,132n],[3n,154n]]){
  const a=account(t,1n,2n,2n,4n,4n,3n,4n,5n,2n);
  assert.equal(a.occupied,expected);assert.equal(a.reserved,264n);
}
for(const [t,expected] of [[0n,0n],[128n,12n],[512n,48n],[1024n,64n],[4096n,160n],[8192n,288n]]){
  const a=account(t,8n,16n,512n,8192n,1024n,1024n,2n,1024n,2n);
  assert.equal(a.occupied,expected*mib);assert.equal(a.reserved,320n*mib);
}
const gemma=account(8192n,21n,21n,4096n,8192n,4096n,2048n,2n,2048n,2n);
assert.equal(gemma.occupied,2016n*mib);
assert.equal(42n*8192n*8192n,2688n*mib);
for(const [size,expected] of [[16n,61440n],[64n,258048n]]){
  const t=513n,capacity=((t+size-1n)/size)*size;
  assert.equal((capacity-t)*4096n,expected);
}
console.log("All hybrid arithmetic assertions passed.");
