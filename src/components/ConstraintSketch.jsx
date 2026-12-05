import React, { useState } from 'react';
import { Button } from 'react-aria-components';

const assignments = [
  { edges: [[0, 0], [1, 1]], cost: 11 },
  { edges: [[0, 1], [1, 0]], cost: 7 }
];

export default function ConstraintSketch() {
  const [choice, setChoice] = useState(0);
  const assignment = assignments[choice];

  return (
    <figure className="constraint-sketch">
      <svg viewBox="0 0 400 220" role="img" aria-label={'Two employees assigned to two shifts. Cost ' + assignment.cost}>
        <g fill="none" stroke="currentColor" opacity=".2" strokeDasharray="3 5">
          {[0, 1].flatMap(a => [0, 1].map(b => (
            <path key={a + '-' + b} d={'M90 ' + (65 + a * 95) + ' L310 ' + (65 + b * 95)} />
          )))}
        </g>
        <g className="assignment-edges" stroke="var(--link)" strokeWidth="2.5" fill="none">
          {assignment.edges.map(([a, b]) => (
            <path key={a + '-' + b} d={'M90 ' + (65 + a * 95) + ' L310 ' + (65 + b * 95)} />
          ))}
        </g>
        {[0, 1].map(i => (
          <g key={i} fill="var(--bg)" stroke="currentColor">
            <circle cx="75" cy={65 + i * 95} r="15" />
            <rect x="310" y={50 + i * 95} width="30" height="30" />
            <text x="75" y={70 + i * 95} textAnchor="middle" stroke="none" fill="currentColor">{i ? 'B' : 'A'}</text>
            <text x="325" y={70 + i * 95} textAnchor="middle" stroke="none" fill="currentColor">{i + 1}</text>
          </g>
        ))}
        <g fill="currentColor" fontSize="12">
          <text x="75" y="25" textAnchor="middle">Employees</text>
          <text x="325" y="25" textAnchor="middle">Shifts</text>
          <text x="200" y="208" textAnchor="middle">Assignment cost: {assignment.cost}</text>
        </g>
      </svg>
      <figcaption>
        <span>Two feasible assignments. Different costs.</span>
        <Button onPress={() => setChoice(previous => 1 - previous)}>Change assignment</Button>
      </figcaption>
    </figure>
  );
}
