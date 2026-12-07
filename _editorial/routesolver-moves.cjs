// Independent finite model of directed tour moves; not the C# solver.
const assert = require('node:assert/strict');
const d = [[0,1,14,3,13],[3,0,1,11,15],[4,2,0,3,5],[5,1,10,0,14],[19,16,9,16,0]];
const n = d.length;
function* perms(a) {
  if (!a.length) { yield []; return; }
  for (const x of a) for (const rest of perms(a.filter(y=>y!==x))) yield [x,...rest];
}
const cycles = [...perms([1,2,3,4])].map(a=>[0,...a]);
const cost = (t,m) => t.reduce((v,x,k)=>v+m[x][t[(k+1)%n]],0);
const canonical = t => { const i=t.indexOf(0); return [...t.slice(i),...t.slice(0,i)]; };
function arrays(t) {
  const to=[],from=[];
  t.forEach((x,k)=>{to[x]=t[(k+1)%n];from[to[x]]=x;});
  return {to,from};
}
function validate(to,from) {
  let x=0;const seen=new Set();
  for(let k=0;k<n;k++){assert(!seen.has(x));seen.add(x);assert.equal(from[to[x]],x);x=to[x];}
  assert.equal(x,0);assert.equal(seen.size,n);
}
let relocations=0,reversals=0;
function moves(t,m,check=false) {
  const {to,from}=arrays(t), output=[];
  for(let i=0;i<n;i++) {
    for(let j=to[to[i]];j!==i;j=to[j]) {
      const a=from[j],b=to[j],c=to[i];
      const delta=m[a][b]-m[a][j]-m[j][b]+m[i][j]+m[j][c]-m[i][c];
      const next=t.filter(x=>x!==j);next.splice(next.indexOf(i)+1,0,j);
      const q=canonical(next);
      if(check){assert.equal(cost(q,m)-cost(t,m),delta);const nt=[...to],nf=[...from];nt[a]=b;nf[b]=a;nt[i]=j;nt[j]=c;nf[c]=j;nf[j]=i;validate(nt,nf);assert.deepEqual({to:nt,from:nf},arrays(q));relocations++;}
      output.push({q,delta});
    }
    let inside=0;
    for(let j=to[to[i]];to[j]!==i;j=to[j]) {
      inside+=m[j][from[j]]-m[from[j]][j];
      const delta=-m[i][to[i]]+m[i][j]+inside+m[to[i]][to[j]]-m[j][to[j]];
      const k=t.indexOf(i),rot=[...t.slice(k),...t.slice(0,k)],end=rot.indexOf(j);
      const q=canonical([i,...rot.slice(1,end+1).reverse(),...rot.slice(end+1)]);
      if(check){assert.equal(cost(q,m)-cost(t,m),delta);const nt=[...to],nf=[...from];const h=to[i],after=to[j];nt[i]=j;nt[h]=after;nf[after]=h;let previous=i,x=j;while(x!==h){const old=from[x];nt[x]=old;nf[x]=previous;previous=x;x=old;}nf[x]=previous;validate(nt,nf);assert.deepEqual({to:nt,from:nf},arrays(q));reversals++;}
      output.push({q,delta});
    }
  }
  return output;
}
const symmetric=d.map((r,i)=>r.map((x,j)=>x+d[j][i]));
for(const m of [d,symmetric])for(const t of cycles)moves(t,m,true);
const trap=[0,4,2,3,1],opt=[0,1,2,4,3];
assert.equal(cost(trap,d),29);assert.equal(cost(opt,d),28);
assert.equal(Math.min(...cycles.map(t=>cost(t,d))),28);
assert(moves(trap,d).every(x=>x.delta>=0));
assert.equal(Math.min(...moves(trap,d).map(x=>x.delta)),0);
const counts=[0,0,0,0];for(let j=0;j<5;j++)counts[Math.max(0,j-1)]++;
assert.deepEqual(counts,[2,1,1,1]);
console.log(JSON.stringify({cyclesPerMatrix:cycles.length,matrices:2,relocations,reversals,local:29,exact:28,firstChoiceCounts:counts}));
