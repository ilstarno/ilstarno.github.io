import React,{useState} from 'react';
import {Button} from 'react-aria-components';
export default function ProjectFlow({steps,label}){
 const [active,setActive]=useState(0);
 return <div className="project-flow" aria-label={label}>
 <div className="flow-steps">{steps.map((step,i)=><Button key={step.title} aria-pressed={active===i} onPress={()=>setActive(i)}>{step.title}</Button>)}</div>
 <div className="flow-output" aria-live="polite"><strong>{steps[active].title}</strong><p>{steps[active].description}</p><pre>{steps[active].example}</pre></div>
 </div>;
}
