import React,{useState,useEffect} from 'react';
import {Button} from 'react-aria-components';
export default function ProjectFlow({steps,label}){
 const [active,setActive]=useState(0);
 const [ready,setReady]=useState(false);
 useEffect(()=>setReady(true),[]);
 return <div className="project-flow" aria-label={label} data-ready={ready}>
 <div className="flow-steps">{steps.map((step,i)=><Button key={step.title} isDisabled={!ready} aria-pressed={active===i} onPress={()=>setActive(i)}>{step.title}</Button>)}</div>
 <div className="flow-output" aria-live="polite"><strong>{steps[active].title}</strong><p>{steps[active].description}</p><pre>{steps[active].example.replace(/\\n/g, '\n')}</pre></div>
 </div>;
}
