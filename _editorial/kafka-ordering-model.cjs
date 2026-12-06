function run(){
  const offsets=[42,43,44];
  const permutations=a=>a.length===0?[[]]:a.flatMap((v,i)=>permutations(a.filter((_,j)=>i!==j)).map(p=>[v,...p]));
  let cases=0,unsafeMax=0,unsafePrefix=0;
  for(const order of permutations(offsets)){
    for(let count=0;count<=order.length;count++){
      const done=new Set(order.slice(0,count));
      const max=done.size?Math.max(...done)+1:42;
      let prefix=42;
      while(done.has(prefix))prefix++;
      const lost=position=>offsets.filter(o=>o<position&&!done.has(o));
      cases++;
      if(lost(max).length)unsafeMax++;
      if(lost(prefix).length)unsafePrefix++;
    }
  }
  const moved=Array.from({length:24},(_,h)=>h).filter(h=>h%4!==h%6).length;
  const scale=x=>2*x,add=x=>x+3;
  const result={cases,unsafeMax,unsafePrefix,moved,hashes:24,addThenScale:scale(add(10)),scaleThenAdd:add(scale(10))};
  if(cases!==24||unsafeMax!==8||unsafePrefix!==0||moved!==16||result.addThenScale!==26||result.scaleThenAdd!==23)throw Error(JSON.stringify(result));
  return result;
}
console.log(JSON.stringify(run(), null, 2));
