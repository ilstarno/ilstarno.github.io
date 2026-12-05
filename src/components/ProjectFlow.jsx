import React,{useState,useEffect} from 'react';
import {Brain,MemoryStick,Play,FileText,Database,FileSignature,ClipboardList,SlidersHorizontal,Network} from 'lucide-react';
const icons={brain:Brain,memory:MemoryStick,play:Play,file:FileText,database:Database,signature:FileSignature,clipboard:ClipboardList,sliders:SlidersHorizontal,network:Network};
import {Button} from 'react-aria-components';
export default function ProjectFlow({steps,label}){
 const [active,setActive]=useState(0);
 const [ready,setReady]=useState(false);
 useEffect(()=>setReady(true),[]);
 return <div className="project-flow" aria-label={label} data-ready={ready}>
 <div className="flow-steps">{steps.map((step,i)=>{const Icon=icons[step.icon];return <Button key={step.title} isDisabled={!ready} aria-pressed={active===i} onPress={()=>setActive(i)}>{Icon&&<Icon size={16} aria-hidden="true"/>}<span>{step.title}</span></Button>})}</div>
 <div className="flow-output" aria-live="polite"><strong>{steps[active].title}</strong><p>{steps[active].description}</p><pre>{steps[active].example.replace(/\\n/g, '\n')}</pre></div>
 </div>;
}
