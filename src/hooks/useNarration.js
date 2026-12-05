import { useEffect, useRef, useState } from 'react';

export function useNarration() {
  const [supported, setSupported] = useState(false);
  const [status, setStatus] = useState('idle');
  const [rate, setRate] = useState(1);
  const [pulse,setPulse]=useState(0);
  const generation = useRef(0);

  useEffect(() => {
    setSupported('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window);
    return () => {
      generation.current++;
      window.speechSynthesis?.cancel();
    };
  }, []);

  function stop() {
    generation.current++;
    window.speechSynthesis.cancel();
    setStatus('idle');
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

    const nodes = document.querySelectorAll('.reading h1, .reading h2, .reading h3, .reading p, .reading li');
    const sentences = Array.from(nodes).flatMap(node => node.textContent.match(/[^.!?]+[.!?]*/g) || []);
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
      utterance.onboundary = () => { if(generation.current===run)setPulse(v=>v+1); };
      utterance.onend = speakNext;
      utterance.onerror = () => {
        if (generation.current === run) setStatus('idle');
      };
      engine.speak(utterance);
    }

    setStatus('playing');
    speakNext();
  }

  return { supported, status, rate, setRate, toggle, stop, pulse };
}
