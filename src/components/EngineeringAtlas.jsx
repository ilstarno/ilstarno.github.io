import React, { useState } from 'react';
import { Button } from 'react-aria-components';
import ConstraintSketch from './ConstraintSketch.jsx';

export default function EngineeringAtlas({ sketches }) {
  const [selected, setSelected] = useState(0);
  const sketch = sketches[selected];

  return (
    <section className="engineering-atlas" aria-label="Engineering illustrations">
      <div className="atlas-tabs" role="group" aria-label="Choose illustration">
        {sketches.map((item, index) => (
          <Button key={item.kind} aria-pressed={selected === index}
            onPress={() => setSelected(index)}>
            {item.label}
          </Button>
        ))}
      </div>
      <div className="atlas-stage" key={sketch.kind}>
        {sketch.kind === 'assignment' ? <ConstraintSketch /> :
          <img src={sketch.image} alt={sketch.description} width="720" height="245" />}
      </div>
      <div className="atlas-caption">
        <p>{sketch.description}</p>
        <a href={sketch.href}>Read the paper →</a>
      </div>
    </section>
  );
}
