import {narrationChunks,words} from '../lib/narration-text.js';
import { useEffect, useRef, useState } from 'react';

export function useNarration() {
  const [supported, setSupported] = useState(false);
  const [status, setStatus] = useState('idle');
  const [rate, setRate] = useState(1);
  const [pulse,setPulse]=useState(0);
  const generation = useRef(0);
  const [completed,setCompleted]=useState(0);

  useEffect(() => {
    setSupported('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window);
    return () => {
      generation.current++;
      window.speechSynthesis?.cancel();
    };
  }, []);

  function stop() {
    generation.current++;
    window.speechSynthesis?.cancel();
    setStatus('idle');
    setCompleted(0);
  }

  function toggle() {
    const engine = window.speechSynthesis;
    if (status === 'playing') {
      engine.pause();
      setStatus('paused');
      return;
    }
    if (status === 'paused') {
      engine.resume();
      setStatus('playing');
      return;
    }

    const sentences=narrationChunks();
    setCompleted(0);
    let done=0;
    const run = ++generation.current;
    let index = 0;

    function speakNext() {
      if (generation.current !== run) return;
      if (index >= sentences.length) {
        setStatus('idle');
        return;
      }
      const utterance = new SpeechSynthesisUtterance(sentences[index++]);
      utterance.lang = 'en';
      utterance.rate = rate;
      utterance.onstart = () => { if(generation.current===run)setPulse(v=>v+1); };
      utterance.onboundary = e => { if(generation.current===run){setPulse(v=>v+1);setCompleted(done+words(utterance.text.slice(0,e?.charIndex??0)));} };
      utterance.onend = () => {if(generation.current!==run)return;done+=words(utterance.text);setCompleted(done);speakNext();};
      utterance.onerror = () => {
        if (generation.current === run) setStatus('idle');
      };
      engine.speak(utterance);
    }

    setStatus('playing');
    speakNext();
  }

  return { supported, status, rate, setRate, toggle, stop, pulse, completed };
}
