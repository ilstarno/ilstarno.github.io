"use strict";

function model(){
 const orders=[];
 function visit(prefix, remaining){
  if(!remaining.length){orders.push(prefix);return;}
  for(const action of remaining){
   if(action[1]==="C"&&!prefix.includes(action[0]+"R"))continue;
   visit([...prefix,action],remaining.filter(x=>x!==action));
  }
 }
 visit([],["AR","AC","BR","BC"]);
 function simulate(order,guarded){
  let used=9; const observed={},accepted=[];
  for(const action of order){
   const id=action[0];
   if(action[1]==="R")observed[id]=used;
   else if((guarded?used:observed[id])<10){used++;accepted.push(id);}
  }
  return used;
 }
 const results=orders.map(o=>({order:o.join(" "),snapshot:simulate(o,false),guard:simulate(o,true)}));
 if(results.length!==6||results.filter(r=>r.snapshot>10).length!==4||results.some(r=>r.guard!==10))throw Error("unexpected model result");
 return results;
}

console.table(model());
