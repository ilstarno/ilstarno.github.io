import React, { Component, useEffect, useState } from 'react';
import { Button } from 'react-aria-components';
import config from '../../../content/sculpture.json';
import './sculpture.css';

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function EngineeringSculpture() {
  const [Scene, setScene] = useState(null);
  const [selected, setSelected] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(true);
  const project = config.projects[selected];

  useEffect(() => {
    let active = true;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener('change', update);
    import('./MechanismScene.jsx').then(module => {
      if (active) setScene(() => module.default);
    }).catch(() => {});
    return () => {
      active = false;
      preference.removeEventListener('change', update);
    };
  }, []);

  return (
    <section className="engineering-sculpture" aria-label={config.label}>
      <div className="sculpture-stage">
        <svg className="sculpture-fallback" viewBox="0 0 320 320" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <ellipse key={index} cx="160" cy="160" rx={60 + index * 15} ry={25 + index * 9}
              transform={'rotate(' + index * 32 + ' 160 160)'} fill="none" stroke="currentColor" />
          ))}
        </svg>
        {Scene && <SceneBoundary>
          <Scene material={config.material} selected={selected} onSelect={setSelected}
            reducedMotion={reducedMotion} />
        </SceneBoundary>}
      </div>
      <p className="sculpture-instructions">{config.instructions}</p>
      <div className="sculpture-navigation" role="group" aria-label={config.label}>
        {config.projects.map((item, index) => (
          <Button key={item.name} aria-pressed={index === selected}
            onPress={() => setSelected(index)}>{item.name}</Button>
        ))}
      </div>
      <div className="sculpture-selection" aria-live="polite">
        <div><strong>{project.name}</strong><p>{project.description}</p></div>
        <a href={project.href}>{config.open} →</a>
      </div>
    </section>
  );
}
