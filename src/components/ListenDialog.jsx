import React from 'react';
import { Button } from 'react-aria-components';
import ReaderDialog from './ReaderDialog.jsx';
import { useNarration } from '../hooks/useNarration.js';

export default function ListenDialog() {
  const speech = useNarration();
  const label = { idle: 'Play', playing: 'Pause', paused: 'Resume' }[speech.status];

  return (
    <ReaderDialog label="Listen" title="Listen to this article">
      {speech.supported ? (
        <>
          <p>Read aloud using your browser's speech engine.</p>
          <label>
            Speed{' '}
            <select value={speech.rate} disabled={speech.status !== 'idle'}
              onChange={event => speech.setRate(Number(event.target.value))}>
              <option value={0.8}>0.8×</option>
              <option value={1}>1×</option>
              <option value={1.2}>1.2×</option>
            </select>
          </label>
          <div className="dialog-actions">
            <Button onPress={speech.toggle}>{label}</Button>
            <Button onPress={speech.stop}>Stop</Button>
          </div>
          <p role="status">{speech.status === 'idle' ? 'Ready' : speech.status}</p>
        </>
      ) : <p>Speech synthesis is unavailable in this browser.</p>}
    </ReaderDialog>
  );
}
