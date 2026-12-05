import React,{useState,useEffect} from 'react';
import {useLocalNarration} from '../hooks/useLocalNarration.js';
import {useNarration} from '../hooks/useNarration.js';
import {narrationChunks,words} from '../lib/narration-text.js';
import VoiceOrb from './VoiceOrb.jsx';
import {Play,Pause,Square,X,Headphones} from 'lucide-react';
import {Button,Dialog,DialogTrigger,Heading,Modal,ModalOverlay} from 'react-aria-components';
import './player.css';
const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
export default function ListenDialog(){
 const browser=useNarration(),local=useLocalNarration();
 const [mode,setMode]=useState('browser'),[title,setTitle]=useState('Article'),[total,setTotal]=useState(0),[open,setOpen]=useState(false);
 const speech=mode==='local'?local:browser;
 useEffect(()=>{if(open){setTitle(document.querySelector('.reading h1')?.textContent||'Article');setTotal(narrationChunks().reduce((n,s)=>n+words(s),0));}},[open]);
 const completed=Math.min(total,speech.completed||0),percent=total?Math.round(completed/total*100):0,duration=total/160*60/speech.rate,elapsed=completed/160*60/speech.rate;
 const label={idle:'Play',playing:'Pause',paused:'Resume',loading:'Loading voice'}[speech.status];
 function changeOpen(value){if(!value){browser.stop();local.stop();}setOpen(value);}
 return <DialogTrigger isOpen={open} onOpenChange={changeOpen}><Button>Listen</Button><ModalOverlay className="player-overlay"><Modal className="player-modal"><Dialog className="audio-player" aria-label="Article player">{({close})=><><div className="player-top"><span><Headphones size={18}/> NOW LISTENING</span><Button aria-label="Close" onPress={close}><X size={24}/></Button></div><div className="player-title"><Heading slot="title">{title}</Heading><p>ilstarno · Audio article</p></div><VoiceOrb status={speech.status} pulse={speech.pulse} analyser={speech.analyser}/><div className="player-progress"><progress aria-label="Article progress" value={completed} max={total||1}/><div><span>~{time(elapsed)}</span><span>{percent}% complete</span><span>~{time(duration)}</span></div><small>Estimated time · {Math.max(0,Math.ceil((duration-elapsed)/60))} min remaining</small></div><div className="player-controls"><Button className="player-stop" aria-label="Stop" onPress={()=>speech.stop()}><Square size={22}/></Button><Button className="player-play" aria-label={label} isDisabled={!speech.supported||speech.status==='loading'} onPress={()=>speech.toggle()}>{speech.status==='playing'?<Pause size={32}/>:<Play size={32}/>}</Button><label className="player-speed"><span>Speed</span><select aria-label="Speed" value={speech.rate} disabled={speech.status!=='idle'} onChange={e=>speech.setRate(Number(e.target.value))}>{[.8,1,1.2,1.5].map(r=><option key={r} value={r}>{r}×</option>)}</select></label></div><p className="player-status" role="status">{{idle:percent===100?'Completed':'Ready',playing:'Playing',paused:'Paused',loading:'Preparing neural voice…'}[speech.status]}</p><label className="player-engine"><span>Voice engine</span><select value={mode} disabled={speech.status!=='idle'} onChange={e=>setMode(e.target.value)}><option value="browser">Browser voice</option><option value="local">Local neural voice</option></select></label>{mode==='local'&&<small>First use downloads a speech model. Frequency visualization uses actual generated audio.</small>}{!speech.supported&&<p>Browser voice unavailable. Try local neural voice.</p>}{speech.error&&<p role="alert">{speech.error}</p>}</>}</Dialog></Modal></ModalOverlay></DialogTrigger>;
}
