import React,{useState,useEffect} from 'react';
import {useLocalNarration} from '../hooks/useLocalNarration.js';
import {useNarration} from '../hooks/useNarration.js';
import {narrationChunks,words} from '../lib/narration-text.js';
import VoiceOrb from './VoiceOrb.jsx';
import {Play,Pause,Square,X,Headphones,LoaderCircle} from 'lucide-react';
import {Button,Dialog,DialogTrigger,Heading,Modal,ModalOverlay} from 'react-aria-components';
import './player.css';
const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
export default function ListenDialog(){
 const browser=useNarration(),local=useLocalNarration();
 const [mode,setMode]=useState('browser'),[title,setTitle]=useState('Article'),[total,setTotal]=useState(0),[open,setOpen]=useState(false);
 const speech=mode==='local'?local:browser;
 useEffect(()=>{if(open){setTitle(document.querySelector('.reading h1, main h1')?.textContent||'Article');setTotal(narrationChunks().reduce((n,s)=>n+words(s),0));}},[open]);
 const completed=Math.min(total,speech.completed||0),percent=total?Math.round(completed/total*100):0,duration=total/160*60/speech.rate,elapsed=completed/160*60/speech.rate;
 const label={idle:'Play',playing:'Pause',paused:'Resume',loading:'Loading voice'}[speech.status];
 function changeOpen(value){if(!value){browser.stop();local.stop();}setOpen(value);}
 return <DialogTrigger isOpen={open} onOpenChange={changeOpen}><Button className="listen-icon" aria-label="Listen" title="Listen to this page"><Headphones size={21} aria-hidden="true"/></Button><ModalOverlay className="player-overlay"><Modal className="player-modal"><Dialog className="audio-player" aria-label="Article player">{({close})=><><div className="player-top"><span><Headphones size={18}/> NOW LISTENING</span><Button aria-label="Close" onPress={close}><X size={24}/></Button></div><div className="player-title"><Heading slot="title">{title}</Heading></div><VoiceOrb status={speech.status} pulse={speech.pulse} analyser={speech.analyser}/><div className="player-bottom"><div className="player-progress"><progress aria-label="Article progress" value={completed} max={total||1}/><div><span>~{time(elapsed)}</span><span>{percent}% complete</span><span>~{time(duration)}</span></div></div><div className="player-controls"><Button className="player-stop" aria-label="Stop" onPress={()=>speech.stop()}><Square size={22}/></Button><Button className="player-play" aria-label={label} isDisabled={!speech.supported||speech.status==='loading'} onPress={()=>speech.toggle()}>{speech.status==='loading'?<LoaderCircle className="player-spinner" size={32}/>:speech.status==='playing'?<Pause size={32}/>:<Play size={32}/>}</Button><label className="player-speed"><span>Speed</span><select aria-label="Speed" value={speech.rate} disabled={speech.status!=='idle'} onChange={e=>speech.setRate(Number(e.target.value))}>{[.8,1,1.2,1.5].map(r=><option key={r} value={r}>{r}×</option>)}</select></label></div><p className="player-status" role="status">{{idle:percent===100?'Completed':'Ready',playing:'Playing',paused:'Paused',loading:'Loading voice…'}[speech.status]}</p><label className="player-engine"><span>Voice</span><select value={mode} disabled={speech.status!=='idle'} onChange={e=>setMode(e.target.value)}><option value="browser">Browser voice</option><option value="local">Local neural voice</option></select></label><small className="player-download">{mode==='local'?'Local neural voice downloads model files on first use and synthesizes speech in the browser.':'Browser voice may use a remote speech service, depending on the available voices.'}</small>{!speech.supported&&<p>Browser voice unavailable. Try local neural voice.</p>}{speech.error&&<p role="alert">{speech.error}</p>}</div></>}</Dialog></Modal></ModalOverlay></DialogTrigger>;
}
