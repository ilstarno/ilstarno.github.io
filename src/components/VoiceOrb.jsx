import React,{useEffect,useRef} from 'react';
import './voice-orb.css';
export default function VoiceOrb({status,pulse}){
 const ref=useRef(null);
 useEffect(()=>{
  if(status!=='playing'||!pulse||!ref.current||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const animation=ref.current.animate([{transform:'scale(1)'},{transform:'scale(1.075)'},{transform:'scale(1)'}],{duration:360,easing:'ease-out'});
  return ()=>animation.cancel();
 },[pulse,status]);
 return <div className="voice-orb-stage" data-state={status} aria-hidden="true"><div ref={ref} className="voice-orb"><div className="voice-orb-layer layer-one"/><div className="voice-orb-layer layer-two"/><div className="voice-orb-layer layer-three"/><div className="voice-orb-light"/></div></div>;
}
