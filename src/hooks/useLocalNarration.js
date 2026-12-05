import {narrationChunks,words} from '../lib/narration-text.js';
import {useState,useRef,useEffect} from 'react';
let modelPromise;
function model(){if(!modelPromise)modelPromise=import('kokoro-js').then(({KokoroTTS})=>KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{dtype:'q8',device:'wasm'})).catch(e=>{modelPromise=null;throw e});return modelPromise;}
export function useLocalNarration(){
 const [status,setStatus]=useState('idle'),[error,setError]=useState(''),[rate,setRate]=useState(1);
 const [completed,setCompleted]=useState(0);
 const analyser=useRef(null),context=useRef(null),source=useRef(null),generation=useRef(0),settle=useRef(null);
 function stop(reset=true){if(reset)setCompleted(0);generation.current++;try{source.current?.stop()}catch{}settle.current?.();settle.current=null;source.current=null;analyser.current=null;const c=context.current;context.current=null;c?.close().catch(()=>{});setStatus('idle');}
 useEffect(()=>()=>{generation.current++;settle.current?.();try{source.current?.stop()}catch{}context.current?.close().catch(()=>{});},[]);
 async function toggle(){
  if(status==='playing'){await context.current?.suspend();setStatus('paused');return;}
  if(status==='paused'){try{await context.current?.resume();if(context.current?.state==='running'){setError('');setStatus('playing');}else setError('Audio interrupted. Tap Resume again.');}catch{setError('Audio could not resume.');}return;}
  if(status==='loading')return;
  const run=++generation.current;setCompleted(0);let done=0;setError('');setStatus('loading');
  try{
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw new Error('Web Audio unavailable');
   const ctx=new Audio();context.current=ctx;ctx.onstatechange=()=>{if(run!==generation.current)return;if(ctx.state==='interrupted'||ctx.state==='suspended')setStatus('paused');};await ctx.resume();if(run!==generation.current)return;if(ctx.state!=='running')throw Error('Audio activation failed');
   const a=ctx.createAnalyser();a.fftSize=1024;a.smoothingTimeConstant=.75;a.connect(ctx.destination);analyser.current=a;
   const tts=await model();if(run!==generation.current)return;
   const chunks=narrationChunks();
   for(const text of chunks){
    if(run!==generation.current)return;
    const audio=await tts.generate(text,{voice:'af_heart',speed:rate});
    if(run!==generation.current)return;
    const buffer=ctx.createBuffer(1,audio.audio.length,audio.sampling_rate);buffer.copyToChannel(audio.audio,0);
    const node=ctx.createBufferSource();node.buffer=buffer;node.connect(a);source.current=node;
    if(ctx.state==='running')setStatus('playing');else setStatus('paused');
    await new Promise(resolve=>{settle.current=resolve;node.onended=resolve;node.start();});settle.current=null;if(run!==generation.current)return;source.current=null;done+=words(text);setCompleted(done);
   }
   if(run===generation.current)stop(false);
  }catch(e){if(run===generation.current){stop();setError('Local voice could not start. Use browser narration instead.');}}
 }
 return {status,error,rate,setRate,toggle,stop,analyser,supported:true,pulse:0,completed};
}
