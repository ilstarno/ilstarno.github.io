import React, { Component, useEffect, useState } from 'react';
import { Button } from 'react-aria-components';
import config from '../../../content/cube.json';
import './cube.css';

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function EngineeringCube() {
  const [Scene, setScene] = useState(null);
  const [selected, setSelected] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(true);
  const face = config.faces[selected];

  useEffect(() => {
    let active = true;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener('change', update);
    import('./CubeScene.jsx').then(module => {
      if (active) setScene(() => module.default);
    }).catch(() => {});
    return () => {
      active = false;
      preference.removeEventListener('change', update);
    };
  }, []);

  return (
    <section className="engineering-cube" aria-label={config.label}>
      <div className="cube-stage">
        <div className="cube-fallback" aria-hidden="true">
          <div /><div /><div />
        </div>
        {Scene && <SceneBoundary>
          <Scene faces={config.faces} onSelect={setSelected} reducedMotion={reducedMotion} />
        </SceneBoundary>}
      </div>
      <p className="cube-instructions">{config.instructions}</p>
      <div className="cube-navigation" role="group" aria-label={config.label}>
        {config.faces.map((item, index) => (
          <Button key={item.name} aria-pressed={index === selected}
            onPress={() => setSelected(index)}>{item.name}</Button>
        ))}
      </div>
      <div className="cube-selection" aria-live="polite">
        <div><strong>{face.name}</strong><p>{face.description}</p></div>
        <a href={face.href}>{config.open} →</a>
      </div>
    </section>
  );
}
