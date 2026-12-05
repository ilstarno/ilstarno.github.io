import {narrationChunks,words} from '../lib/narration-text.js';
import {useEffect,useRef,useState} from 'react';

let owner=null;
export function useNarration(){
 const [supported,setSupported]=useState(false),[status,setStatus]=useState('idle'),[rate,setRate]=useState(1),[pulse,setPulse]=useState(0),[completed,setCompleted]=useState(0),[error,setError]=useState('');
 const generation=useRef(0),active=useRef(null),timer=useRef(null),cursor=useRef(0),chunks=useRef([]),done=useRef(0),phase=useRef('idle'),token=useRef({});
 function state(s){phase.current=s;setStatus(s);}
 function clear(){clearTimeout(timer.current);timer.current=null;}
 function release(){generation.current++;clear();active.current=null;if(owner===token.current){owner=null;window.speechSynthesis?.cancel();}}
 function stop(){release();cursor.current=0;done.current=0;setCompleted(0);setError('');state('idle');}
 useEffect(()=>{
  setSupported('speechSynthesis' in window&&'SpeechSynthesisUtterance' in window);
  window.speechSynthesis?.getVoices?.();
  const interrupted=()=>{if(document.hidden&&phase.current==='playing'){release();setCompleted(done.current);setError('Playback paused while the page was inactive. Tap Resume.');state('paused');}};
  document.addEventListener('visibilitychange',interrupted);
  return ()=>{document.removeEventListener('visibilitychange',interrupted);release();};
 },[]);
 function speak(run){
  if(run!==generation.current||phase.current!=='playing')return;
  if(cursor.current>=chunks.current.length){release();state('idle');return;}
  const engine=window.speechSynthesis;
  const utterance=new SpeechSynthesisUtterance(chunks.current[cursor.current]);
  active.current=utterance;utterance.lang=document.documentElement.lang||'en-US';utterance.rate=rate;
  const voices=engine.getVoices?.()||[];
  const language=utterance.lang.toLowerCase().split('-')[0];
  const matching=voices.filter(v=>v.lang.toLowerCase().split('-')[0]===language);
  const voice=matching.find(v=>v.localService&&v.lang===utterance.lang)||matching.find(v=>v.localService)||matching.find(v=>v.lang===utterance.lang)||matching[0];
  if(voice)utterance.voice=voice;
  function failed(message){if(run!==generation.current)return;release();setCompleted(done.current);setError(message);state('paused');}
  function watchdog(ms){clear();timer.current=setTimeout(()=>failed('Voice interrupted. Tap Resume to continue this passage.'),ms);}
  utterance.onstart=()=>{if(run!==generation.current)return;setPulse(v=>v+1);watchdog(Math.max(20000,words(utterance.text)*1200/rate+10000));};
  utterance.onboundary=e=>{if(run!==generation.current)return;setPulse(v=>v+1);setCompleted(done.current+words(utterance.text.slice(0,e?.charIndex??0)));};
  utterance.onend=()=>{if(run!==generation.current)return;clear();done.current+=words(utterance.text);cursor.current++;setCompleted(done.current);active.current=null;timer.current=setTimeout(()=>speak(run),0);};
  utterance.onerror=()=>failed('Browser voice interrupted. Tap Resume or choose another voice.');
  watchdog(12000);
  try{engine.speak(utterance);}catch{failed('Browser voice could not start. Tap Resume.');}
 }
 function toggle(){
  if(!supported)return;
  if(phase.current==='playing'){release();setCompleted(done.current);state('paused');return;}
  if(phase.current==='idle'){chunks.current=narrationChunks().flatMap(text=>{const parts=[];let current='';for(const word of text.split(/\s+/)){if(current&&current.length+word.length+1>180){parts.push(current);current='';}current+=(current?' ':'')+word;}if(current)parts.push(current);return parts;});cursor.current=0;done.current=0;setCompleted(0);}
  if(!chunks.current.length){setError('No readable article text found.');return;}
  if(owner&&owner!==token.current){setError('Close the other audio player first.');return;}
  owner=token.current;setError('');const engine=window.speechSynthesis;engine.resume?.();state('playing');speak(++generation.current);
 }
 return {supported,status,rate,setRate,toggle,stop,pulse,completed,error};
}
