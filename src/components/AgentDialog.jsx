import React, { useState } from 'react';
import { Button } from 'react-aria-components';
import ReaderDialog from './ReaderDialog.jsx';

export default function AgentDialog({ title }) {
  const [notice, setNotice] = useState('');

  async function copyPrompt() {
    const prompt = [
      'Read and critically discuss ' + title + '.',
      location.href,
      'Examine the assumptions, calculations and references.'
    ].join('\n');
    try {
      await navigator.clipboard.writeText(prompt);
      setNotice('Prompt copied.');
    } catch {
      setNotice('Clipboard unavailable. Copy the article address instead.');
    }
  }

  return (
    <ReaderDialog label="Open with an agent" title="Discuss this paper">
      <p>Copy a reading prompt into an assistant of your choice. The prompt is not sent automatically. Check any interpretation against the original article and its references.</p>
      <Button onPress={copyPrompt}>Copy reading prompt</Button>
      <p role="status">{notice}</p>
      <p><a href="/llms.txt">Article index</a></p>
      <p><a href="/llms-full.txt">Full text collection</a></p>
    </ReaderDialog>
  );
}
