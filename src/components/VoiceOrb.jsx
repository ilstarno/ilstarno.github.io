import React,{useEffect,useRef} from 'react';
import './voice-orb.css';
export default function VoiceOrb({status,pulse,analyser}){
 const ref=useRef(null);
 useEffect(()=>{
  if(status!=='playing'||!analyser?.current||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const a=analyser.current,bins=new Uint8Array(a.frequencyBinCount);let frame;
  function draw(){a.getByteFrequencyData(bins);const band=(lo,hi)=>{const start=Math.floor(lo*a.fftSize/a.context.sampleRate),end=Math.min(bins.length,Math.max(start+1,Math.ceil(hi*a.fftSize/a.context.sampleRate)));let sum=0;for(let i=start;i<end;i++)sum+=bins[i];return sum/Math.max(1,end-start)/255;};const bass=band(80,300),mid=band(300,2500),high=band(2500,8000);const el=ref.current;if(el){el.style.setProperty('--bass',bass);el.style.setProperty('--mid',mid);el.style.setProperty('--high',high);el.style.transform='scale('+(1+.14*bass+.05*mid)+')';}frame=requestAnimationFrame(draw);}
  draw();return()=>{cancelAnimationFrame(frame);if(ref.current){ref.current.style.transform='';for(const k of ['--bass','--mid','--high'])ref.current.style.removeProperty(k);}};
 },[status,analyser]);
 useEffect(()=>{
  if(status!=='playing'||!pulse||!ref.current||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const animation=ref.current.animate([{transform:'scale(1)'},{transform:'scale(1.075)'},{transform:'scale(1)'}],{duration:360,easing:'ease-out'});
  return ()=>animation.cancel();
 },[pulse,status]);
 return <div className="voice-orb-stage" data-state={status} aria-hidden="true"><div ref={ref} className="voice-orb"><div className="voice-orb-layer layer-one"/><div className="voice-orb-layer layer-two"/><div className="voice-orb-layer layer-three"/><div className="voice-orb-light"/></div></div>;
}
