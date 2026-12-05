import React,{Component,useEffect,useRef,useState} from 'react';
import {Button} from 'react-aria-components';
import {ChevronLeft,ChevronRight} from 'lucide-react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
import config from '../../../content/experience.json';

gsap.registerPlugin(useGSAP,ScrollTrigger);
class Boundary extends Component {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed?null:this.props.children;}
}
export default function Scene(){
  const root=useRef(null);
  const [Model,setModel]=useState(null);
  const [active,setActive]=useState(0);
  const [reduced,setReduced]=useState(true);
  useEffect(()=>{
    let live=true;
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    const change=()=>setReduced(media.matches);
    change();media.addEventListener('change',change);
    import('./InteractiveScene.jsx').then(module=>{if(live)setModel(()=>module.default);}).catch(()=>{});
    return ()=>{live=false;media.removeEventListener('change',change);};
  },[]);
  useGSAP(()=>{
    const triggers=Array.from(document.querySelectorAll('[data-chapter]')).map(element=>ScrollTrigger.create({
      trigger:element,start:'top center',end:'bottom center',
      onEnter:()=>setActive(Number(element.dataset.chapter)),
      onEnterBack:()=>setActive(Number(element.dataset.chapter))
    }));
    return ()=>triggers.forEach(trigger=>trigger.kill());
  },{scope:root});
  const select=index=>{
    setActive(index);
    document.querySelector('[data-chapter="'+index+'"]')?.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});
  };
  return <div ref={root} className="experience-interactive">
    <div className="experience-canvas">{Model&&<Boundary><Model active={active} onSelect={select} reduced={reduced}/></Boundary>}</div>
    <div className="experience-controls" role="group" aria-label={config.interaction.label}>
      <Button aria-label={config.interaction.previous} onPress={()=>select(Math.max(0,active-1))} isDisabled={active===0}><ChevronLeft/></Button>
      <span aria-live="polite">{active?config.chapters[active-1].name:config.interaction.label}</span>
      <Button aria-label={config.interaction.next} onPress={()=>select(Math.min(config.chapters.length,active+1))} isDisabled={active===config.chapters.length}><ChevronRight/></Button>
    </div>
  </div>;
}
