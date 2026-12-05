import React, { Component, useCallback, useEffect, useState } from 'react';
import { Button } from 'react-aria-components';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import config from '../../../content/experience.json';
import { useChapter } from './useChapter.js';

class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function Scene() {
  const [Model, setModel] = useState(null);
  const [chapter, setChapter] = useState(0);
  const [reset, setReset] = useState(0);
  useChapter(setChapter);
  useEffect(() => {
    let active = true;
    import('./Monolith.jsx').then(module => {
      if (active) setModel(() => module.default);
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  const navigate = useCallback(index => {
    const next = Math.max(0, Math.min(config.chapters.length, index));
    setChapter(next);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelector('[data-chapter="' + next + '"]')?.scrollIntoView({
      behavior: reduced ? 'instant' : 'smooth', block: 'start'
    });
  }, []);
  return <div className="experience-interactive">
    <div className="experience-canvas">
      {Model && <Boundary><Model key={reset} activeChapter={chapter} onNavigate={navigate}/></Boundary>}
    </div>
    <div className="experience-controls" role="group" aria-label={config.interaction.label}>
      <Button aria-label={config.interaction.previous} isDisabled={chapter===0} onPress={()=>navigate(chapter-1)}><ArrowLeft/></Button>
      <span aria-live="polite">{config.chapters[chapter-1]?.name ?? config.title}</span>
      <Button aria-label={config.interaction.next} isDisabled={chapter===config.chapters.length} onPress={()=>navigate(chapter+1)}><ArrowRight/></Button>
      <Button aria-label={config.interaction.reset} onPress={()=>setReset(value=>value+1)}><RotateCcw/></Button>
    </div>
  </div>;
}
