import React,{useState} from 'react';
import {useLocalNarration} from '../hooks/useLocalNarration.js';
import VoiceOrb from './VoiceOrb.jsx';
import {Play,Pause,Square} from 'lucide-react';
import { Button } from 'react-aria-components';
import ReaderDialog from './ReaderDialog.jsx';
import { useNarration } from '../hooks/useNarration.js';

export default function ListenDialog() {
  const browser=useNarration();
  const local=useLocalNarration();
  const [mode,setMode]=useState('browser');
  const speech=mode==='local'?local:browser;
  const label = { idle: 'Play', playing: 'Pause', paused: 'Resume', loading:'Loading voice' }[speech.status];

  return (
    <ReaderDialog label="Listen" title="Listen to this article">
      {speech.supported ? (
        <>
          <VoiceOrb status={speech.status} pulse={speech.pulse} analyser={speech.analyser}/>
          <label>Voice engine <select value={mode} disabled={speech.status!=='idle'} onChange={e=>setMode(e.target.value)}><option value="browser">Browser voice</option><option value="local">Local neural voice · frequency spectrum</option></select></label>
          {mode==='local'&&<p>First use downloads a speech model and runs it on your device. This may take time and memory.</p>}
          {speech.error&&<p role="alert">{speech.error}</p>}
          <p>{mode==='local'?'Audio spectrum responds to the generated voice.':'Read aloud using your browser’s speech engine.'}</p>
          <label>
            Speed{' '}
            <select value={speech.rate} disabled={speech.status !== 'idle'}
              onChange={event => speech.setRate(Number(event.target.value))}>
              <option value={0.8}>0.8×</option>
              <option value={1}>1×</option>
              <option value={1.2}>1.2×</option>
            </select>
          </label>
          <div className="dialog-actions narration-controls">
            <Button isDisabled={speech.status==='loading'} onPress={speech.toggle}>{speech.status==='playing'?<Pause size={18} aria-hidden="true"/>:<Play size={18} aria-hidden="true"/>}{label}</Button>
            <Button onPress={speech.stop}><Square size={18} aria-hidden="true"/>Stop</Button>
          </div>
          <p className="narration-status" role="status">{speech.status === 'idle' ? 'Ready' : speech.status}</p>
        </>
      ) : <p>Speech synthesis is unavailable in this browser.</p>}
    </ReaderDialog>
  );
}
