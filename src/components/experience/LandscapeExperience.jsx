import React,{useEffect,useState} from 'react';
import {Button} from 'react-aria-components';
import {ArrowUpRight} from 'lucide-react';
import config from '../../../content/experience.json';
export default function LandscapeExperience(){
 const [Terrain,setTerrain]=useState(null);
 const [selected,setSelected]=useState(0);
 useEffect(()=>{let active=true;import('./Terrain.jsx').then(m=>{if(active)setTerrain(()=>m.default)}).catch(()=>{});return()=>{active=false}},[]);
 const project=config.landscape.points[selected];
 return <div className="landscape-experience">
   <div className="landscape-stage">{Terrain&&<Terrain selected={selected} onSelect={setSelected}/>}</div>
   <nav className="landscape-projects" aria-label={config.interaction.label}>
   {config.landscape.points.map((p,i)=><Button key={p.href} aria-pressed={i===selected} onPress={()=>setSelected(i)}>{p.name}</Button>)}
   </nav>
   <div className="landscape-detail" aria-live="polite"><p>{project.description}</p><a href={project.href}>{project.name} <ArrowUpRight size={16}/></a></div>
 </div>;
}
